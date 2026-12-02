/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';

/** Gives a control a value, named by its snapshot `ref` (never a selector), in the agent's terms. */
export interface ClrSetValueOperation {
  /** Gives a control a value. */
  operation: 'setValue';
  /** The `ref` of the node to write to, from the latest snapshot. */
  ref: string;
  /** The value, in the agent's terms: text, a number, `true`, an option's label, a date. */
  value: unknown;
}

/** Empties a control, so an agent can say "no value" deliberately. */
export interface ClrClearOperation {
  /** Empties a control. */
  operation: 'clear';
  /** The `ref` of the node to clear, from the latest snapshot. */
  ref: string;
}

/** Navigates through the router, so guards run, to a pattern `availableRoutes` would list. */
export interface ClrNavigateOperation {
  /** Goes to a route. */
  operation: 'navigate';
  /** The route's path pattern exactly as `availableRoutes` listed it, e.g. `clusters/:id`. */
  path: string;
  /** Values for the pattern's parameters, e.g. `{ id: '42' }`; each fills one segment, and `.`/`..` are refused. */
  params?: Record<string, string>;
  /** Query parameters to add, unconstrained by the route; classify on `ClrMutationTarget.queryParams`. */
  queryParams?: Record<string, string>;
}

/** One operation the mutation engine can apply. It never submits, clicks or invokes anything. */
export type ClrMutationOperation = ClrSetValueOperation | ClrClearOperation | ClrNavigateOperation;

/**
 * What an operation would do: `reversible` is applied, `consequential` needs `confirm`, `forbidden` never.
 * Only the application knows which is which; the engine never infers it.
 */
export type ClrMutationConsequence = 'reversible' | 'consequential' | 'forbidden';

/** What an operation is about to do, as given to the policy. */
export interface ClrMutationTarget {
  /** The operation being judged. */
  operation: ClrMutationOperation['operation'];
  /** The node's `ref`, for element operations. */
  ref?: string;
  /** The node's accessible name, for element operations. */
  label?: string;
  /** The node's role — `textbox`, `combobox`, `grid` — for element operations. */
  type?: string;
  /** The element the operation would write to, for element operations. */
  element?: Element;
  /** The route pattern, for navigation. */
  path?: string;
  /** The URL the navigation would go to, query string included. */
  url?: string;
  /** The query parameters the navigation would add; the agent chose them freely. */
  queryParams?: Record<string, string>;
  /** The value the agent gave; `null` for a clear. */
  value?: unknown;
}

/** What the engine may change. Without a policy, every operation is refused as `unclassified`. */
export interface ClrMutationPolicy {
  /** Declares what each operation would do. For a navigation, judge the whole `url`: query parameters act on load. */
  classify(target: ClrMutationTarget): ClrMutationConsequence;
  /** Asked before a `consequential` operation; resolving `false` refuses it. */
  confirm?(target: ClrMutationTarget): boolean | Promise<boolean>;
}

/** The application's {@link ClrMutationPolicy}; provide it at application level with `provideClrMutationPolicy`. */
export const CLR_MUTATION_POLICY = new InjectionToken<ClrMutationPolicy>('CLR_MUTATION_POLICY');

/**
 * Enables the mutation engine with the application's policy. Provide it at application level, not in a lazy route.
 * ```ts
 * provideClrMutationPolicy({ classify: t => (t.operation === 'navigate' ? 'consequential' : 'reversible') });
 * ```
 */
export function provideClrMutationPolicy(policy: ClrMutationPolicy): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: CLR_MUTATION_POLICY, useValue: policy }]);
}

/**
 * Why an operation was not applied; `detail` says more. `unclassified`: no policy. `forbidden`: the policy forbids it,
 * or calls it consequential with no `confirm`. `declined`: `confirm` said no. `stale`: the ref names nothing now.
 * `unavailable`: the control is hidden, disabled, read-only, redacted or outside the snapshot's scope. `unsupported`:
 * the operation or the control is not one the engine handles. `invalid`: the value or the route is wrong.
 */
export type ClrMutationRefusal =
  'unclassified' | 'forbidden' | 'declined' | 'stale' | 'unavailable' | 'unsupported' | 'invalid';

/** What is true after an element operation: the value the control holds and its validity. */
export interface ClrElementMutationResult {
  /** The operation this result is for. */
  operation: 'setValue' | 'clear';
  /** The ref the operation named. */
  ref: string;
  /** Whether the control now holds the value. */
  applied: boolean;
  /** The control's value now, in the terms an agent sees. */
  value?: unknown;
  /** The control's value before, so the application can restore it. */
  previous?: unknown;
  /** The form control's status after the write: `VALID`, `INVALID`, `PENDING` or `DISABLED`. */
  status?: string;
  /** The form control's validation errors after the write, when it has any. */
  errors?: Record<string, unknown>;
  /** Why the operation was not applied, when it was not. */
  refused?: ClrMutationRefusal;
  /** What an agent should do about a refusal, or what the control would have accepted. */
  detail?: string;
}

/** What a navigate operation led to. */
export interface ClrNavigationMutationResult {
  /** The operation this result is for. */
  operation: 'navigate';
  /** The route pattern the operation named. */
  path: string;
  /** What the router's `navigateByUrl` resolved to: `false` when a guard refused, or the page was already there. */
  applied: boolean;
  /** The router URL now. */
  url?: string;
  /** Why the operation was not run, when it was not. */
  refused?: ClrMutationRefusal;
  /** What went wrong, or what to do about a refusal. */
  detail?: string;
}

/** What one operation did: {@link ClrElementMutationResult} or {@link ClrNavigationMutationResult}. */
export type ClrMutationResult = ClrElementMutationResult | ClrNavigationMutationResult;

/** What `apply()` did. */
export interface ClrMutationReport {
  /** What each operation did, in the order given. */
  results: ClrMutationResult[];
}
