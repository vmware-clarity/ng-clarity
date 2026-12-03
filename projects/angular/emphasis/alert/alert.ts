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
  EventEmitter,
  Input,
  linkedSignal,
  OnDestroy,
  OnInit,
  Optional,
  Output,
  Renderer2,
  signal,
} from '@angular/core';
import { ClrCommonStringsService } from '@clr/angular/utils';

import { AlertIconAndTypesService } from './providers/icon-and-types.service';
import { MultiAlertService } from './providers/multi-alert.service';

@Component({
  selector: 'clr-alert',
  providers: [AlertIconAndTypesService],
  templateUrl: './alert.html',
  host: { '[class.alert-hidden]': 'hidden' },
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrAlert implements OnInit, OnDestroy {
  @Output('clrAlertClosedChange') _closedChanged = new EventEmitter<boolean>(false);

  private readonly small = signal(false);
  private readonly isClosable = signal(true);
  private readonly appLevel = signal(false);
  private readonly lightweight = signal(false);
  private readonly closeButtonAriaLabel = signal<string | undefined>(undefined);
  private readonly isClosed = signal(false);
  /**
   * In a `clr-alerts` group, every alert except the current one is hidden.
   */
  private readonly isHidden = linkedSignal(
    () => !!this.multiAlertService && this.multiAlertService.currentAlert !== this
  );
  private _origAlertType = '';

  /**
   * @deprecated The `_cdr`, `_renderer` and `_hostElement` parameters are no longer used and will be removed
   * in a future major version. They are kept so that subclasses calling `super()` keep compiling.
   */
  constructor(
    private iconService: AlertIconAndTypesService,
    _cdr: ChangeDetectorRef,
    @Optional() private multiAlertService: MultiAlertService,
    private commonStrings: ClrCommonStringsService,
    _renderer: Renderer2,
    _hostElement: ElementRef<HTMLElement>
  ) {}

  @Input('clrAlertSizeSmall')
  get isSmall(): boolean {
    return this.small();
  }
  set isSmall(value: boolean) {
    this.small.set(value);
  }

  @Input('clrAlertClosable')
  get closable(): boolean {
    return this.isClosable();
  }
  set closable(value: boolean) {
    this.isClosable.set(value);
  }

  @Input('clrAlertAppLevel')
  get isAppLevel(): boolean {
    return this.appLevel();
  }
  set isAppLevel(value: boolean) {
    this.appLevel.set(value);
  }

  /**
   * Defaults to the localized `alertCloseButtonAriaLabel` string.
   */
  @Input()
  get clrCloseButtonAriaLabel(): string {
    return this.closeButtonAriaLabel() ?? this.commonStrings.keys.alertCloseButtonAriaLabel;
  }
  set clrCloseButtonAriaLabel(value: string) {
    this.closeButtonAriaLabel.set(value);
  }

  @Input('clrAlertLightweight')
  get isLightweight(): boolean {
    return this.lightweight();
  }
  set isLightweight(val: boolean) {
    this.lightweight.set(val);

    this.configAlertType(this._origAlertType);
  }

  @Input('clrAlertType')
  get alertType(): string {
    return this.iconService.alertType;
  }
  set alertType(val: string) {
    this._origAlertType = val;

    this.configAlertType(val);
  }

  @Input('clrAlertIcon')
  set alertIconShape(value: string) {
    this.iconService.alertIconShape = value;
  }

  @Input('clrAlertClosed')
  set closed(value: boolean) {
    if (value && !this._closed) {
      this.close();
    } else if (!value && this._closed) {
      this.open();
    }
  }

  get _closed() {
    return this.isClosed();
  }
  set _closed(value: boolean) {
    this.isClosed.set(value);
  }

  get alertClass(): string {
    return this.iconService.iconInfoFromType(this.iconService.alertType).cssClass;
  }

  get hidden() {
    return this.isHidden();
  }
  set hidden(value: boolean) {
    this.isHidden.set(value);
  }

  /**
   * @deprecated No longer does anything. Kept for backwards compatibility with subclasses calling `super.ngOnInit()`.
   */
  ngOnInit() {
    // intentionally empty
  }

  /**
   * @deprecated No longer does anything. Kept for backwards compatibility with subclasses calling `super.ngOnDestroy()`.
   */
  ngOnDestroy() {
    // intentionally empty
  }

  configAlertType(val: string) {
    this.iconService.alertType = val;
  }

  open(): void {
    this._closed = false;
    if (this.multiAlertService) {
      this.multiAlertService.open();
    }
    this._closedChanged.emit(false);
  }

  close(): void {
    if (!this.closable) {
      return;
    }
    const isCurrentAlert = this.multiAlertService?.currentAlert === this;
    this._closed = true;
    if (this.multiAlertService) {
      this.multiAlertService.close(isCurrentAlert);
    }
    this._closedChanged.emit(true);
  }
}
