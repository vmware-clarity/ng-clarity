/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ContentChild, Input, signal } from '@angular/core';
import { ClrCommonStringsService } from '@clr/angular/utils';

import { ClrDatagridDetailHeader } from './datagrid-detail-header';
import { DEFAULT_DETAIL_WIDTH, DetailService, MAX_DETAIL_WIDTH, MIN_DETAIL_WIDTH } from './providers/detail.service';

@Component({
  selector: 'clr-dg-detail',
  host: {
    '[class.datagrid-detail-pane]': 'true',
    '[class.datagrid-detail-custom-width]': 'isCustomWidth',
    '[style.width.%]': 'width',
  },
  // We put the @if on the cdkTrapFocus so it doesn't always exist on the page
  // have to test for presence of header for aria-describedby because it was causing unit tests to crash
  template: `
    @if (detailService.isOpen) {
      <div
        cdkTrapFocus
        [cdkTrapFocusAutoCapture]="!header"
        class="datagrid-detail-pane-content"
        role="dialog"
        [id]="detailService.id"
        aria-modal="true"
        [attr.aria-labelledby]="labelledBy"
        [attr.aria-label]="label"
      >
        <div class="clr-sr-only">{{ commonStrings.keys.detailPaneStart }}</div>
        <ng-content></ng-content>
        <div class="clr-sr-only">{{ commonStrings.keys.detailPaneEnd }}</div>
      </div>
    }
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrDatagridDetail {
  // A query the template reads, so it is held in a signal for a header added later.
  private readonly _header = signal<ClrDatagridDetailHeader | undefined>(undefined);

  private readonly _ariaLabelledBy = signal<string | null | undefined>(undefined);
  private readonly _ariaLabel = signal<string | null | undefined>(undefined);

  constructor(
    public detailService: DetailService,
    public commonStrings: ClrCommonStringsService
  ) {}

  @ContentChild(ClrDatagridDetailHeader)
  get header(): ClrDatagridDetailHeader {
    return this._header() as ClrDatagridDetailHeader;
  }
  set header(header: ClrDatagridDetailHeader) {
    this._header.set(header);
  }

  @Input('clrDetailAriaLabelledBy')
  get ariaLabelledBy(): string | null | undefined {
    return this._ariaLabelledBy();
  }
  set ariaLabelledBy(value: string | null | undefined) {
    this._ariaLabelledBy.set(value);
  }

  @Input('clrDetailAriaLabel')
  get ariaLabel(): string | null | undefined {
    return this._ariaLabel();
  }
  set ariaLabel(value: string | null | undefined) {
    this._ariaLabel.set(value);
  }

  @Input('clrDetailWidth')
  get detailWidth(): number {
    return this.detailService.detailWidth;
  }
  set detailWidth(value: number | null | undefined) {
    if (value === null || value === undefined) {
      this.detailService.detailWidth = DEFAULT_DETAIL_WIDTH;
      return;
    }

    if (value < MIN_DETAIL_WIDTH) {
      this.detailService.detailWidth = MIN_DETAIL_WIDTH;
      return;
    }

    if (value > MAX_DETAIL_WIDTH) {
      this.detailService.detailWidth = MAX_DETAIL_WIDTH;
      return;
    }

    this.detailService.detailWidth = value;
  }

  get isCustomWidth(): boolean {
    return this.detailWidth !== DEFAULT_DETAIL_WIDTH;
  }

  get width(): number | null {
    // Skip the inline style at 100% so the .datagrid-detail-overlay CSS rule takes over
    // without needing !important to override an inline style.
    return this.detailWidth !== MAX_DETAIL_WIDTH ? this.detailWidth : null;
  }

  get labelledBy(): string | null {
    if (this.ariaLabelledBy) {
      return this.header ? `${this.header.titleId} ${this.ariaLabelledBy}` : this.ariaLabelledBy;
    } else if (this.ariaLabel) {
      // If aria-label is set by the end user, do not set aria-labelledby
      return null;
    } else {
      return this.header?.titleId || '';
    }
  }

  get label(): string | null {
    if (!this.ariaLabelledBy) {
      return this.ariaLabel || null;
    } else {
      return null;
    }
  }

  close(): void {
    this.detailService.close();
  }
}
