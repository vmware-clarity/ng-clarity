/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { FormControlStatus, ValidationErrors } from '@angular/forms';

/** Gives a control a value, named by its snapshot `ref` (never a selector), in the agent's terms. */
export interface ClrSetValueOperation {
  /** Gives a control a value. */
  operation: 'setValue';
  /** The `ref` of the node to write to, from a snapshot. */
  ref: string;
  /** The value, in the agent's terms: text, a number, `true`, an option's label, a date; `null` empties the control. */
  value: unknown;
}

/** Navigates through the router, so guards run, to a pattern `availableRoutes` would list. */
export interface ClrNavigateOperation {
  /** Goes to a route. */
  operation: 'navigate';
  /** The route's path pattern exactly as `availableRoutes` listed it, e.g. `clusters/:id`. */
  path: string;
  /** Values for the pattern's parameters, e.g. `{ id: '42' }`; each fills one segment, and `.`/`..` are refused. */
  params?: Record<string, string>;
  /** Query parameters to add, unconstrained by the route. */
  queryParams?: Record<string, string>;
}

/** One operation the mutation engine can apply. It never submits, clicks or invokes anything. */
export type ClrMutationOperation = ClrSetValueOperation | ClrNavigateOperation;

/**
 * Why an operation was not applied; `detail` says more. `stale`: the ref names nothing now. `unavailable`: the
 * control is hidden, disabled, read-only, redacted, behind an open modal or outside the snapshot's scope, or the
 * application cancelled the navigation. `unsupported`: the operation or the control is not one the engine handles.
 * `invalid`: the value or the route is wrong.
 */
export type ClrMutationRefusal = 'stale' | 'unavailable' | 'unsupported' | 'invalid';

/** What a `setValue` did: the value the control holds now and its validity, or why it was not written. */
export type ClrElementMutationResult =
  | {
      /** The operation this result is for. */
      operation: 'setValue';
      /** The ref the operation named. */
      ref: string;
      /** The control holds the value. */
      applied: true;
      /** The control's value now, in the terms an agent sees. */
      value: unknown;
      /** The control's value before, so the application can restore it. */
      previous: unknown;
      /** The form control's status after the write; absent for state no form control holds. */
      status?: FormControlStatus;
      /** The form control's validation errors after the write, when it has any. */
      errors?: ValidationErrors;
      refused?: never;
      detail?: never;
    }
  | {
      /** The operation this result is for. */
      operation: 'setValue';
      /** The ref the operation named. */
      ref: string;
      /** Nothing was written. */
      applied: false;
      /** Why not. */
      refused: ClrMutationRefusal;
      /** What an agent should do about it, or what the control would have accepted. */
      detail: string;
      value?: never;
      previous?: never;
      status?: never;
      errors?: never;
    };

/** What a `navigate` did: where the router is now, or why it did not go. */
export type ClrNavigationMutationResult =
  | {
      /** The operation this result is for. */
      operation: 'navigate';
      /** The route pattern the operation named. */
      path: string;
      /** The router went there, or was already there; a guard may have redirected it, so read `url`. */
      applied: true;
      /** The router URL now. */
      url: string;
      refused?: never;
      detail?: never;
    }
  | {
      /** The operation this result is for. */
      operation: 'navigate';
      /** The route pattern the operation named. */
      path: string;
      /** The router did not go there. */
      applied: false;
      /** Why not. */
      refused: ClrMutationRefusal;
      /** What went wrong, or what to do about it. */
      detail: string;
      /** The router URL now, when the navigation was attempted. */
      url?: string;
    };

/** What one operation did: {@link ClrElementMutationResult} or {@link ClrNavigationMutationResult}. */
export type ClrMutationResult = ClrElementMutationResult | ClrNavigationMutationResult;
