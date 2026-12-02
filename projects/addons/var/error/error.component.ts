/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { WorkflowStrings } from '@clr/addons/workflow/strings';
import { ClrStackBlock, ClrStackView, ClrStackViewCustomTags, ClrStackViewLabel } from '@clr/angular/data/stack-view';
import { ClarityIcons, ClrIcon, exclamationCircleIcon, refreshIcon } from '@clr/angular/icon';

import { ActivationError } from './interfaces';

@Component({
  selector: 'appfx-error',
  templateUrl: 'error.component.html',
  styleUrls: ['error.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrIcon, ClrStackView, ClrStackBlock, ClrStackViewLabel, ClrStackViewCustomTags, NgIf],
})
export class ErrorComponent {
  @Input() error?: ActivationError;

  @Output() onRetry: EventEmitter<any> = new EventEmitter();

  constructor(public workflowStrings: WorkflowStrings) {
    ClarityIcons.addIcons(exclamationCircleIcon, refreshIcon);
  }

  retry() {
    this.onRetry.emit();
  }
}
