/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  AfterViewInit,
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  numberAttribute,
  OnDestroy,
  OnInit,
  ViewEncapsulation,
} from '@angular/core';
import { Subscription } from 'rxjs';

import { ClarityIcons } from './icon.service';
import { Directions, Orientations, StatusTypes } from './interfaces/icon.interfaces';
import { GlobalStateService } from './services/global.service';
import { IconHtmlPipe } from './utils/icon-html.pipe';
import { pxToRem, updateIconSizeStyle } from './utils/icon.classnames';
import { getIconBadgeSVG, getIconSVG } from './utils/icon.svg-helpers';

const DIRECTIONS: readonly Directions[] = ['up', 'down', 'left', 'right'];
const ORIENTATIONS: readonly Orientations[] = ['horizontal', 'vertical'];
const STATUS_TYPES: readonly StatusTypes[] = ['neutral', 'info', 'success', 'warning', 'danger'];
@Component({
  selector: 'clr-icon, cds-icon',
  templateUrl: './icon.component.html',
  styleUrls: ['./icon.component.scss'],
  encapsulation: ViewEncapsulation.ExperimentalIsolatedShadowDom,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.shape]': 'shape',
    '[attr.size]': 'size',
    '[attr.direction]': 'direction',
    '[attr.flip]': 'flip',
    '[attr.solid]': 'solid ? true : null',
    '[attr.status]': 'status',
    '[attr.inverse]': 'inverse ? true : null',
    '[attr.badge]': 'badge',
    '[attr.inner-offset]': 'innerOffset',
  },
  imports: [IconHtmlPipe],
  providers: [IconHtmlPipe],
})
export class ClrIcon implements OnInit, AfterViewInit, OnDestroy {
  iconSVG = '';
  isStringIcon = false;

  private _shape: string = 'unknown';
  private _size: string | undefined;
  private _direction: Directions | undefined;
  private _flip: Orientations | undefined;
  private _solid: boolean = false;
  private _status: StatusTypes | undefined;
  private _inverse: boolean = false;
  private _badge: string | StatusTypes | 'inherit' | 'warning-triangle' | 'inherit-triangle' | true | false | undefined;
  private _innerOffset: number | undefined;
  private subscription: Subscription | undefined;
  private _priorShape = 'unknown';

  constructor(
    public el: ElementRef<HTMLElement>,
    private cdr: ChangeDetectorRef
  ) {}

  @Input()
  get shape(): string {
    return this._shape;
  }
  set shape(value: string | null | undefined) {
    if ((value || (value && value.length)) && this._shape !== value) {
      this._priorShape = this._shape;
      this._shape = value;
      this.updateIcon();
    }
  }
  @Input()
  get size(): string | undefined {
    return this._size;
  }
  set size(value: string | null | undefined) {
    const size = value ?? undefined;
    if (size !== this._size) {
      this._size = size;
      this.updateIconSize(size ?? '');
    }
  }
  @Input()
  get direction(): Directions | undefined {
    return this._direction;
  }
  set direction(value: Directions | string | null | undefined) {
    const direction = DIRECTIONS.includes(value as Directions) ? (value as Directions) : undefined;
    if (direction !== this._direction) {
      this._direction = direction;
      this.updateIcon();
    }
  }
  @Input()
  get flip(): Orientations | undefined {
    return this._flip;
  }
  set flip(value: Orientations | string | null | undefined) {
    const flip = ORIENTATIONS.includes(value as Orientations) ? (value as Orientations) : undefined;
    if (flip !== this._flip) {
      this._flip = flip;
      this.updateIcon();
    }
  }
  @Input({ transform: booleanAttribute })
  get solid() {
    return this._solid;
  }
  set solid(value: boolean) {
    if (value !== this._solid) {
      this._solid = value;
      this.updateIcon();
    }
  }
  @Input()
  get status(): StatusTypes | undefined {
    return this._status;
  }
  set status(value: StatusTypes | string | null | undefined) {
    const status = STATUS_TYPES.includes(value as StatusTypes) ? (value as StatusTypes) : undefined;
    if (status !== this._status) {
      this._status = status;
      this.updateIcon();
    }
  }
  @Input({ transform: booleanAttribute })
  get inverse() {
    return this._inverse;
  }
  set inverse(value: boolean) {
    if (value !== this._inverse) {
      this._inverse = value;
      this.updateIcon();
    }
  }
  @Input()
  get badge() {
    return this._badge;
  }
  set badge(value) {
    if (value !== this._badge) {
      this._badge = value;
      this.updateIcon();
    }
  }
  /**
   * Given a pixel value, offsets any surrounding whitespace within the icon's svg,
   * growing it outward by that amount on every side so the visible glyph fills its box.
   */
  @Input({ transform: numberAttribute })
  get innerOffset(): number | undefined {
    return this._innerOffset;
  }
  set innerOffset(value: number) {
    if (value !== this._innerOffset) {
      this._innerOffset = value;
      this.updateInnerOffset(value);
    }
  }

  ngOnInit() {
    this.updateIcon(); // Initial render

    this.subscription = GlobalStateService.stateUpdates.subscribe(update => {
      if (update.key === 'iconRegistry' && ClarityIcons.getIconShape(this.shape) && this._priorShape !== this.shape) {
        this._priorShape = this.shape;
        this.updateIcon();
      }
    });
  }

  ngAfterViewInit() {
    this.cleanUpAdoptedStyleSheets();
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  updateIcon() {
    const shapeTemplate = ClarityIcons.getIconShape(this.shape) || ClarityIcons.getIconShape('unknown');

    if (typeof shapeTemplate === 'string') {
      this.isStringIcon = true;
      this.iconSVG = shapeTemplate as string;
    } else {
      this.isStringIcon = false;
      this.iconSVG = getIconSVG(this) + getIconBadgeSVG(this);
    }
    this.cdr.markForCheck();
  }

  updateIconSize(value: string) {
    updateIconSizeStyle(this.el.nativeElement, value);
  }

  updateInnerOffset(value: number) {
    if (typeof value === 'number' && value > 0) {
      this.el.nativeElement.style.setProperty('--inner-offset', pxToRem(value));
    } else {
      this.el.nativeElement.style.removeProperty('--inner-offset');
    }
  }

  /*
    @TODO - remove in v19 after `cds-icon` selector is removed
    If @cds/core is used in combination with @clr/angular the internal components or others that use `cds-icon` tag
    get double icons and leaking style sheets from the web component so we need to clear these up.
  */
  private cleanUpAdoptedStyleSheets() {
    const shadow = this.el.nativeElement.shadowRoot;
    if (shadow) {
      shadow.adoptedStyleSheets = [];
    }
  }
}
