/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { WorkflowStrings } from '@clr/addons/workflow/strings';

import { ActivationError } from './interfaces';

@Component({
  selector: 'appfx-error',
  standalone: false,
  templateUrl: 'error.component.html',
  styleUrls: ['error.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorComponent {
  @Output() onRetry: EventEmitter<any> = new EventEmitter();

  // Inputs are signals, so that a value written from code renders under OnPush.
  readonly #error = signal<ActivationError | undefined>(undefined);

  constructor(public workflowStrings: WorkflowStrings) {}

  @Input()
  get error(): ActivationError | undefined {
    return this.#error();
  }

  set error(error: ActivationError | undefined) {
    this.#error.set(error);
  }

  retry() {
    this.onRetry.emit();
  }
}
