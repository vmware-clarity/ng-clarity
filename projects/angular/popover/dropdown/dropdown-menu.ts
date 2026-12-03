/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  ContentChildren,
  ElementRef,
  HostBinding,
  Inject,
  Input,
  OnDestroy,
  Optional,
  QueryList,
  SkipSelf,
} from '@angular/core';
import {
  ClrPopoverContent,
  ClrPopoverPosition,
  ClrPopoverService,
  ClrPopoverType,
  DROPDOWN_POSITIONS,
  POPOVER_HOST_ORIGIN,
} from '@clr/angular/popover/common';
import { FocusableItem } from '@clr/angular/utils';

import { DropdownFocusHandler } from './providers/dropdown-focus-handler.service';

@Component({
  selector: 'clr-dropdown-menu',
  template: `<ng-content></ng-content>`,
  host: {
    '[class.dropdown-menu]': 'true',
    '[attr.role]': '"menu"',
  },
  standalone: false,
  hostDirectives: [ClrPopoverContent],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ClrDropdownMenu implements AfterContentInit, OnDestroy {
  @ContentChildren(FocusableItem) items!: QueryList<FocusableItem>;

  private readonly defaultPosition: ClrPopoverPosition;

  constructor(
    @Optional()
    @Inject(POPOVER_HOST_ORIGIN)
    parentHost: ElementRef<HTMLElement>,
    @Optional()
    @SkipSelf()
    nested: ClrDropdownMenu,
    private focusHandler: DropdownFocusHandler,
    private elementRef: ElementRef,
    private popoverService: ClrPopoverService,
    private popoverContent: ClrPopoverContent
  ) {
    if (!parentHost) {
      throw new Error('clr-dropdown-menu should only be used inside of a clr-dropdown');
    }

    popoverContent.scrollToClose = true;

    popoverContent.contentType = ClrPopoverType.DROPDOWN;

    this.defaultPosition = nested ? ClrPopoverPosition.RIGHT_TOP : ClrPopoverPosition.BOTTOM_LEFT;
    popoverContent.contentAt = this.defaultPosition;

    popoverService.panelClass.push('clr-dropdown-container');
  }

  /*
   * Fallback to hide when *clrIfOpen is not being used
   */
  @HostBinding('class.is-off-screen')
  get isOffScreen() {
    return !this.popoverService.open;
  }

  @Input('clrPosition')
  set position(position: string | ClrPopoverPosition | null | undefined) {
    if (!position) {
      this.popoverContent.contentAt = this.defaultPosition;
      return;
    }

    const posIndex = DROPDOWN_POSITIONS.indexOf(position as ClrPopoverPosition);

    if (posIndex === -1) {
      return;
    }

    // set the popover values based on menu position
    this.popoverContent.contentAt = DROPDOWN_POSITIONS[posIndex];
  }

  ngAfterContentInit() {
    this.focusHandler.container = this.elementRef.nativeElement;
    this.items.changes.subscribe(() => this.focusHandler.addChildren(this.items.toArray()));
    // I saw this on GitHub as a solution to avoid code duplication because of missed QueryList changes
    this.items.notifyOnChanges();
  }

  ngOnDestroy() {
    this.focusHandler.resetChildren();
  }
}
