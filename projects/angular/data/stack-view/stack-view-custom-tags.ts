/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, Directive, Input, signal } from '@angular/core';
import { uniqueIdFactory } from '@clr/angular/utils';

@Directive({
  selector: 'clr-stack-content',
  standalone: false,
})
export class ClrStackViewCustomTags {
  // No behavior
  // The only purpose is to "declare" the tag in Angular
}

@Component({
  selector: 'clr-stack-label',
  template: '<ng-content></ng-content>',
  host: {
    '[attr.id]': 'id',
  },
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrStackViewLabel {
  private readonly generatedId = 'clr-stack-label-' + uniqueIdFactory();
  private readonly inputId = signal<string | null | undefined>(null);

  /**
   * The id of the label. A generated id is used when it is not set or empty.
   */
  @Input()
  get id(): string {
    return this.inputId() || this.generatedId;
  }
  set id(value: string | null | undefined) {
    this.inputId.set(value);
  }
}
