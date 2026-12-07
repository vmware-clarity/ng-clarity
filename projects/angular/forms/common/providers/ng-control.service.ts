/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Injectable, OnDestroy, Signal, signal } from '@angular/core';
import { NgControl } from '@angular/forms';
import { EMPTY, merge, Observable, Subject, switchMap } from 'rxjs';

import { ClrAbstractContainer } from '../abstract-container';

export interface Helpers {
  show?: boolean;
  showInvalid?: boolean;
  showValid?: boolean;
  showHelper?: boolean;
}

@Injectable()
export class NgControlService implements OnDestroy {
  container?: ClrAbstractContainer;
  private _controls: NgControl[] = [];

  // Observable to subscribe to the control, since its not available immediately for projected content
  private _controlsChanges = new Subject<NgControl[]>();

  // Angular reads a control's status and touched state untracked, so this signal stands in for them.
  private readonly _changes = signal(0);
  private lastState = '';

  private readonly eventsSubscription = this._controlsChanges
    .pipe(switchMap(controls => merge(...controls.map(control => control.control?.events ?? EMPTY))))
    .subscribe(() => this.refresh());

  get controls() {
    return this._controls;
  }

  get controlsChanges(): Observable<NgControl[]> {
    return this._controlsChanges.asObservable();
  }

  /**
   * Changes when a control's status or touched state changes. Read it before reading the controls in a template or
   * a computed, so OnPush views follow them.
   */
  get changes(): Signal<number> {
    return this._changes.asReadonly();
  }

  get hasMultipleControls() {
    return this._controls?.length > 1;
  }

  addControl(control: NgControl) {
    this._controls.push(control);

    this.emitControlsChange(this._controls);
  }

  emitControlsChange(controls: NgControl[]) {
    this._controlsChanges.next(controls);
    this.refresh();
  }

  /**
   * Compares the controls with their last known state. Changes made with `emitEvent: false` fire no event,
   * so WrappedFormControl also calls this on each check.
   */
  refresh() {
    const state = this._controls.map(control => `${control.status}:${control.touched}`).join();
    if (state !== this.lastState) {
      this.lastState = state;
      this._changes.update(count => count + 1);
    }
  }

  ngOnDestroy() {
    this.eventsSubscription.unsubscribe();
  }
}
