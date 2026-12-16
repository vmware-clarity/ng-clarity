/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { computed, Injectable, linkedSignal, QueryList, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { map, Observable, skip, Subscription } from 'rxjs';

import { ClrAlert } from '../alert';

@Injectable()
export class MultiAlertService {
  private subscription: Subscription | undefined;
  private readonly alerts = signal<ClrAlert[]>([]);
  private readonly openAlerts = computed(() => this.alerts().filter(alert => !alert._closed));
  /**
   * The index of the current alert among the open alerts.
   * When other alerts are added, removed, opened or closed, it moves along with the current alert.
   * When the current alert itself is closed or removed, the alert before it becomes current.
   */
  private readonly _current = linkedSignal<ClrAlert[], number>({
    source: this.openAlerts,
    computation: (openAlerts, previous) => {
      if (!previous) {
        return 0;
      }
      const { source: oldOpenAlerts, value: oldIndex } = previous;
      const oldCurrentAlert = oldOpenAlerts[oldIndex];
      if (!oldCurrentAlert) {
        // the index was set before its alert was projected, so keep it
        return oldIndex;
      }
      if (openAlerts.includes(oldCurrentAlert)) {
        return openAlerts.indexOf(oldCurrentAlert);
      }
      const indexBefore = Math.max(0, oldIndex - 1);
      const lastIndex = Math.max(0, openAlerts.length - 1);
      return Math.min(indexBefore, lastIndex);
    },
  });

  /**
   * Emits the index whenever the current alert or its index changes. It skips the value that
   * toObservable replays to each new subscriber, so subscribers get only the changes.
   */
  private readonly _change = toObservable(
    computed(() => ({ index: this.current, alert: this.currentAlert }), {
      equal: (a, b) => a.index === b.index && a.alert === b.alert,
    })
  ).pipe(
    skip(1),
    map(({ index }) => index)
  );

  /**
   * The Observable that lets other classes subscribe to changes
   */
  get changes(): Observable<number> {
    return this._change;
  }

  get current(): number {
    return this._current();
  }
  set current(index: number) {
    this._current.set(index);
  }

  get activeAlerts() {
    return this.openAlerts();
  }

  get currentAlert(): ClrAlert {
    return this.activeAlerts[this.current];
  }
  set currentAlert(alert: ClrAlert) {
    if (this.activeAlerts.includes(alert)) {
      this.current = this.activeAlerts.indexOf(alert);
    }
  }

  get count() {
    return this.activeAlerts.length;
  }

  manage(alerts: QueryList<ClrAlert>) {
    this.subscription?.unsubscribe();
    this.alerts.set(alerts.toArray());
    this.subscription = alerts.changes.subscribe(() => this.alerts.set(alerts.toArray()));
  }

  next() {
    if (this.count === 0) {
      return;
    }
    this.current = this.current === this.count - 1 ? 0 : this.current + 1;
  }

  previous() {
    if (this.count === 0) {
      return;
    }
    this.current = this.current === 0 ? this.count - 1 : this.current - 1;
  }

  open() {
    if (this.count === 0) {
      return;
    }
    if (!this.currentAlert) {
      this.current = 0;
    }
  }

  destroy() {
    this.subscription?.unsubscribe();
  }
}
