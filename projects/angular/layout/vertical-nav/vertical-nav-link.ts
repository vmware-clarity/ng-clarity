/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  Optional,
} from '@angular/core';
import { fromEvent, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { VerticalNavGroupService } from './providers/vertical-nav-group.service';

@Component({
  selector: '[clrVerticalNavLink]',
  template: `
    <ng-content select="[clrVerticalNavIcon]"></ng-content>
    <span class="nav-text">
      <ng-content></ng-content>
    </span>
  `,
  host: {
    class: 'nav-link',
  },
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrVerticalNavLink implements OnDestroy {
  private destroy$ = new Subject<void>();

  constructor(
    host: ElementRef<HTMLElement>,
    /** @deprecated Unused; kept for constructor signature compatibility. To be removed in a future major version. */
    ref: ChangeDetectorRef,
    @Optional() @Inject(VerticalNavGroupService) navGroupService: VerticalNavGroupService | null
  ) {
    // Note: since the `VerticalNavGroupService` is an optional provider, we'll setup the event
    // listener only when the `[clrVerticalLink]` is located within the `clr-vertical-nav-group`.
    navGroupService &&
      fromEvent(host.nativeElement, 'click')
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => navGroupService.expand());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
  }
}
