/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  linkedSignal,
  OnDestroy,
  untracked,
} from '@angular/core';
import { ClrPopoverService } from '@clr/angular/popover/common';
import { Keys } from '@clr/angular/utils';
import { Subscription } from 'rxjs';

import { DateRangeInput } from './interfaces/date-range.interface';
import { ClrDayOfWeek } from './interfaces/day-of-week.interface';
import { CalendarViewModel } from './model/calendar-view.model';
import { CalendarModel } from './model/calendar.model';
import { DayModel } from './model/day.model';
import { DateFormControlService } from './providers/date-form-control.service';
import { DateIOService } from './providers/date-io.service';
import { DateNavigationService } from './providers/date-navigation.service';
import { DatepickerFocusService } from './providers/datepicker-focus.service';
import { LocaleHelperService } from './providers/locale-helper.service';
import { NO_OF_DAYS_IN_A_WEEK } from './utils/constants';

@Component({
  selector: 'clr-calendar',
  templateUrl: './calendar.html',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrCalendar implements OnDestroy {
  private _subs: Subscription[] = [];

  /**
   * Builds a new calendar view each time the displayed month, the first day of the week or the disabled dates change.
   * Focus is read once here and kept up to date on the view by the subscription below.
   */
  private readonly _calendarViewModel = linkedSignal(() => {
    const calendar = this._dateNavigationService.displayedCalendar;
    const firstDayOfWeek = this._localeHelperService.firstDayOfWeek;
    const disabledDates = this._dateIOService.disabledDates;
    return untracked(
      () =>
        new CalendarViewModel(
          calendar,
          this.selectedDay,
          this.selectedEndDay,
          this.focusedDay,
          this.today,
          firstDayOfWeek,
          disabledDates
        )
    );
  });

  constructor(
    private _localeHelperService: LocaleHelperService,
    private _dateNavigationService: DateNavigationService,
    private _datepickerFocusService: DatepickerFocusService,
    private _dateIOService: DateIOService,
    private _elRef: ElementRef<HTMLElement>,
    private _dateFormControlService: DateFormControlService,
    private _popoverService: ClrPopoverService
  ) {
    this.initializeSubscriptions();
  }

  /**
   * Calendar View Model to generate the Calendar.
   */
  get calendarViewModel(): CalendarViewModel {
    return this._calendarViewModel();
  }
  set calendarViewModel(value: CalendarViewModel) {
    this._calendarViewModel.set(value);
  }

  /**
   * Gets the locale days according to the TranslationWidth.Narrow format.
   */
  get localeDays(): ReadonlyArray<ClrDayOfWeek> {
    return this._localeHelperService.localeDays;
  }

  get calendar(): CalendarModel {
    return this._dateNavigationService.displayedCalendar;
  }

  get selectedDay(): DayModel | null | undefined {
    return this._dateNavigationService.selectedDay;
  }

  get selectedEndDay(): DayModel | null | undefined {
    return this._dateNavigationService.selectedEndDay;
  }

  get focusedDay(): DayModel | null | undefined {
    return this._dateNavigationService.focusedDay;
  }

  get today(): DayModel {
    return this._dateNavigationService.today;
  }

  /**
   * Focuses on the focusable day when the Calendar View is initialized.
   */
  ngAfterViewInit() {
    this._datepickerFocusService.focusCell(this._elRef);
  }

  /**
   * Unsubscribe from subscriptions.
   */
  ngOnDestroy(): void {
    this._subs.forEach((sub: Subscription) => sub.unsubscribe());
  }

  /**
   * Delegates Keyboard arrow navigation to the DateNavigationService.
   */
  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event && this.focusedDay) {
      switch (event.key) {
        case Keys.ArrowUp:
          event.preventDefault();
          this._dateNavigationService.incrementFocusDay(-1 * NO_OF_DAYS_IN_A_WEEK);
          break;
        case Keys.ArrowDown:
          event.preventDefault();
          this._dateNavigationService.incrementFocusDay(NO_OF_DAYS_IN_A_WEEK);
          break;
        case Keys.ArrowLeft:
          event.preventDefault();
          this._dateNavigationService.incrementFocusDay(-1);
          break;
        case Keys.ArrowRight:
          event.preventDefault();
          this._dateNavigationService.incrementFocusDay(1);
          break;
        default:
          break; // No default case. ESLint x-(
      }
    }
  }

  setSelectedDay(day: DayModel) {
    const hasActionButtons = this._dateNavigationService.hasActionButtons;
    this._dateNavigationService.notifySelectedDayChanged(this.selectionWith(day), { emitEvent: !hasActionButtons });
    if (!hasActionButtons) {
      this._dateFormControlService.markAsDirty();
      this.validateAndCloseDatePicker();
    }
  }

  /**
   * Initialize subscriptions to:
   * 1. update the focusable day in the calendar view model.
   * 2. focus on the focusable day in the calendar.
   */
  private initializeSubscriptions(): void {
    this._subs.push(
      this._dateNavigationService.focusedDayChange.subscribe((focusedDay: DayModel) => {
        this.calendarViewModel.updateFocusableDay(focusedDay);
      })
    );

    this._subs.push(
      this._dateNavigationService.focusOnCalendarChange.subscribe(() => {
        this._datepickerFocusService.focusCell(this._elRef);
      })
    );
  }

  private validateAndCloseDatePicker() {
    if (
      (this._dateNavigationService.isRangePicker &&
        this._dateNavigationService.selectedDay &&
        this._dateNavigationService.selectedEndDay) ||
      (!this._dateNavigationService.isRangePicker && this._dateNavigationService.selectedDay)
    ) {
      this._popoverService.open = false;
    }
  }

  /**
   * Returns the selection after the day is picked. In a range picker, the day ends the open range,
   * or starts a new range when there is no open range or the day is before its start.
   */
  private selectionWith(day: DayModel): DayModel | DateRangeInput {
    if (!this._dateNavigationService.isRangePicker) {
      return day;
    }
    const startDate = this.selectedDay;
    const endDate = this.selectedEndDay;
    if (startDate && !endDate && !day.isBefore(startDate)) {
      return { startDate, endDate: day };
    }
    // A null end day is left as it is: notifySelectedDayChanged skips it.
    return { startDate: day, endDate: endDate ? undefined : endDate };
  }
}
