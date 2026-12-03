/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  Inject,
  Input,
  OnDestroy,
  OnInit,
  Optional,
  Renderer2,
  signal,
} from '@angular/core';
import {
  ClrPopoverContent,
  ClrPopoverPosition,
  ClrPopoverService,
  ClrPopoverType,
  POPOVER_HOST_ORIGIN,
  TOOLTIP_POSITIONS,
} from '@clr/angular/popover/common';
import { uniqueIdFactory } from '@clr/angular/utils';

import { TooltipIdService } from './providers/tooltip-id.service';
import { TooltipMouseService } from './providers/tooltip-mouse.service';

const SIZES = ['xs', 'sm', 'md', 'lg'];

const defaultPosition = ClrPopoverPosition.RIGHT;
const defaultSize = 'sm';

@Component({
  selector: 'clr-tooltip-content',
  template: `<ng-content></ng-content>`,
  host: {
    '[class.tooltip-content]': 'true',
    '[style.opacity]': '1',
    '[attr.role]': '"tooltip"',
    '[id]': 'id',
  },
  standalone: false,
  hostDirectives: [ClrPopoverContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrTooltipContent implements OnInit, OnDestroy {
  // A signal, so that the [id] host binding also renders a value written from code.
  private readonly idState = signal('');
  private _position!: ClrPopoverPosition;
  private _size!: string;

  constructor(
    @Optional()
    @Inject(POPOVER_HOST_ORIGIN)
    parentHost: ElementRef<HTMLElement>,
    private tooltipIdService: TooltipIdService,
    public el: ElementRef,
    private renderer: Renderer2,
    popoverService: ClrPopoverService,
    private tooltipMouseService: TooltipMouseService,
    private popoverContent: ClrPopoverContent
  ) {
    popoverService.panelClass.push('clr-tooltip-container');
    popoverContent.contentType = ClrPopoverType.TOOLTIP;

    popoverContent.scrollToClose = true;

    if (!parentHost) {
      throw new Error('clr-tooltip-content should only be used inside of a clr-tooltip');
    }

    // Set the default id in case consumer does not supply a custom id.
    this.id = uniqueIdFactory();
  }

  @Input()
  get id(): string {
    return this.idState();
  }
  set id(value: string) {
    const id = value || '';

    this.idState.set(id);
    this.tooltipIdService.id.set(id);
  }

  @Input('clrPosition')
  get position() {
    return this._position;
  }
  set position(value: string | ClrPopoverPosition) {
    const posIndex = TOOLTIP_POSITIONS.indexOf(value as ClrPopoverPosition);

    this._position = value && posIndex > -1 ? TOOLTIP_POSITIONS[posIndex] : defaultPosition;

    this.popoverContent.contentAt = this._position;
  }

  @Input('clrSize')
  get size() {
    return this._size;
  }
  set size(value: string) {
    const oldSize = this._size;
    const newSize = SIZES.includes(value) ? value : defaultSize;

    this._size = newSize;
    this.updateCssClass({ oldClass: `tooltip-${oldSize}`, newClass: `tooltip-${newSize}` });
  }

  ngOnInit() {
    this.size = this.size || defaultSize;
    this.position = this.position || defaultPosition;
  }

  ngOnDestroy() {
    // The trigger stops pointing at content that is gone, unless newer content already took over.
    if (this.tooltipIdService.id() === this.id) {
      this.tooltipIdService.id.set(undefined);
    }
  }

  @HostListener('mouseenter')
  private onMouseEnter() {
    this.tooltipMouseService.onMouseEnterContent();
  }

  @HostListener('mouseleave')
  private onMouseLeave() {
    this.tooltipMouseService.onMouseLeaveContent();
  }

  private updateCssClass({ oldClass, newClass }: { oldClass: string; newClass: string }) {
    this.renderer.removeClass(this.el.nativeElement, oldClass);
    this.renderer.addClass(this.el.nativeElement, newClass);
  }
}
