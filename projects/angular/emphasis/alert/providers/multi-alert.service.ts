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
   * The index of the current alert among the open alerts. It follows the current alert when other alerts
   * are added, removed, opened or closed. When the current alert closes or goes away, the open alert
   * before it takes over, else the first one. An index set before its alert exists is kept.
   */
  private readonly index = linkedSignal<ClrAlert[], number>({
    source: this.openAlerts,
    computation: (open, previous) => {
      const alert = previous?.source[previous.value];
      if (!alert) {
        return previous?.value ?? 0;
      }
      if (open.includes(alert)) {
        return open.indexOf(alert);
      }
      const before = previous.source
        .slice(0, previous.value)
        .reverse()
        .find(earlier => open.includes(earlier));
      return before ? open.indexOf(before) : 0;
    },
  });
  private readonly position = computed(() => ({ index: this.current, alert: this.currentAlert }), {
    equal: (a, b) => a.index === b.index && a.alert === b.alert,
  });

  private readonly positionChanges = toObservable(this.position).pipe(
    skip(1),
    map(position => position.index)
  );

  /**
   * Emits the current index whenever the current alert or its index changes after subscribing.
   * It emits from an effect, so after the change detection pass that caused the change.
   */
  get changes(): Observable<number> {
    return this.positionChanges;
  }

  get current(): number {
    return this.index();
  }
  set current(index: number) {
    this.index.set(index);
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
