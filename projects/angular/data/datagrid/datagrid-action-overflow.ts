/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Inject,
  Input,
  OnDestroy,
  Output,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import {
  ClrPopoverHostDirective,
  ClrPopoverPosition,
  ClrPopoverService,
  ClrPopoverType,
  mapPopoverKeyToPosition,
} from '@clr/angular/popover/common';
import { ClrCommonStringsService, ClrKeyFocus, uniqueIdFactory } from '@clr/angular/utils';
import { Subscription } from 'rxjs';

import { RowActionService } from './providers/row-action-service';

let clrDgActionId = 0;

@Component({
  selector: 'clr-dg-action-overflow',
  hostDirectives: [ClrPopoverHostDirective],
  template: `
    <button
      tabindex="-1"
      class="datagrid-action-toggle"
      type="button"
      role="button"
      aria-haspopup="true"
      #anchor
      [attr.aria-controls]="popoverId"
      [attr.aria-expanded]="open"
      [attr.aria-label]="buttonLabel || commonStrings.keys.rowActions"
      clrPopoverOrigin
      clrPopoverOpenCloseButton
      (click)="$event.stopPropagation()"
    >
      <cds-icon shape="ellipsis-vertical" [attr.title]="buttonLabel || commonStrings.keys.rowActions"></cds-icon>
    </button>

    <div
      class="datagrid-action-overflow"
      [id]="popoverId"
      [attr.aria-hidden]="!open"
      [attr.id]="popoverId"
      clrKeyFocus
      cdkTrapFocus
      (click)="closeOverflowContent($event)"
      *clrPopoverContent="
        open;
        at: smartPosition;
        availablePositions: positions;
        outsideClickToClose: true;
        scrollToClose: true
      "
    >
      <ng-content></ng-content>
    </div>
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrDatagridActionOverflow implements OnDestroy {
  @Output('clrDgActionOverflowOpenChange') openChange = new EventEmitter<boolean>(false);

  popoverId = uniqueIdFactory();

  smartPosition = ClrPopoverPosition.RIGHT_MIDDLE;
  protected positions = [
    mapPopoverKeyToPosition(ClrPopoverPosition.RIGHT_BOTTOM, ClrPopoverType.DROPDOWN),
    mapPopoverKeyToPosition(ClrPopoverPosition.RIGHT_TOP, ClrPopoverType.DROPDOWN),
  ];

  private readonly keyFocus = viewChild(ClrKeyFocus);

  private readonly _open = signal(false);
  private subscriptions: Subscription[] = [];

  private readonly _buttonLabel = signal<string | undefined>(undefined);

  constructor(
    private rowActionService: RowActionService,
    public commonStrings: ClrCommonStringsService,
    @Inject(PLATFORM_ID) private platformId: any,
    private popoverService: ClrPopoverService
  ) {
    rowActionService.register();
    this.subscriptions.push(
      popoverService.openChange.subscribe(openState => {
        this.open = openState;
      }),
      popoverService.popoverVisible.subscribe(visible => {
        if (visible) {
          this.initializeFocus();
        }
      })
    );
    this.popoverId = 'clr-action-menu' + clrDgActionId++;
  }

  @Input('clrDgActionOverflowButtonLabel')
  get buttonLabel(): string | undefined {
    return this._buttonLabel();
  }
  set buttonLabel(value: string | undefined) {
    this._buttonLabel.set(value);
  }

  @Input('clrDgActionOverflowOpen')
  get open() {
    return this._open();
  }
  set open(open: boolean) {
    const openState = !!open;
    if (!!openState !== this.open) {
      // only react to real changes so we do not re-emit openChange in the same change detection cycle
      this.popoverService.open = openState;
      this.openChange.emit(openState);
      this._open.set(openState);
    }
  }

  ngOnDestroy() {
    this.rowActionService.unregister();
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  closeOverflowContent(event: Event): void {
    this.popoverService.toggleWithEvent(event);
  }

  private initializeFocus(): void {
    if (isPlatformBrowser(this.platformId)) {
      const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('button.action-item'));

      if (buttons.length) {
        const keyFocus = this.keyFocus();
        if (!keyFocus) {
          return;
        }
        keyFocus.current = 0;
        keyFocus.focusableItems = buttons;

        keyFocus.focusCurrent();
      }
    }
  }
}
