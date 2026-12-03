/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, Directive, Input, OnInit } from '@angular/core';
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
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ClrStackViewLabel implements OnInit {
  private _generatedId: string | null = null;

  private _id: string | null = null;

  @Input()
  get id(): string | null {
    return this._id;
  }
  set id(val: string | null | undefined) {
    if (typeof val === 'string' && val !== '') {
      this._id = val;
    } else {
      this._id = this._generatedId + '';
    }
  }

  ngOnInit() {
    this._generatedId = 'clr-stack-label-' + uniqueIdFactory();

    if (!this.id) {
      this._id = this._generatedId + '';
    }
  }
}
