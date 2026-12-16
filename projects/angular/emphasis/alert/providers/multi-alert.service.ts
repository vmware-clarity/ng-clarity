/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Injectable, QueryList, signal } from '@angular/core';
import { Observable, Subject, Subscription } from 'rxjs';

import { ClrAlert } from '../alert';

@Injectable()
export class MultiAlertService {
  private subscription: Subscription | undefined;
  private allAlerts = signal<ClrAlert[]>([]);
  private _change = new Subject<number>();
  private _current = signal(0);

  /**
   * The Observable that lets other classes subscribe to changes
   */
  get changes(): Observable<number> {
    return this._change.asObservable();
  }

  get current() {
    return this._current();
  }
  set current(index: number) {
    if (index !== this._current()) {
      this._current.set(index);
      this._change.next(index);
    }
  }

  get activeAlerts() {
    return this.allAlerts().filter(alert => !alert._closed);
  }

  get currentAlert() {
    return this.activeAlerts[this.current];
  }
  set currentAlert(alert: ClrAlert) {
    this.current = this.activeAlerts.indexOf(alert);
  }

  get count() {
    return this.activeAlerts.length;
  }

  manage(alerts: QueryList<ClrAlert>) {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.allAlerts.set(alerts.toArray());
    // we have to also broadcast that initial index
    this._change.next(this.current);

    this.subscription = alerts.changes.subscribe(() => {
      this.allAlerts.set(alerts.toArray());
      if (this.current >= this.allAlerts().length) {
        this.current = Math.max(0, this.allAlerts().length - 1);
      }
    });
  }

  next() {
    this._current.set(this.current === this.activeAlerts.length - 1 ? 0 : this.current + 1);
    this._change.next(this.current);
  }

  previous() {
    if (this.activeAlerts.length === 0) {
      return;
    }
    this._current.set(this.current === 0 ? this.activeAlerts.length - 1 : this.current - 1);
    this._change.next(this.current);
  }

  open() {
    if (this.activeAlerts.length === 0) {
      return;
    }

    if (!this.currentAlert) {
      this._current.set(0);
    }

    this._change.next(this.current);
  }

  close(closedIndex: number) {
    if (this.activeAlerts.length === 0) {
      return;
    }

    if (closedIndex >= 0 && closedIndex <= this.current) {
      this._current.set(Math.max(0, this.current - 1));
    }

    this._change.next(this.current);
  }

  destroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
