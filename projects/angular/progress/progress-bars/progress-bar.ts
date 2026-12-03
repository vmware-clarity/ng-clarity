/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, HostBinding, Input, signal } from '@angular/core';
import { isBooleanAttributeSet } from '@clr/angular/utils';

@Component({
  selector: 'clr-progress-bar',
  template: `
    <progress [id]="id" [attr.max]="max" [attr.value]="value" [attr.data-displayval]="displayValue"></progress>
    @if (displayStringValue()) {
      <span>{{ displayValue }}</span>
    }
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrProgressBar {
  @Input('clrColor') color?: string;

  @HostBinding('attr.id') externalId: string | null = '';

  // Signals for the inputs that the template reads, so that writes from code (e.g. through a ViewChild)
  // also render under OnPush. The other inputs are only read by host bindings, which the parent view refreshes.
  private readonly _max = signal<number | string>(100);
  private readonly _displayval = signal<string | undefined>(undefined);
  private readonly _value = signal<number | string>(0);
  private readonly _ID = signal<string | undefined>(undefined);
  private readonly _labeled = signal(false);
  private _fade = false;
  private _loop = false;
  private _flash = false;
  private _flashDanger = false;
  private _compact = false;

  @Input('clrMax')
  get max(): number | string {
    return this._max();
  }
  set max(value: number | string) {
    this._max.set(value);
  }

  @Input('clrDisplayval')
  get displayval(): string | undefined {
    return this._displayval();
  }
  set displayval(value: string | undefined) {
    this._displayval.set(value);
  }

  /*
   * No need to convert to `number` cause we could have
   * floating point and parseInt will round the numbers
   *
   * working with string won't have any side-effects,
   * we don't do any math so string will do the job.
   */
  @Input('clrValue')
  get value(): number | string {
    return this._value();
  }
  set value(value: number | string) {
    this._value.set(value);
  }

  @Input()
  get id(): string | undefined {
    return this._ID();
  }
  set id(value: string) {
    this._ID.set(value);
    this.externalId = null;
  }

  @HostBinding('class.progress')
  get progressClass() {
    return true;
  }

  @Input('clrCompact')
  set clrCompact(value: boolean | string) {
    this._compact = isBooleanAttributeSet(value);
  }

  @HostBinding('class.compact')
  get compactClass() {
    return this._compact;
  }

  @Input('clrLabeled')
  set clrLabeled(value: boolean | string) {
    this._labeled.set(isBooleanAttributeSet(value));
  }

  @HostBinding('class.labeled')
  get labeledClass() {
    return this._labeled();
  }

  @Input('clrFade')
  set clrFade(value: boolean | string) {
    this._fade = isBooleanAttributeSet(value);
  }

  @HostBinding('class.progress-fade')
  get fadeClass() {
    return this._fade;
  }

  @Input('clrLoop')
  set clrLoop(value: boolean | string) {
    this._loop = isBooleanAttributeSet(value);
  }

  @HostBinding('class.loop')
  get loopClass() {
    return this._loop;
  }

  @HostBinding('class.warning')
  get warningClass() {
    return this.color === 'warning';
  }

  @HostBinding('class.success')
  get successClass() {
    return this.color === 'success';
  }

  @HostBinding('class.danger')
  get dangerClass() {
    return this.color === 'danger';
  }

  @Input('clrFlash')
  set clrFlash(value: boolean | string) {
    this._flash = isBooleanAttributeSet(value);
  }

  @HostBinding('class.flash')
  get flashClass() {
    return this._flash;
  }

  /** @deprecated since 2.0, remove in 4.0 */
  @Input('clrFlashDanger')
  set clrFlashDanger(value: boolean | string) {
    this._flashDanger = isBooleanAttributeSet(value);
  }

  @HostBinding('class.flash-danger')
  get flashDangerClass() {
    return this._flashDanger;
  }

  /**
   * Make sure that we always will have something that is readable
   * for the screen reader
   */
  get displayValue() {
    if (this.displayval) {
      return this.displayval;
    }
    return `${this.value || 0}%`;
  }

  /**
   * Display optional text only when labeled is eneabled
   */
  displayStringValue() {
    return this._labeled();
  }
}
