/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Directive, ElementRef, HostListener, Input, Renderer2 } from '@angular/core';
import { BASIC_FOCUSABLE_ITEM_PROVIDER, FocusableItem } from '@clr/angular/utils';

import { ClrDropdown } from './dropdown';
import { RootDropdownService } from './providers/dropdown.service';

@Directive({
  selector: '[clrDropdownItem]',
  host: {
    '[class.disabled]': 'disabled',
    '[class.dropdown-item]': 'true',
    '[attr.role]': 'role',
    '[attr.aria-disabled]': 'disabled',
    '[attr.id]': 'dropdownItemId',
  },
  providers: [BASIC_FOCUSABLE_ITEM_PROVIDER],
  standalone: false,
})
export class ClrDropdownItem {
  /**
   * The role of the item, `menuitem` unless the item says otherwise.
   *
   * An item that represents a setting rather than a command needs one of the checkable menu roles -
   * `menuitemradio` for one of several exclusive settings, `menuitemcheckbox` for an independent one -
   * so that assistive technology can announce which of them is applied. Writing the role as a plain
   * attribute on the item is not enough: the host binding above would win over it.
   */
  @Input({ transform: (value: string | null | undefined) => value ?? 'menuitem' }) role = 'menuitem';

  private readonly defaultId = this.focusableItem.id;

  constructor(
    private dropdown: ClrDropdown,
    private _dropdownService: RootDropdownService,
    protected focusableItem: FocusableItem,
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  @Input('clrDisabled')
  get disabled(): boolean | undefined {
    return this.focusableItem.disabled;
  }
  set disabled(value: boolean | string) {
    // Empty string attribute evaluates to false but should disable the item, so we need to add a special case for it.
    this.focusableItem.disabled = !!value || value === '';
  }

  /**
   * Let you overwrite the focusable auto increment id.
   */
  @Input('id')
  get dropdownItemId() {
    return this.focusableItem.id;
  }
  set dropdownItemId(value: string | null | undefined) {
    this.focusableItem.id = value ?? this.defaultId;
  }

  @HostListener('click')
  private onDropdownItemClick(): void {
    // Move focus back to the root dropdown trigger.
    // This is done BEFORE the dropdown is closed so that focus gets moved properly if a modal is opened.
    if (this.dropdown.isMenuClosable && !this.disabled && this.dropdown.popoverService.open) {
      const rootDropdown = this.findRootDropdown();

      rootDropdown.focusHandler.focus();
    }

    // Ensure that the dropdown is closed after custom dropdown item click event handlers have run.
    setTimeout(() => {
      if (this.dropdown.isMenuClosable && !this.disabled) {
        this._dropdownService.closeMenus();
      }
    });
  }

  @HostListener('keydown.space', ['$event'])
  private onSpaceKeydown($event: KeyboardEvent) {
    this.stopImmediatePropagationIfDisabled($event);
  }

  @HostListener('keydown.enter', ['$event'])
  private onEnterKeydown($event: KeyboardEvent) {
    this.stopImmediatePropagationIfDisabled($event);
  }

  private stopImmediatePropagationIfDisabled($event: Event) {
    if (this.disabled) {
      $event.preventDefault(); // prevent click event
      $event.stopImmediatePropagation();
    }
  }

  private findRootDropdown() {
    let rootDropdown = this.dropdown;

    while (rootDropdown.parent) {
      rootDropdown = rootDropdown.parent;
    }

    return rootDropdown;
  }
}
