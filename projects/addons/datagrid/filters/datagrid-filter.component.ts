/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  signal,
  ViewChild,
} from '@angular/core';
import { ClrDatagridFilterInterface, ClrDatagridStringFilterInterface } from '@clr/angular/data/datagrid';
import { ClrPopoverService } from '@clr/angular/popover/common';
import { Subject } from 'rxjs';

import { DatagridStrings } from '../i18n/datagrid-strings.service';

@Component({
  selector: 'appfx-datagrid-filter',
  standalone: false,
  template: `
    <clr-input-container>
      <input
        #input
        clrInput
        type="text"
        name="search"
        autocomplete="off"
        [value]="value"
        (keyup)="onKey($event)"
        [placeholder]="dgStrings.filterPlaceholder"
        [attr.aria-label]="dgStrings.filterPlaceholder"
      />
    </clr-input-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatagridFilterComponent implements ClrDatagridFilterInterface<any>, OnInit {
  @Input() filterValue: any;
  @Input() stringFilterType?: ClrDatagridStringFilterInterface<any>;
  @Input() fieldName?: string;
  @Output() filterValueChange: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('input') input!: ElementRef;

  changes = new Subject<any>();

  // A signal, so that a value set from code (for example a reset through `@ViewChild`) shows in the OnPush input.
  readonly #value = signal('');

  constructor(
    public dgStrings: DatagridStrings,
    popoverService: ClrPopoverService
  ) {
    // Focus the search input once the filter's popover has opened and rendered.
    afterRenderEffect(() => {
      if (popoverService.open) {
        this.input?.nativeElement.focus();
      }
    });
  }

  get value(): string {
    return this.#value();
  }
  set value(value: string) {
    this.#value.set(value);
  }

  ngOnInit() {
    this.value = this.filterValue || '';
  }

  onKey(event: any) {
    this.value = event.target.value;

    this.changes.next(true);

    if (this.filterValue !== this.value) {
      this.filterValueChange.emit(this.value);
    }
  }

  isActive(): boolean {
    return !!this.value;
  }

  accepts(item: any): boolean {
    const lowerCaseTrimmedValue = this.value.toLowerCase().trim();
    let currentItemFieldValue: string;

    if (this.stringFilterType) {
      return this.stringFilterType.accepts(item, lowerCaseTrimmedValue);
    } else if (this.fieldName) {
      currentItemFieldValue = '' + item[this.fieldName];
      return currentItemFieldValue.toLowerCase().indexOf(lowerCaseTrimmedValue) >= 0;
    }

    return false;
  }
}
