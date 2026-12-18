/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  AfterContentInit,
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  ContentChildren,
  ElementRef,
  Input,
  QueryList,
  signal,
  ViewChild,
} from '@angular/core';
import {
  ClrPopoverHostDirective,
  ClrPopoverPosition,
  ClrPopoverService,
  ClrPopoverType,
  DROPDOWN_POSITIONS,
} from '@clr/angular/popover/common';
import {
  ClrCommonStringsService,
  ClrDestroyService,
  FOCUS_SERVICE_PROVIDER,
  uniqueIdFactory,
} from '@clr/angular/utils';
import { takeUntil } from 'rxjs/operators';

import { ClrButton } from './button';
import {
  BUTTON_GROUP_FOCUS_HANDLER_PROVIDER,
  ButtonGroupFocusHandler,
} from '../providers/button-group-focus-handler.service';
import { InitialFocus } from '../providers/button-group-focus.enum';

@Component({
  selector: 'clr-button-group',
  templateUrl: 'button-group.html',
  providers: [ClrDestroyService, BUTTON_GROUP_FOCUS_HANDLER_PROVIDER, FOCUS_SERVICE_PROVIDER],
  hostDirectives: [ClrPopoverHostDirective],
  host: { '[class.btn-group]': 'true' },
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrButtonGroup implements AfterContentInit, AfterViewInit {
  @ViewChild('menuToggle') menuToggle!: ElementRef<HTMLElement>;
  @ViewChild('menu') menu!: ElementRef<HTMLElement>;

  @ContentChildren(ClrButton) buttons!: QueryList<ClrButton>;

  popoverId = uniqueIdFactory();
  InitialFocus = InitialFocus;

  protected popoverType = ClrPopoverType.DROPDOWN;
  // The inputs are signals, so that writing them from code also renders under OnPush.
  private readonly _toggleButtonAriaLabel = signal<string | null | undefined>(undefined);
  private readonly toggleButtonAriaLabelSet = signal(false);
  private readonly _menuPosition = signal(ClrPopoverPosition.BOTTOM_LEFT);
  private readonly projectedButtons = signal<ClrButton[]>([]);
  // Both lists follow the projected buttons and their `clrInMenu` input, in the order of the buttons.
  private readonly _inlineButtons = computed(() => this.projectedButtons().filter(button => !button.inMenu));
  private readonly _menuButtons = computed(() => this.projectedButtons().filter(button => button.inMenu));

  constructor(
    private popoverService: ClrPopoverService,
    public commonStrings: ClrCommonStringsService,
    private destroy$: ClrDestroyService,
    private focusHandler: ButtonGroupFocusHandler
  ) {}

  /**
   * Label of the overflow menu toggle. Until it is set, the localized `rowActions` common string.
   * A `null` or `undefined` set by the application removes the label.
   */
  @Input('clrToggleButtonAriaLabel')
  get clrToggleButtonAriaLabel(): string | null | undefined {
    return this.toggleButtonAriaLabelSet() ? this._toggleButtonAriaLabel() : this.commonStrings.keys.rowActions;
  }
  set clrToggleButtonAriaLabel(label: string | null | undefined) {
    this._toggleButtonAriaLabel.set(label);
    this.toggleButtonAriaLabelSet.set(true);
  }

  get inlineButtons(): ClrButton[] {
    return this._inlineButtons();
  }

  get menuButtons(): ClrButton[] {
    return this._menuButtons();
  }

  @Input('clrMenuPosition')
  get menuPosition(): ClrPopoverPosition {
    return this._menuPosition();
  }
  set menuPosition(pos: ClrPopoverPosition | string) {
    const posIndex = DROPDOWN_POSITIONS.indexOf(pos as ClrPopoverPosition);

    this._menuPosition.set(pos && posIndex > -1 ? DROPDOWN_POSITIONS[posIndex] : ClrPopoverPosition.BOTTOM_LEFT);
  }

  get open() {
    return this.popoverService.open;
  }

  /**
   * Initializes the buttons and follows the changes of the projected content.
   */
  ngAfterContentInit() {
    this.initializeButtons();
    this.buttons.changes.pipe(takeUntil(this.destroy$)).subscribe(() => this.initializeButtons());
  }

  ngAfterViewInit() {
    this.handleFocusOnMenuOpen();
  }

  /**
   * Finds the order of a button w.r.t other buttons
   */
  getMoveIndex(buttonToMove: ClrButton): number {
    const tempArr: ClrButton[] = this.buttons.filter(button => button.inMenu === buttonToMove.inMenu);
    return tempArr.indexOf(buttonToMove);
  }

  /**
   * Reads the projected buttons again. The lists of inline and menu buttons follow from them.
   */
  initializeButtons(): void {
    this.projectedButtons.set(this.buttons.toArray());
  }

  openMenu(event: Event, initialFocus: InitialFocus) {
    this.focusHandler.initialFocus = initialFocus;
    if (!this.popoverService.open) {
      this.popoverService.toggleWithEvent(event);
    }
  }

  private handleFocusOnMenuOpen() {
    this.popoverService.popoverVisible.pipe(takeUntil(this.destroy$)).subscribe(visible => {
      // `menu` sits on the element carrying *clrPopoverContent, so the query only
      // resolves once that embedded view has been created and change detection has
      // refreshed it. popoverVisible fires from a setTimeout inside showOverlay(), which
      // is normally late enough - but not guaranteed to be, so dereferencing either
      // ElementRef unguarded can throw and abort this handler.
      if (!visible || !this.menu || !this.menuToggle) {
        return;
      }

      this.focusHandler.initialize({
        menu: this.menu.nativeElement,
        menuToggle: this.menuToggle.nativeElement,
      });
    });
  }
}
