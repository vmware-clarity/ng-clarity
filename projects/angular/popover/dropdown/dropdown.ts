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
  Input,
  OnDestroy,
  Optional,
  SkipSelf,
} from '@angular/core';
import { ClrPopoverHostDirective, ClrPopoverPoint, ClrPopoverService } from '@clr/angular/popover/common';
import { FOCUS_SERVICE_PROVIDER } from '@clr/angular/utils';
import { Subscription } from 'rxjs';

import { DROPDOWN_FOCUS_HANDLER_PROVIDER, DropdownFocusHandler } from './providers/dropdown-focus-handler.service';
import { ROOT_DROPDOWN_PROVIDER, RootDropdownService } from './providers/dropdown.service';

@Component({
  selector: 'clr-dropdown',
  template: `<ng-content></ng-content>`,
  host: {
    '[class.dropdown]': 'true',
    '[class.open]': 'popoverService.open',
  },
  providers: [ROOT_DROPDOWN_PROVIDER, FOCUS_SERVICE_PROVIDER, DROPDOWN_FOCUS_HANDLER_PROVIDER],
  hostDirectives: [ClrPopoverHostDirective],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrDropdown implements OnDestroy {
  @Input('clrCloseMenuOnItemClick') isMenuClosable = true;

  private subscriptions: Subscription[] = [];

  constructor(
    @SkipSelf()
    @Optional()
    public parent: ClrDropdown,
    public popoverService: ClrPopoverService,
    public focusHandler: DropdownFocusHandler,
    // Not used: the open state is a signal. Kept so that subclasses calling super() keep compiling.
    cdr: ChangeDetectorRef,
    dropdownService: RootDropdownService
  ) {
    this.subscriptions.push(dropdownService.changes.subscribe(value => (popoverService.open = value)));
  }

  openAtPoint(point: ClrPopoverPoint, targetElement?: HTMLElement) {
    this.popoverService.openAtPoint(point, targetElement);
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }
}
