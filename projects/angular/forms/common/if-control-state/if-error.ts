/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Directive, EmbeddedViewRef, Input, Optional, TemplateRef, ViewContainerRef } from '@angular/core';
import { NgControl } from '@angular/forms';

import { AbstractIfState } from './abstract-if-state';
import { CONTROL_STATE } from './control-state.enum';
import { NgControlService } from '../providers/ng-control.service';

@Directive({
  selector: '[clrIfError]',
  standalone: false,
})
export class ClrIfError extends AbstractIfState {
  private _error = '';
  private embeddedViewRef: EmbeddedViewRef<any> | undefined;

  constructor(
    @Optional() ngControlService: NgControlService,
    private template: TemplateRef<any>,
    private container: ViewContainerRef
  ) {
    super(ngControlService);

    if (!ngControlService) {
      throw new Error('clrIfError can only be used within a form control container element like clr-input-container');
    }
  }

  @Input('clrIfError')
  get error(): string {
    return this._error;
  }
  set error(value: string | null | undefined) {
    this._error = value ?? '';

    this.handleState(this.state);
  }

  /**
   * @param state CONTROL_STATE
   */
  protected override handleState(state: CONTROL_STATE | undefined) {
    if (!this.controls?.length) {
      return;
    }

    if (this.error) {
      const invalidControl = this.controls?.filter(control => control.hasError(this.error))[0];
      this.displayError(!!invalidControl, invalidControl);
    } else {
      this.displayError(CONTROL_STATE.INVALID === state, this.controls[0]);
    }
  }

  private displayError(invalid: boolean, control: NgControl) {
    /* if no container do nothing */
    if (!this.container) {
      return;
    }
    if (invalid) {
      if (this.displayedContent === false) {
        this.embeddedViewRef = this.container.createEmbeddedView(this.template, {
          error: control.getError(this.error),
        });
        this.displayedContent = true;
      } else if (this.embeddedViewRef && this.embeddedViewRef.context) {
        // if view is already rendered, update the error object to keep it in sync
        this.embeddedViewRef.context.error = control.getError(this.error);
        // The context is not a signal, so an OnPush host would not render the new error on its own.
        this.embeddedViewRef.markForCheck();
      }
    } else {
      this.container.clear();
      this.displayedContent = false;
    }
  }
}
