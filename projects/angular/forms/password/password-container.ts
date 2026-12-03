/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  AfterContentChecked,
  ChangeDetectionStrategy,
  Component,
  Inject,
  InjectionToken,
  Input,
  Optional,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ClrAbstractContainer,
  ControlClassService,
  ControlIdService,
  FormsFocusService,
  LayoutService,
  NgControlService,
} from '@clr/angular/forms/common';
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
              [disabled]="controlState().disabled"
              class="clr-input-group-icon-action"
              type="button"
            >
              <cds-icon class="clr-password-eye-icon" [shape]="show ? 'eye-hide' : 'eye'"></cds-icon>
              <span class="clr-sr-only">
                {{ show ? hidePasswordText(labelText()) : showPasswordText(labelText()) }}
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
    '[class.clr-form-control-disabled]': 'controlState().disabled',
    '[class.clr-row]': 'addGrid()',
  },
  providers: [NgControlService, ControlIdService, ControlClassService, FormsFocusService, TOGGLE_SERVICE_PROVIDER],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrPasswordContainer extends ClrAbstractContainer implements AfterContentChecked {
  show = false;

  protected readonly labelText = signal<string | null>(null);

  private readonly _focus = signal(false);
  private readonly _toggle = signal(true);

  constructor(
    @Optional() layoutService: LayoutService,
    controlClassService: ControlClassService,
    ngControlService: NgControlService,
    public focusService: FormsFocusService,
    @Inject(TOGGLE_SERVICE) private toggleService: BehaviorSubject<boolean>,
    public commonStrings: ClrCommonStringsService
  ) {
    super(layoutService, controlClassService, ngControlService);

    focusService.focusChange.pipe(takeUntilDestroyed()).subscribe(state => this._focus.set(state));
  }

  get focus() {
    return this._focus();
  }
  set focus(state: boolean) {
    this._focus.set(state);
  }

  @Input('clrToggle')
  get clrToggle() {
    return this._toggle();
  }
  set clrToggle(state: boolean) {
    this._toggle.set(state);
    if (!state) {
      this.show = false;
    }
  }

  // Runs in the consumer's check after its text bindings, so a changed label text reaches this OnPush view.
  ngAfterContentChecked() {
    this.labelText.set(this.label?.labelText ?? null);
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
