/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnDestroy, Output, signal } from '@angular/core';
import { ClrCommonStringsService, uniqueIdFactory } from '@clr/angular/utils';
import { Subscription } from 'rxjs';

import { VerticalNavGroupRegistrationService } from './providers/vertical-nav-group-registration.service';
import { VerticalNavIconService } from './providers/vertical-nav-icon.service';
import { VerticalNavService } from './providers/vertical-nav.service';

@Component({
  selector: 'clr-vertical-nav',
  templateUrl: './vertical-nav.html',
  providers: [VerticalNavService, VerticalNavIconService, VerticalNavGroupRegistrationService],
  host: {
    class: 'clr-vertical-nav',
    '[class.is-collapsed]': 'collapsed',
    '[class.has-nav-groups]': 'hasNavGroups',
    '[class.has-icons]': 'hasIcons',
  },
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrVerticalNav implements OnDestroy {
  contentId = uniqueIdFactory();

  @Output('clrVerticalNavCollapsedChange') private _collapsedChanged = new EventEmitter<boolean>(true);

  private _sub: Subscription;
  // A signal, so that the OnPush template renders the label whether the binding or code sets it.
  private readonly _toggleLabel = signal<string | null | undefined>(undefined);

  constructor(
    private _navService: VerticalNavService,
    private _navIconService: VerticalNavIconService,
    private _navGroupRegistrationService: VerticalNavGroupRegistrationService,
    public commonStrings: ClrCommonStringsService
  ) {
    this._sub = _navService.collapsedChanged.subscribe(value => {
      this._collapsedChanged.emit(value);
    });
  }

  @Input('clrVerticalNavToggleLabel')
  get toggleLabel(): string | null | undefined {
    return this._toggleLabel();
  }
  set toggleLabel(value: string | null | undefined) {
    this._toggleLabel.set(value);
  }

  @Input('clrVerticalNavCollapsible')
  get collapsible(): boolean | string {
    return this._navService.collapsible;
  }
  set collapsible(value: boolean | string) {
    this._navService.collapsible = value as boolean;
  }

  @Input('clrVerticalNavCollapsed')
  get collapsed(): boolean | string {
    return this._navService.collapsed;
  }
  set collapsed(value: boolean | string) {
    this._navService.collapsed = value as boolean;
  }

  get hasNavGroups(): boolean {
    return this._navGroupRegistrationService.navGroupCount > 0;
  }

  get hasIcons(): boolean {
    return this._navIconService.hasIcons;
  }

  get ariaExpanded(): string | null {
    if (!this.collapsible) {
      return null;
    }
    return !this.collapsed ? 'true' : 'false';
  }

  ngOnDestroy() {
    this._sub.unsubscribe();
  }

  toggleByButton() {
    this.collapsed = !this.collapsed;
  }
}
