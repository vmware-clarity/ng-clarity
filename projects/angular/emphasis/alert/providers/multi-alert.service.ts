/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { computed, Injectable, linkedSignal, QueryList, signal } from '@angular/core';
import { Observable, Subject, Subscription } from 'rxjs';

import { ClrAlert } from '../alert';

@Injectable()
export class MultiAlertService {
  private subscription: Subscription | undefined;
  private readonly alerts = signal<ClrAlert[]>([]);
  private readonly openAlerts = computed(() => this.alerts().filter(alert => !alert._closed));
  /**
   * The index that picks the current alert while none is selected, for example
   * when `clrCurrentAlertIndex` is bound before the alerts are projected.
   */
  private requestedIndex = 0;
  /**
   * The current alert, kept by identity: alerts that open, close, get added or get removed around it
   * do not change which alert is shown. When the current alert closes or goes away,
   * the open alert before it takes over, else the first one.
   */
  private readonly selectedAlert = linkedSignal<ClrAlert[], ClrAlert | undefined>({
    source: this.openAlerts,
    computation: (open, previous) => {
      const alert = previous?.value;
      if (!alert) {
        // an index past the last open alert shows none, as before, until the alerts reach it
        return open[this.requestedIndex] ?? (previous?.source.length ? undefined : open[0]);
      }
      if (open.includes(alert)) {
        return alert;
      }
      const before = previous.source.slice(0, Math.max(0, previous.source.indexOf(alert)));
      return before.reverse().find(earlier => open.includes(earlier)) ?? open[0];
    },
  });
  private _change = new Subject<number>();
  private reportedIndex: number | undefined;
  private reportedAlert: ClrAlert | undefined;

  /**
   * The Observable that lets other classes subscribe to changes
   */
  get changes(): Observable<number> {
    return this._change.asObservable();
  }

  get current(): number {
    const alert = this.selectedAlert();
    if (alert) {
      return this.openAlerts().indexOf(alert);
    }
    return this.count ? this.requestedIndex : 0;
  }
  set current(index: number) {
    const changed = index !== this.current;
    this.requestedIndex = index;
    this.selectedAlert.set(this.openAlerts()[index]);
    if (changed) {
      this.report(index);
    }
  }

  get activeAlerts() {
    return this.openAlerts();
  }

  get currentAlert(): ClrAlert {
    return this.selectedAlert() as ClrAlert;
  }
  set currentAlert(alert: ClrAlert) {
    if (this.activeAlerts.includes(alert)) {
      this.current = this.activeAlerts.indexOf(alert);
    }
  }

  get count() {
    return this.activeAlerts.length;
  }

  /**
   * Called with the group's alerts when they are first projected, and again whenever they change.
   */
  manage(alerts: QueryList<ClrAlert>) {
    const initial = !this.subscription;
    this.subscription?.unsubscribe();
    this.alerts.set(alerts.toArray());
    this.subscription = alerts.changes.subscribe(() => {
      this.alerts.set(alerts.toArray());
      this.reportIfChanged();
    });

    if (initial) {
      // broadcast the initial index
      this.report(this.current);
    } else {
      this.reportIfChanged();
    }
  }

  next() {
    this.moveBy(1);
  }

  previous() {
    this.moveBy(-1);
  }

  /**
   * Opening an alert does not change the current alert, unless the group had no open alert.
   */
  open() {
    this.reportIfChanged();
  }

  /**
   * Closing the current alert shows the open alert before it, else the first one.
   * Closing another alert keeps the current alert, though its index can change.
   */
  close(isCurrentAlert: boolean) {
    if (isCurrentAlert) {
      this.moveTo(this.currentAlert);
    } else {
      this.reportIfChanged();
    }
  }

  destroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  /**
   * Moves the given number of open alerts forward (or back, when negative), wrapping around at both ends.
   */
  private moveBy(offset: number) {
    const open = this.activeAlerts;
    if (open.length === 0) {
      return;
    }
    const index = (this.current + offset + open.length) % open.length;
    this.moveTo(open[index]);
  }

  /**
   * Unlike the `current` setter, this always notifies, even when the index stays the same,
   * because closing an alert can change the alert at that index.
   */
  private moveTo(alert: ClrAlert | undefined) {
    const open = this.activeAlerts;
    if (open.length === 0) {
      this.requestedIndex = 0;
      return;
    }
    const target = alert && open.includes(alert) ? alert : open[0];
    this.selectedAlert.set(target);
    this.requestedIndex = open.indexOf(target);
    this.report(this.requestedIndex);
  }

  private report(index: number) {
    this.reportedIndex = index;
    this.reportedAlert = this.currentAlert;
    this._change.next(index);
  }

  /**
   * Reports an index or alert that changed because other alerts were added, removed, opened or closed.
   * That happens while the app's view is being checked (content queries, `[clrAlertClosed]` bindings),
   * so the report waits for a microtask: a two-way `clrCurrentAlertIndex` bound to a plain field
   * would otherwise change after it was checked in Zone apps.
   */
  private reportIfChanged() {
    Promise.resolve().then(() => {
      if (this.current !== this.reportedIndex || this.currentAlert !== this.reportedAlert) {
        this.report(this.current);
      }
    });
  }
}
