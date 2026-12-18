/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';

import { LocaleHelperService } from './locale-helper.service';
import { DateRange, DateRangeOption } from '../interfaces/date-range.interface';
import { DayModel } from '../model/day.model';
import { ClrLocaleDateFormat } from '../utils/locale-date-format';

@Injectable()
export class DateIOService {
  minDateChange = new Subject<DayModel>();
  maxDateChange = new Subject<DayModel>();

  /**
   * This is the default range. It approximates the beginning of time to the end of time.
   * The disabled dates are the dates that are not allowed to be selected.
   * The min date is the earliest date that can be selected.
   * The max date is the latest date that can be selected.
   * Unless a minDate or maxDate is set with the native HTML5 api the range is all dates
   */
  private readonly _disabledDates = signal<DateRange>({
    minDate: new DayModel(0, 0, 1),
    maxDate: new DayModel(9999, 11, 31),
  });
  private readonly dateRangeOptions = signal<DateRangeOption[]>([]);
  // Locale-only formatting and parsing; the state above is per date picker.
  private readonly localeDateFormat: ClrLocaleDateFormat;

  constructor(localeHelperService: LocaleHelperService) {
    this.localeDateFormat = new ClrLocaleDateFormat(localeHelperService.locale);
  }

  get disabledDates(): DateRange {
    return this._disabledDates();
  }

  get placeholderText(): string {
    return this.localeDateFormat.placeholder;
  }

  setMinDate(date: string | null | undefined): void {
    // NOTE: I'm expecting consumers to pass one of four things here:
    //       A proper date string(2019-11-11), null, undefined or empty string (''),
    //       an empty value means the binding was removed: reset back to the beginning of time
    const minDate = date ? this.toDayModel(date) : new DayModel(0, 0, 1);
    this._disabledDates.update(dates => ({ ...dates, minDate }));
    this.minDateChange.next(minDate);
  }

  setMaxDate(date: string | null | undefined): void {
    // NOTE: I'm expecting consumers to pass one of four things here:
    //       A proper date string(2019-11-11), null, undefined or empty string (''),
    //       an empty value means the binding was removed: reset forward to the end of time
    const maxDate = date ? this.toDayModel(date) : new DayModel(9999, 11, 31);
    this._disabledDates.update(dates => ({ ...dates, maxDate }));
    this.maxDateChange.next(maxDate);
  }

  setRangeOptions(rangeOptions: DateRangeOption[]) {
    const validatedRangeOption = this.validateDateRangeOptions(rangeOptions);
    this.dateRangeOptions.set(validatedRangeOption || []);
  }

  getRangeOptions() {
    return this.dateRangeOptions();
  }

  toLocaleDisplayFormatString(date: Date | null | undefined): string {
    return this.localeDateFormat.format(date);
  }

  getDateValueFromDateString(date: string): Date | null {
    return this.localeDateFormat.parse(date);
  }

  private toDayModel(date: string): DayModel {
    const [year, month, day] = date.split('-').map(n => parseInt(n, 10));
    return new DayModel(year, month - 1, day);
  }

  private validateDateRangeOptions(rangeOptions: DateRangeOption[]): DateRangeOption[] {
    const validOptions: DateRangeOption[] = [];
    rangeOptions?.forEach((rangeOption: DateRangeOption) => {
      if (
        rangeOption?.value?.length !== 2 ||
        Object.prototype.toString.call(rangeOption?.value[0]) !== '[object Date]' ||
        Object.prototype.toString.call(rangeOption?.value[1]) !== '[object Date]'
      ) {
        return;
      }
      validOptions.push(rangeOption);
    });
    return validOptions;
  }
}
