/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ElementRef, HostListener, Input } from '@angular/core';
import { ClrBadge } from '@clr/angular/emphasis/badge';
import { Type } from '@clr/angular/emphasis/common';
import { stringOrEmpty } from '@clr/angular/utils';

export enum ClrLabelColors {
  None = '',
  Info = 'info',
  Warning = 'warning',
  Danger = 'danger',
  Success = 'success',
  Gray = 'gray',
  Blue = 'blue',
  LightBlue = 'light-blue',
  Orange = 'orange',
  Purple = 'purple',
}

@Component({
  selector: 'clr-label',
  template: `@if (textContent) {
      <span class="text">{{ textContent }}</span>
    }

    @if (badgeText) {
      <clr-badge>{{ badgeText }}</clr-badge>
    }

    <ng-content></ng-content>`,
  host: {
    class: 'label',
    '[class.clickable]': 'clickable',
    '[class.disabled]': 'disabled',
    '[attr.role]': "clickable ? 'button' : null",
    '[attr.tabindex]': 'clickable && !disabled ? 0 : null',
    '[attr.aria-disabled]': "clickable && disabled ? 'true' : null",
    '[class.solid]': 'isSolid',
    '[class]': 'colorClass',
  },
  imports: [ClrBadge],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ClrLabel {
  @Input({
    alias: 'clrColor',
    transform: (value: ClrLabelColors | string | null | undefined) => value ?? ClrLabelColors.None,
  })
  color: ClrLabelColors | string = ClrLabelColors.None;
  @Input({ alias: 'clrBadgeText', transform: stringOrEmpty }) badgeText = '';
  @Input({ alias: 'clrText', transform: stringOrEmpty }) textContent = '';
  @Input('clrClickable') clickable = false;
  @Input('clrDisabled') disabled = false;
  @Input({ alias: 'clrType', transform: (value: Type | string | null | undefined) => value ?? Type.Outlined }) type:
    Type | string = Type.Outlined;

  constructor(private el: ElementRef<HTMLElement>) {
    // Capture phase, so it runs before the click handlers that the app binds on the same element.
    // No removeEventListener needed: the listener lives on the host element and only references this
    // instance, so both are garbage-collected together once Angular destroys the component.
    el.nativeElement.addEventListener('click', this.stopClickIfDisabled, true);
  }

  get isSolid() {
    return this.type === Type.Solid;
  }

  get colorClass() {
    return this.color ? `label-${this.color}` : '';
  }

  private stopClickIfDisabled = ($event: MouseEvent) => {
    if (this.clickable && this.disabled) {
      $event.preventDefault();
      $event.stopImmediatePropagation();
    }
  };

  @HostListener('keydown.enter', ['$event'])
  @HostListener('keydown.space', ['$event'])
  private onActivationKeydown($event: KeyboardEvent) {
    if (this.clickable && !this.disabled && $event.target === this.el.nativeElement) {
      $event.preventDefault(); // keep space from scrolling the page
      this.el.nativeElement.click();
    }
  }
}
