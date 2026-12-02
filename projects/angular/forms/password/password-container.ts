/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, InjectionToken, Input, Optional } from '@angular/core';
import {
  ClrAbstractContainer,
  ClrControlLabel,
  ControlClassService,
  ControlIdService,
  FormsFocusService,
  LayoutService,
  NgControlService,
} from '@clr/angular/forms/common';
import { ClarityIcons, ClrIcon, eyeHideIcon, eyeIcon } from '@clr/angular/icon';
import { ClrCommonStringsService } from '@clr/angular/utils';
import { BehaviorSubject } from 'rxjs';

export const TOGGLE_SERVICE = new InjectionToken<BehaviorSubject<boolean>>('TOGGLE_SERVICE');
export function ToggleServiceFactory() {
  return new BehaviorSubject<boolean>(false);
}
export const TOGGLE_SERVICE_PROVIDER = { provide: TOGGLE_SERVICE, useFactory: ToggleServiceFactory };

@Component({
  selector: 'clr-password-container',
  template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [ngClass]="controlClass()">
      <div class="clr-input-wrapper">
        <div class="clr-input-group" [class.clr-focus]="focus">
          <ng-content select="[clrPassword]"></ng-content>
          @if (clrToggle) {
            <button
              (click)="toggle()"
              [disabled]="control?.disabled ?? null"
              class="clr-input-group-icon-action"
              type="button"
            >
              <cds-icon class="clr-password-eye-icon" [shape]="show ? 'eye-hide' : 'eye'"></cds-icon>
              <span class="clr-sr-only">
                {{ show ? hidePasswordText(label?.labelText ?? null) : showPasswordText(label?.labelText ?? null) }}
              </span>
            </button>
          }
        </div>
      </div>
      @if (showHelper) {
        <ng-content select="clr-control-helper"></ng-content>
      }
      @if (showInvalid) {
        <ng-content select="clr-control-error"></ng-content>
      }
      @if (showValid) {
        <ng-content select="clr-control-success"></ng-content>
      }
    </div>
  `,
  host: {
    '[class.clr-form-control]': 'true',
    '[class.clr-form-control-disabled]': 'control?.disabled',
    '[class.clr-row]': 'addGrid()',
  },
  providers: [NgControlService, ControlIdService, ControlClassService, FormsFocusService, TOGGLE_SERVICE_PROVIDER],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrControlLabel, NgClass, ClrIcon],
})
export class ClrPasswordContainer extends ClrAbstractContainer {
  show = false;
  focus = false;

  private _toggle = true;

  constructor(
    @Optional() layoutService: LayoutService,
    controlClassService: ControlClassService,
    ngControlService: NgControlService,
    public focusService: FormsFocusService,
    @Inject(TOGGLE_SERVICE) private toggleService: BehaviorSubject<boolean>,
    public commonStrings: ClrCommonStringsService
  ) {
    super(layoutService, controlClassService, ngControlService);
    ClarityIcons.addIcons(eyeHideIcon, eyeIcon);

    /* The unsubscribe is handle inside the ClrAbstractContainer */
    this.subscriptions.push(
      focusService.focusChange.subscribe(state => {
        this.focus = state;
      })
    );
  }

  @Input('clrToggle')
  get clrToggle() {
    return this._toggle;
  }
  set clrToggle(state: boolean) {
    this._toggle = state;
    if (!state) {
      this.show = false;
    }
  }

  toggle() {
    this.show = !this.show;
    this.toggleService.next(this.show);
  }

  showPasswordText(label: string) {
    return this.commonStrings.parse(this.commonStrings.keys.passwordShow, { LABEL: label });
  }

  hidePasswordText(label: string) {
    return this.commonStrings.parse(this.commonStrings.keys.passwordHide, { LABEL: label });
  }
}
