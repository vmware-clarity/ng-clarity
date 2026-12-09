/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Injectable, OnDestroy, signal } from '@angular/core';
import { NgControl, StatusChangeEvent, TouchedChangeEvent } from '@angular/forms';
import { EMPTY, filter, merge, Observable, Subject, switchMap } from 'rxjs';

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

  // Angular reads a control's status and touched state untracked, so their events set the list again.
  private readonly _controls = signal<NgControl[]>([]);

  // Observable to subscribe to the control, since its not available immediately for projected content
  private _controlsChanges = new Subject<NgControl[]>();

  private readonly eventsSubscription = this._controlsChanges
    .pipe(
      switchMap(controls => merge(...controls.map(control => control.control?.events ?? EMPTY))),
      filter(event => event instanceof StatusChangeEvent || event instanceof TouchedChangeEvent)
    )
    .subscribe(() => this._controls.update(controls => [...controls]));

  get controls() {
    return this._controls();
  }

  get controlsChanges(): Observable<NgControl[]> {
    return this._controlsChanges.asObservable();
  }

  get hasMultipleControls() {
    return this.controls.length > 1;
  }

  addControl(control: NgControl) {
    this.emitControlsChange([...this.controls, control]);
  }

  emitControlsChange(controls: NgControl[]) {
    this._controls.set([...controls]);
    this._controlsChanges.next(controls);
  }

  ngOnDestroy() {
    this.eventsSubscription.unsubscribe();
  }
}
