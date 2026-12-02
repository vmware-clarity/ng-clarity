/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ApplicationRef, inject, Injectable, NgZone } from '@angular/core';
import { Router, UrlTree } from '@angular/router';

import { ContextRefRegistryService } from './context-ref-registry.service';
import {
  ClrClearOperation,
  ClrElementMutationResult,
  ClrMutationOperation,
  ClrMutationRefusal,
  ClrMutationReport,
  ClrMutationResult,
  ClrNavigateOperation,
  ClrNavigationMutationResult,
  ClrSetValueOperation,
} from './mutation.interface';
import { fillRoutePath, urlTreeFor } from './navigate';
import { CLR_MUTATION_MAX_OPERATIONS } from './schema';
import {
  coerceValue,
  markViewForCheck,
  nameOf,
  resolveWriteTarget,
  WriteOutcome,
  WriteTarget,
  writeValue,
} from './write';
import { SchemaValidator } from '../conform';
import { isOutsideSnapshot } from '../dom/walk';
import { ClrContextSnapshotOptions } from '../interfaces/context.interface';
import { ClrContextService } from '../providers/contextual-engine.service';
import { availableRoutes } from '../routes';
import { validate } from '../schemas/mutation-operations.validator';
import { ResolvedSnapshotOptions } from '../snapshot-options';

const STALE_REF =
  'The ref names nothing on the page now: the node is gone or changed since the snapshot. Take a new snapshot and use its refs.';

/**
 * Fills form controls and navigates, from the refs and routes in snapshots; never submits or clicks. It writes what
 * it is given: the application decides which operations to apply and asks the user first where it wants to.
 * For application code only: results carry the page's values.
 */
@Injectable({ providedIn: 'root' })
export class ClrMutationService {
  private readonly context = inject(ClrContextService);
  private readonly refs = inject(ContextRefRegistryService);
  private readonly router = inject(Router, { optional: true });
  private readonly zone = inject(NgZone);
  private readonly application = inject(ApplicationRef);
  // Batches run one at a time so agent turns do not interleave.
  private queue: Promise<unknown> = Promise.resolve();

  /** Applies the operations in order and reports what each did. Take a snapshot afterwards to see the page. */
  apply(operations: ClrMutationOperation[], snapshotOptions?: ClrContextSnapshotOptions): Promise<ClrMutationReport> {
    const run = this.queue.then(() => this.run(operations, snapshotOptions));
    this.queue = run.catch((): void => undefined);
    return run;
  }

  private async run(
    operations: ClrMutationOperation[],
    snapshotOptions?: ClrContextSnapshotOptions
  ): Promise<ClrMutationReport> {
    const options = this.scopeOptions(snapshotOptions);
    const results: ClrMutationResult[] = [];
    for (const [index, operation] of listOf(operations).entries()) {
      if (index >= CLR_MUTATION_MAX_OPERATIONS) {
        results.push(refusal(operation, TOO_MANY.refused, TOO_MANY.detail));
        continue;
      }
      try {
        results.push(await this.applyOne(operation, options));
      } catch (error) {
        results.push(refusal(operation, 'unsupported', unforeseen(error)));
      }
    }
    await this.catchUp();
    return { results };
  }

  private async applyOne(
    operation: ClrMutationOperation,
    options: ResolvedSnapshotOptions
  ): Promise<ClrMutationResult> {
    const prepared = this.prepare(operation, options);
    if ('refused' in prepared) {
      return refusal(operation, prepared.refused, prepared.detail);
    }
    if (prepared.kind === 'navigate') {
      return this.navigate(prepared);
    }
    const { write, value } = prepared;
    let outcome: WriteOutcome;
    try {
      outcome = this.zone.run(() => writeValue(write, value));
    } catch (error) {
      outcome = {
        applied: false,
        refused: 'invalid',
        detail: error instanceof Error ? error.message : 'The control failed to take the value.',
      };
    }
    markViewForCheck(write.element);
    return { operation: prepared.operation.operation, ref: prepared.operation.ref, ...outcome };
  }

  /** Checks every view (zoneless apps, writes outside the zone) and lets scheduled work run. */
  private async catchUp(): Promise<void> {
    this.zone.run(() => this.application.tick());
    await settle(this.zone);
  }

  private scopeOptions(snapshotOptions?: ClrContextSnapshotOptions): ResolvedSnapshotOptions {
    return this.context.resolveScope(snapshotOptions);
  }

  private prepare(operation: ClrMutationOperation, options: ResolvedSnapshotOptions): Prepared | Refused {
    if (!operation || typeof operation !== 'object') {
      return { refused: 'unsupported', detail: 'An operation is expected.' };
    }
    const branch = OPERATIONS.indexOf(operation.operation);
    if (branch < 0) {
      return { refused: 'unsupported', detail: 'Supported operations are setValue, clear and navigate.' };
    }
    // A missing value is malformed, not a request to clear: `clear` says that.
    if (operation.operation === 'setValue' && operation.value === undefined) {
      return { refused: 'unsupported', detail: 'setValue needs a value; use clear to empty the control.' };
    }
    if (operation.operation !== 'navigate' && (typeof operation.ref !== 'string' || !operation.ref)) {
      return {
        refused: 'unsupported',
        detail: 'The operation names no ref; only a node with a ref can be written to.',
      };
    }
    if (!validateOperations([operation])) {
      return { refused: 'unsupported', detail: schemaMismatch(operation.operation, branch) };
    }
    if (operation.operation === 'navigate') {
      return this.prepareNavigation(operation);
    }
    const ref = this.refs.resolve(operation.ref);
    // A node renamed since a snapshot gets a new ref there; one renamed since then is caught here.
    if (!ref || nameOf(ref.elements) !== ref.name) {
      return { refused: 'stale', detail: STALE_REF };
    }
    const resolution = resolveWriteTarget(ref, options);
    if ('refused' in resolution) {
      return resolution;
    }
    const write: WriteTarget = resolution.target;
    // A ref outlives its snapshot, which may have used wider options; what these options leave out is not written.
    if (
      isOutsideSnapshot(write.element, options) ||
      (write.control !== write.element && isOutsideSnapshot(write.control, options)) ||
      options.excludeTypes.includes(write.type)
    ) {
      return { refused: 'unavailable', detail: 'The control is outside what snapshots with these options describe.' };
    }
    const coerced = coerceValue(write, operation.operation === 'clear' ? null : operation.value);
    if (coerced.refused !== undefined) {
      return { refused: 'invalid', detail: coerced.refused };
    }
    return { kind: 'write', operation, write, value: coerced.value };
  }

  private prepareNavigation(operation: ClrNavigateOperation): PreparedNavigation | Refused {
    if (!this.router?.config.length) {
      return { refused: 'invalid', detail: 'The application has no routes.' };
    }
    const routes = availableRoutes(this.router.config);
    if (typeof operation.path !== 'string' || !routes.some(route => route.path === operation.path)) {
      return {
        refused: 'invalid',
        detail: 'The path is not a route of this application. Use a path as availableRoutes lists it.',
      };
    }
    const filled = fillRoutePath(operation.path, plainStrings(operation.params));
    if (filled.missing !== undefined) {
      return { refused: 'invalid', detail: `The route needs a value for its "${filled.missing}" parameter.` };
    }
    if (filled.invalid !== undefined) {
      return { refused: 'invalid', detail: `The "${filled.invalid}" parameter cannot be "." or "..".` };
    }
    return {
      kind: 'navigate',
      operation,
      router: this.router,
      url: urlTreeFor(filled.segments, plainStrings(operation.queryParams)),
    };
  }

  private async navigate(prepared: PreparedNavigation): Promise<ClrNavigationMutationResult> {
    const { operation, router, url } = prepared;
    const result: ClrNavigationMutationResult = { operation: 'navigate', path: operation.path, applied: false };
    try {
      result.applied = await this.zone.run(() => router.navigateByUrl(url));
    } catch (error) {
      result.detail = error instanceof Error ? error.message : 'The navigation failed.';
    }
    result.url = router.url;
    return result;
  }
}

type Prepared = PreparedWrite | PreparedNavigation;

interface PreparedWrite {
  kind: 'write';
  operation: ClrSetValueOperation | ClrClearOperation;
  write: WriteTarget;
  /** What the form control is given. */
  value: unknown;
}

interface PreparedNavigation {
  kind: 'navigate';
  operation: ClrNavigateOperation;
  router: Router;
  url: UrlTree;
}

interface Refused {
  refused: ClrMutationRefusal;
  detail: string;
}

function unforeseen(error: unknown): string {
  return `The operation could not be carried out: ${error instanceof Error ? error.message : 'an unexpected error'}.`;
}

function refusal(operation: ClrMutationOperation, refused: ClrMutationRefusal, detail: string): ClrMutationResult {
  if (operation?.operation === 'navigate') {
    return { operation: 'navigate', path: String(operation.path ?? ''), applied: false, refused, detail };
  }
  const result: ClrElementMutationResult = {
    operation: operation?.operation === 'clear' ? 'clear' : 'setValue',
    ref: typeof operation?.ref === 'string' ? operation.ref : '',
    applied: false,
    refused,
    detail,
  };
  return result;
}

const validateOperations = validate as SchemaValidator;
// In the order of the schema's `oneOf`, so an operation's errors are told apart from the other branches'.
const OPERATIONS: string[] = ['setValue', 'clear', 'navigate'];
const TOO_MANY = {
  refused: 'unsupported',
  detail: `One call takes at most ${CLR_MUTATION_MAX_OPERATIONS} operations.`,
} as const;

/** Names what the operation's own branch of the schema refused, such as a property it does not have. */
function schemaMismatch(operation: string, branch: number): string {
  const error = validateOperations.errors?.find(found => found.schemaPath?.startsWith(`#/items/oneOf/${branch}/`));
  const field = error?.instancePath.replace(/^\/0\/?/, '') || operation;
  const extra = error?.params?.['additionalProperty'];
  return `The ${operation} operation does not match CLR_MUTATION_OPERATIONS_SCHEMA: ${field} ${error?.message}${extra ? ` (${extra})` : ''}.`;
}

function listOf(operations: unknown): ClrMutationOperation[] {
  return Array.isArray(operations) ? operations : [];
}

function plainStrings(value: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const [key, entry] of Object.entries(value)) {
      if (typeof entry === 'string' || typeof entry === 'number' || typeof entry === 'boolean') {
        result[key] = String(entry);
      }
    }
  }
  return result;
}

/** The `ngModel` in a component template writes its view in a resolved promise, so wait two turns. */
function settle(zone: NgZone): Promise<void> {
  return new Promise(resolve => zone.runOutsideAngular(() => setTimeout(() => setTimeout(resolve))));
}
