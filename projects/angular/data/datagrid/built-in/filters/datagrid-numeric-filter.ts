/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  Output,
  signal,
  ViewChild,
} from '@angular/core';
import { ClrPopoverService } from '@clr/angular/popover/common';
import { ClrCommonStringsService, DomAdapter } from '@clr/angular/utils';
import { Subscription } from 'rxjs';

import { DatagridNumericFilterImpl } from './datagrid-numeric-filter-impl';
import { ClrDatagridFilter } from '../../datagrid-filter';
import { ClrDatagridNumericFilterInterface } from '../../interfaces/numeric-filter.interface';
import { CustomFilter } from '../../providers/custom-filter';
import { FiltersProvider, RegisteredFilter } from '../../providers/filters';
import { DatagridFilterRegistrar } from '../../utils/datagrid-filter-registrar';

@Component({
  selector: 'clr-dg-numeric-filter',
  providers: [{ provide: CustomFilter, useExisting: DatagridNumericFilter }],
  template: `
    <clr-dg-filter [clrDgFilter]="registered" [(clrDgFilterOpen)]="open">
      <div class="datagrid-numeric-filter-form">
        <clr-number-input-container>
          <label class="clr-control-label">{{ fromLabelValue }}</label>
          <input
            clrNumberInput
            class="datagrid-numeric-filter-input"
            #input_low
            type="number"
            autocomplete="off"
            name="low"
            [(ngModel)]="low"
            [placeholder]="minPlaceholderValue"
            [attr.aria-label]="minPlaceholderValue"
          />
        </clr-number-input-container>
        <clr-number-input-container>
          <label class="clr-control-label">{{ toLabelValue }}</label>
          <input
            clrNumberInput
            class="datagrid-numeric-filter-input"
            #input_high
            type="number"
            autocomplete="off"
            name="high"
            [(ngModel)]="high"
            [placeholder]="maxPlaceholderValue"
            [attr.aria-label]="maxPlaceholderValue"
          />
        </clr-number-input-container>
      </div>
    </clr-dg-filter>
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatagridNumericFilter<T = any>
  extends DatagridFilterRegistrar<T, DatagridNumericFilterImpl<T>>
  implements CustomFilter, AfterViewInit
{
  @Output('clrFilterValueChange') filterValueChange = new EventEmitter();

  /**
   * Indicates if the filter dropdown is open
   */
  open = false;

  /**
   * We need the actual input element to automatically focus on it
   */
  @ViewChild('input_low') input!: ElementRef<HTMLInputElement>;

  /**
   * We grab the ClrDatagridFilter we wrap to register this StringFilter to it.
   */
  @ViewChild(ClrDatagridFilter) filterContainer!: ClrDatagridFilter<T>;

  private initFilterValues?: [number | null, number | null];
  private subscriptions: Subscription[] = [];

  private readonly _minPlaceholder = signal<string | null | undefined>(undefined);
  private readonly _maxPlaceholder = signal<string | null | undefined>(undefined);
  private readonly _fromLabel = signal<string | null | undefined>(undefined);
  private readonly _toLabel = signal<string | null | undefined>(undefined);

  constructor(
    filters: FiltersProvider<T>,
    private domAdapter: DomAdapter,
    public commonStrings: ClrCommonStringsService,
    private popoverService: ClrPopoverService,
    private ngZone: NgZone
  ) {
    super(filters);
  }

  @Input('clrFilterMinPlaceholder')
  get minPlaceholder(): string | null | undefined {
    return this._minPlaceholder();
  }
  set minPlaceholder(value: string | null | undefined) {
    this._minPlaceholder.set(value);
  }

  @Input('clrFilterMaxPlaceholder')
  get maxPlaceholder(): string | null | undefined {
    return this._maxPlaceholder();
  }
  set maxPlaceholder(value: string | null | undefined) {
    this._maxPlaceholder.set(value);
  }

  @Input('clrFilterFromLabel')
  get fromLabel(): string | null | undefined {
    return this._fromLabel();
  }
  set fromLabel(value: string | null | undefined) {
    this._fromLabel.set(value);
  }

  @Input('clrFilterToLabel')
  get toLabel(): string | null | undefined {
    return this._toLabel();
  }
  set toLabel(value: string | null | undefined) {
    this._toLabel.set(value);
  }

  /**
   * Common setter for the input values
   */
  @Input('clrFilterValue')
  get value() {
    return [this.filter.low, this.filter.high];
  }
  set value(values: [number | null, number | null]) {
    if (this.filter && Array.isArray(values)) {
      if (values && (values[0] !== this.filter.low || values[1] !== this.filter.high)) {
        if (typeof values[0] === 'number') {
          this.filter.low = values[0];
        } else {
          this.filter.low = null;
        }
        if (typeof values[1] === 'number') {
          this.filter.high = values[1];
        } else {
          this.filter.high = null;
        }
        this.filterValueChange.emit(values);
      }
    } else {
      this.initFilterValues = values;
    }
  }

  /**
   * Customizable filter logic based on high and low values
   */
  @Input('clrDgNumericFilter')
  set customNumericFilter(
    value: ClrDatagridNumericFilterInterface<T> | RegisteredFilter<T, DatagridNumericFilterImpl<T>>
  ) {
    if (value instanceof RegisteredFilter) {
      this.setFilter(value);
    } else {
      this.setFilter(new DatagridNumericFilterImpl(value));
    }
    if (this.initFilterValues) {
      this.value = this.initFilterValues;
      // This initFilterValues should be used only once after the filter registration
      // So deleting this property value to prevent it from being used again
      // if this customStringFilter property is set again
      delete this.initFilterValues;
    }
  }

  get maxPlaceholderValue() {
    return this.maxPlaceholder || this.commonStrings.keys.maxValue;
  }

  get minPlaceholderValue() {
    return this.minPlaceholder || this.commonStrings.keys.minValue;
  }

  get fromLabelValue() {
    return this.fromLabel || this.commonStrings.keys.fromLabel;
  }

  get toLabelValue() {
    return this.toLabel || this.commonStrings.keys.toLabel;
  }

  get low() {
    if (typeof this.filter.low === 'number' && isFinite(this.filter.low)) {
      return this.filter.low;
    } else {
      // There's not a low limit
      return null;
    }
  }
  set low(low: number | string | null) {
    if (typeof low === 'number' && low !== this.filter.low) {
      this.filter.low = low;
      this.filterValueChange.emit([this.filter.low, this.filter.high]);
    } else if (typeof low !== 'number') {
      this.filter.low = null;
      this.filterValueChange.emit([this.filter.low, this.filter.high]);
    }
  }

  get high() {
    if (typeof this.filter.high === 'number' && isFinite(this.filter.high)) {
      return this.filter.high;
    } else {
      // There's not a high limit
      return null;
    }
  }
  set high(high: number | string | null) {
    if (typeof high === 'number' && high !== this.filter.high) {
      this.filter.high = high;
      this.filterValueChange.emit([this.filter.low, this.filter.high]);
    } else if (typeof high !== 'number') {
      this.filter.high = null;
      this.filterValueChange.emit([this.filter.low, this.filter.high]);
    }
  }

  ngAfterViewInit() {
    this.subscriptions.push(
      this.popoverService.openChange.subscribe(openChange => {
        this.open = openChange;
        // Note: this is being run outside of the Angular zone because `element.focus()` doesn't require
        // running change detection.
        this.ngZone.runOutsideAngular(() => {
          // The animation frame in used because when this executes, the input isn't displayed.
          // Note: `element.focus()` causes re-layout and this may lead to frame drop on slower devices.
          // `setTimeout` is a macrotask and macrotasks are executed within the current rendering frame.
          // Animation tasks are executed within the next rendering frame.
          requestAnimationFrame(() => {
            this.domAdapter.focus(this.input.nativeElement);
          });
        });
      })
    );
  }

  override ngOnDestroy() {
    super.ngOnDestroy();
    this.subscriptions.forEach(sub => {
      sub.unsubscribe();
    });
  }
}
