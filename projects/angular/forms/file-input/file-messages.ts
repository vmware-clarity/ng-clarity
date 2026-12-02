/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, inject, InjectionToken } from '@angular/core';
import { ClarityIcons, ClrIcon, errorStandardIcon, successStandardIcon } from '@clr/angular/icon';

import { ClrFileMessagesTemplateContext } from './file-messages-template';

export const CLR_FILE_MESSAGES_TEMPLATE_CONTEXT = new InjectionToken<ClrFileMessagesTemplateContext>(
  'ClrFileMessagesTemplateContext'
);

@Component({
  selector: 'clr-file-info',
  template: `
    <span class="clr-subtext">
      <ng-content></ng-content>
    </span>
  `,
  host: {
    '[class.clr-subtext-wrapper]': 'true',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [],
})
export class ClrFileInfo {}

@Component({
  selector: 'clr-file-success',
  // We check for success here so that consumers don't have to.
  template: `
    @if (context.success) {
      <cds-icon class="clr-validate-icon" shape="success-standard" status="success" aria-hidden="true"></cds-icon>
      <span class="clr-subtext">
        <ng-content></ng-content>
      </span>
    }
  `,
  host: {
    '[style.display]': 'context.success ? "flex" : "none"',
    '[class.clr-subtext-wrapper]': 'true',
    '[class.success]': 'true',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrIcon],
})
export class ClrFileSuccess {
  protected readonly context: ClrFileMessagesTemplateContext = inject(CLR_FILE_MESSAGES_TEMPLATE_CONTEXT);

  constructor() {
    ClarityIcons.addIcons(successStandardIcon);
  }
}

@Component({
  selector: 'clr-file-error',
  // The host should have an `*ngIf` or `@if` that checks for the relevant error.
  template: `
    <cds-icon class="clr-validate-icon" shape="error-standard" status="danger" aria-hidden="true"></cds-icon>
    <span class="clr-subtext">
      <ng-content></ng-content>
    </span>
  `,
  host: {
    '[class.clr-subtext-wrapper]': 'true',
    '[class.error]': 'true',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrIcon],
})
export class ClrFileError {
  constructor() {
    ClarityIcons.addIcons(errorStandardIcon);
  }
}
