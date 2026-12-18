/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { AfterViewInit, ElementRef, EventEmitter, Injector, OnDestroy, OnInit, Renderer2, Type, ViewContainerRef, WritableSignal } from "@angular/core";
import { AbstractControl, NgControl, ValidationErrors, Validator } from "@angular/forms";
import * as i17 from "@clr/angular/forms/common";
import { ClrAbstractContainer, ControlClassService, FormsFocusService, LayoutService, NgControlService, WrappedFormControl } from "@clr/angular/forms/common";
import { Observable, Subject } from "rxjs";
import * as i1 from "@clr/angular/popover/common";
import { ClrPopoverPosition, ClrPopoverService, ClrPopoverType } from "@clr/angular/popover/common";
import * as i14 from "@clr/angular/utils";
import { ClrCommonStringsService } from "@clr/angular/utils";
import * as i13 from "@angular/common";
import * as i16 from "@clr/angular/icon";
import * as i18 from "@clr/angular/layout/vertical-nav";
/**
 * Index of the day of the week, matching JavaScript's Date.getDay() convention.
 * Used to override the locale-derived first day of the week in the date picker.
 */
export declare enum ClrWeekday {
  Sunday = 0,
  Monday = 1,
  Tuesday = 2,
  Wednesday = 3,
  Thursday = 4,
  Friday = 5,
  Saturday = 6
}
declare class DayModel {
  readonly year: number;
  readonly month: number;
  readonly date: number;
  constructor(year: number, month: number, date: number);
  /**
   * Checks if the passed CalendarDate is equal to itself.
   */
  isEqual(day: DayModel): boolean;
  toDate(): Date;
  /**
   * Returns a new DayModel which is incremented based on the value passed.
   */
  incrementBy(value: number): DayModel;
  /**
   * Clones the current day model.
   */
  clone(): DayModel;
  toComparisonString(): string;
  toDateString(): string;
  /**
   * Compares the dates and returns boolean value based on the value passed
   */
  isBefore(day: DayModel | null | undefined, dayInclusive?: boolean): boolean;
  /**
   * Compares the dates and returns boolean value based on the value passed
   */
  isAfter(day: DayModel | null | undefined, dayInclusive?: boolean): boolean;
  private pad;
}
interface DateRange {
  minDate: DayModel;
  maxDate: DayModel;
}
interface DateRangeInput {
  startDate: DayModel | null | undefined;
  endDate?: DayModel | null;
}
export interface DateRangeOption {
  label: string;
  value: Date[];
}
declare class DateFormControlService {
  private readonly _disabled;
  private _touchedChange;
  private _dirtyChange;
  get disabled(): boolean;
  set disabled(state: boolean);
  get touchedChange(): Observable<void>;
  get dirtyChange(): Observable<void>;
  markAsTouched(): void;
  markAsDirty(): void;
  setDisabled(state: boolean): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<DateFormControlService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export interface ClrDayOfWeek {
  readonly day: string;
  readonly narrow: string;
}
/**
 * This service extracts the Angular CLDR data needed by the datepicker.
 */
declare class LocaleHelperService {
  locale: string;
  private readonly _firstDayOfWeek;
  private readonly _localeDays;
  private _localeMonthsAbbreviated;
  private _localeMonthsWide;
  constructor(locale: string);
  get firstDayOfWeek(): number;
  get localeDays(): ReadonlyArray<ClrDayOfWeek>;
  get localeDaysNarrow(): ReadonlyArray<string>;
  get localeMonthsAbbreviated(): ReadonlyArray<string>;
  get localeMonthsWide(): ReadonlyArray<string>;
  /**
   * Overrides the first day of the week regardless of locale.
   * Accepts a `ClrWeekday` value (Sunday=0 through Saturday=6), or null to revert to locale default.
   * Incorrect values will revert to default value (Sunday).
   */
  updateFirstDayOfWeek(day: ClrWeekday | null): void;
  /**
   * Initializes the locale data.
   */
  private initializeLocaleData;
  /**
   * Initialize day names based on the locale.
   * eg: [{day: Sunday, narrow: S}, {day: Monday, narrow: M}...] for en-US.
   */
  private initializeLocaleDays;
  /**
   * Initializes the array of month names in the TranslationWidth.Abbreviated format.
   * e.g. `[Jan, Feb, ...]` for en-US
   */
  private initializeLocaleMonthsAbbreviated;
  /**
   * Initializes the array of month names in the TranslationWidth.Wide format.
   * e.g. `[January, February, ...]` for en-US
   */
  private initializeLocaleMonthsWide;
  /**
   * Initializes the first day of the week based on the locale.
   */
  private initializeLocaleFirstDayOfWeek;
  static ɵfac: i0.ɵɵFactoryDeclaration<LocaleHelperService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
declare class DateIOService {
  minDateChange: Subject<DayModel>;
  maxDateChange: Subject<DayModel>;
  /**
   * This is the default range. It approximates the beginning of time to the end of time.
   * The disabled dates are the dates that are not allowed to be selected.
   * The min date is the earliest date that can be selected.
   * The max date is the latest date that can be selected.
   * Unless a minDate or maxDate is set with the native HTML5 api the range is all dates
   */
  private readonly _disabledDates;
  private readonly dateRangeOptions;
  private readonly localeDateFormat;
  constructor(localeHelperService: LocaleHelperService);
  get disabledDates(): DateRange;
  get placeholderText(): string;
  setMinDate(date: string | null | undefined): void;
  setMaxDate(date: string | null | undefined): void;
  setRangeOptions(rangeOptions: DateRangeOption[]): void;
  getRangeOptions(): DateRangeOption[];
  toLocaleDisplayFormatString(date: Date | null | undefined): string;
  getDateValueFromDateString(date: string): Date | null;
  private toDayModel;
  private validateDateRangeOptions;
  static ɵfac: i0.ɵɵFactoryDeclaration<DateIOService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
declare class CalendarModel {
  readonly year: number;
  readonly month: number;
  days: DayModel[];
  constructor(year: number, month: number);
  /**
   * Checks if the calendar passed is equal to the current calendar.
   */
  isEqual(calendar: CalendarModel): boolean;
  /**
   * Checks if a DayModel is in the Calendar
   */
  isDayInCalendar(day: DayModel): boolean;
  /**
   * Returns CalendarModel of the previous month.
   */
  previousMonth(): CalendarModel;
  /**
   * Returns CalendarModel of the next month.
   */
  nextMonth(): CalendarModel;
  /**
   * Returns CalendarModel of the previous year.
   */
  previousYear(): CalendarModel;
  /**
   * Returns CalendarModel of the next year.
   */
  nextYear(): CalendarModel;
  /**
   * Populates the days array with the DayModels in the current Calendar.
   */
  private initializeDaysInCalendar;
}
/**
 * This service is responsible for:
 * 1. Initializing the displayed calendar.
 * 2. Moving the calendar to the next, previous or current months
 * 3. Managing the focused and selected day models.
 */
declare class DateNavigationService {
  persistedDate: DayModel | null | undefined;
  persistedEndDate: DayModel | null | undefined;
  focusedDay: DayModel | null | undefined;
  private readonly _selectedDay;
  private readonly _selectedEndDay;
  private readonly _hoveredDay;
  private readonly _hoveredMonth;
  private readonly _hoveredYear;
  private readonly _isRangePicker;
  private readonly _hasActionButtons;
  private readonly _displayedCalendar;
  private _todaysFullDate;
  private _today;
  private _selectedDayChange;
  private _selectedEndDayChange;
  private _focusOnCalendarChange;
  private _focusedDayChange;
  get today(): DayModel;
  get displayedCalendar(): CalendarModel;
  get selectedDay(): DayModel | null | undefined;
  set selectedDay(day: DayModel | null | undefined);
  get selectedEndDay(): DayModel | null | undefined;
  set selectedEndDay(day: DayModel | null | undefined);
  get hoveredDay(): DayModel | undefined;
  set hoveredDay(day: DayModel | undefined);
  get hoveredMonth(): number | undefined;
  set hoveredMonth(month: number | undefined);
  get hoveredYear(): number | undefined;
  set hoveredYear(year: number | undefined);
  get isRangePicker(): boolean;
  set isRangePicker(value: boolean);
  get hasActionButtons(): boolean;
  set hasActionButtons(value: boolean);
  get selectedDayChange(): Observable<DayModel | null | undefined>;
  get selectedEndDayChange(): Observable<DayModel | null | undefined>;
  /**
   * This observable lets the subscriber know that the focus should be applied on the calendar.
   */
  get focusOnCalendarChange(): Observable<void>;
  /**
   * This observable lets the subscriber know that the focused day in the displayed calendar has changed.
   */
  get focusedDayChange(): Observable<DayModel>;
  /**
   * Notifies that the selected day has changed so that the date can be emitted to the user.
   */
  notifySelectedDayChanged(dayObject: DayModel | DateRangeInput | null | undefined, { emitEvent }?: {
    emitEvent: boolean;
  }): void;
  /**
   * Initializes the calendar based on the selected day.
   */
  initializeCalendar(): void;
  changeMonth(month: number): void;
  changeYear(year: number): void;
  /**
   * Moves the displayed calendar to the next month.
   */
  moveToNextMonth(): void;
  /**
   * Moves the displayed calendar to the previous month.
   */
  moveToPreviousMonth(): void;
  /**
   * Moves the displayed calendar to the next year.
   */
  moveToNextYear(): void;
  /**
   * Moves the displayed calendar to the previous year.
   */
  moveToPreviousYear(): void;
  /**
   * Moves the displayed calendar to the current month and year.
   */
  moveToCurrentMonth(): void;
  moveToSpecificMonth(day: DayModel): void;
  incrementFocusDay(value: number): void;
  resetSelectedDay(): void;
  convertDateToDayModel(date: Date): DayModel;
  private setSelectedDay;
  private setSelectedEndDay;
  private setDisplayedCalendar;
  private initializeTodaysDate;
  static ɵfac: i0.ɵɵFactoryDeclaration<DateNavigationService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
declare class DatepickerEnabledService {
  private _document;
  private _isUserAgentMobile;
  private _innerWidth;
  constructor(_document: any);
  /**
   * Returns if the calendar should be active or not.
   * If the user agent is mobile and the screen width is less than DATEPICKER_ACTIVE_BREAKPOINT
   * then the calendar is inactive.
   */
  get isEnabled(): boolean;
  static ɵfac: i0.ɵɵFactoryDeclaration<DatepickerEnabledService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
/**
 * This service manages which view is visible in the datepicker popover.
 */
declare class ViewManagerService {
  private readonly _position;
  private readonly _currentView;
  get position(): ClrPopoverPosition;
  set position(value: ClrPopoverPosition);
  get isDayView(): boolean;
  get isYearView(): boolean;
  get isMonthView(): boolean;
  changeToMonthView(): void;
  changeToYearView(): void;
  changeToDayView(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ViewManagerService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare class ClrDateContainer extends ClrAbstractContainer implements AfterViewInit {
  protected renderer: Renderer2;
  protected elem: ElementRef;
  private popoverService;
  private dateNavigationService;
  private datepickerEnabledService;
  private dateFormControlService;
  private dateIOService;
  commonStrings: ClrCommonStringsService;
  private viewManagerService;
  protected controlClassService: ControlClassService;
  protected layoutService: LayoutService;
  protected ngControlService: NgControlService;
  private localeHelperService;
  protected popoverType: ClrPopoverType;
  private readonly _focus;
  private toggleButton;
  constructor(renderer: Renderer2, elem: ElementRef, popoverService: ClrPopoverService, dateNavigationService: DateNavigationService, datepickerEnabledService: DatepickerEnabledService, dateFormControlService: DateFormControlService, dateIOService: DateIOService, commonStrings: ClrCommonStringsService, focusService: FormsFocusService, viewManagerService: ViewManagerService, controlClassService: ControlClassService, layoutService: LayoutService, ngControlService: NgControlService, localeHelperService: LocaleHelperService);
  /**
   * Overrides the locale-derived first day of the week for the calendar.
   * Accepts a `ClrWeekday` value (Sunday=0 through Saturday=6).
   * When not set, the first day of the week is determined by the Angular locale.
   */
  set firstDayOfWeek(value: ClrWeekday | null);
  /**
   * For date range picker actions buttons are shown by default
   */
  set showActionButtons(flag: boolean);
  set clrPosition(position: string | ClrPopoverPosition);
  set rangeOptions(rangeOptions: DateRangeOption[]);
  set min(dateString: string | null | undefined);
  set max(dateString: string | null | undefined);
  set actionButton(button: ElementRef<HTMLButtonElement>);
  get focus(): boolean;
  set focus(value: boolean);
  get popoverPosition(): ClrPopoverPosition;
  get open(): boolean;
  /**
   * Returns if the Datepicker is enabled or not. If disabled, hides the datepicker trigger.
   */
  get isEnabled(): boolean;
  /**
   * Return if Datepicker is diabled or not as Form Control
   */
  get isInputDateDisabled(): boolean;
  protected get isRangePicker(): boolean;
  ngAfterViewInit(): void;
  /**
   * Return the label for the toggle button.
   * If there's a selected date, the date is included in the label.
   */
  private getToggleButtonLabel;
  private listenForDateChanges;
  /**
   * Processes the user input and Initializes the Calendar everytime the datepicker popover is open.
   */
  private initializeCalendar;
  private dateRangeStructuralChecks;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrDateContainer, [null, null, null, null, null, null, null, null, null, null, null, {
    optional: true;
  }, null, null]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrDateContainer, "clr-date-container, clr-date-range-container", never, {
    "firstDayOfWeek": {
      "alias": "clrFirstDayOfWeek";
      "required": false;
    };
    "showActionButtons": {
      "alias": "showActionButtons";
      "required": false;
    };
    "clrPosition": {
      "alias": "clrPosition";
      "required": false;
    };
    "rangeOptions": {
      "alias": "rangeOptions";
      "required": false;
    };
    "min": {
      "alias": "min";
      "required": false;
    };
    "max": {
      "alias": "max";
      "required": false;
    };
  }, {}, never, ["label", "[clrStartDate]", "[clrEndDate]", "[clrDate]", "clr-control-helper", "clr-control-error", "clr-control-success"], false, [{
    directive: typeof i1.ClrPopoverHostDirective;
    inputs: {};
    outputs: {};
  }]>;
}
/**
 * This service focuses the day that is focusable in the calendar.
 */
declare class DatepickerFocusService {
  private injector;
  private platformId;
  constructor(injector: Injector, platformId: any);
  focusCell(elRef: ElementRef<HTMLElement>): void;
  focusInput(element: HTMLInputElement): void;
  elementIsFocused(element: HTMLInputElement): boolean;
  static ɵfac: i0.ɵɵFactoryDeclaration<DatepickerFocusService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare abstract class ClrDateInputBase extends WrappedFormControl<ClrDateContainer> implements OnInit, AfterViewInit, OnDestroy {
  protected el: ElementRef<HTMLInputElement>;
  protected renderer: Renderer2;
  protected control: NgControl;
  private container;
  protected dateIOService: DateIOService;
  protected dateNavigationService: DateNavigationService;
  private datepickerEnabledService;
  private dateFormControlService;
  private platformId;
  private focusService;
  protected datepickerFocusService: DatepickerFocusService;
  placeholder?: string | null;
  protected index: number;
  private initialClrDateInputValue?;
  private previousDateChange;
  protected abstract dateChange: EventEmitter<Date | null>;
  constructor(viewContainerRef: ViewContainerRef, injector: Injector, el: ElementRef<HTMLInputElement>, renderer: Renderer2, control: NgControl, container: ClrDateContainer, dateIOService: DateIOService, dateNavigationService: DateNavigationService, datepickerEnabledService: DatepickerEnabledService, dateFormControlService: DateFormControlService, platformId: any, focusService: FormsFocusService, datepickerFocusService: DatepickerFocusService);
  get disabled(): boolean | null;
  set disabled(value: boolean | string);
  get placeholderText(): string;
  get inputType(): string;
  protected abstract get userSelectedDayChange(): Observable<DayModel | null | undefined>;
  ngOnInit(): void;
  ngAfterViewInit(): void;
  setFocusStates(): void;
  triggerValidation(): void;
  onValueChange(target: HTMLInputElement): void;
  protected datepickerHasFormControl(): boolean;
  protected setDate(date: Date | string | null | undefined): void;
  protected triggerControlInputValidation(): void;
  private usingClarityDatepicker;
  private usingNativeDatepicker;
  private setFocus;
  private populateServicesFromContainerComponent;
  private processInitialInputs;
  private updateDate;
  private updateInput;
  private getValidDateValueFromDate;
  private emitDateOutput;
  private listenForControlValueChanges;
  private listenForUserSelectedDayChanges;
  private listenForTouchChanges;
  private listenForDirtyChanges;
  private listenForInputRefocus;
  /**
   * In case of date range error, both start & end date field validation has to be triggered
   * if either of the field gets updated
   */
  private validateDateRange;
  protected abstract updateDayModel(dayModel: DayModel | null): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrDateInputBase, [null, null, null, null, {
    optional: true;
    self: true;
  }, {
    optional: true;
  }, {
    optional: true;
  }, {
    optional: true;
  }, {
    optional: true;
  }, {
    optional: true;
  }, null, {
    optional: true;
  }, null]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrDateInputBase, never, never, {
    "placeholder": {
      "alias": "placeholder";
      "required": false;
    };
    "disabled": {
      "alias": "disabled";
      "required": false;
    };
  }, {}, never, never, true, never>;
}
export declare class ClrDateInput extends ClrDateInputBase {
  dateChange: EventEmitter<Date | null>;
  set date(date: Date | string | null | undefined);
  set min(dateString: string | null | undefined);
  set max(dateString: string | null | undefined);
  protected get userSelectedDayChange(): import("rxjs").Observable<DayModel | null | undefined>;
  protected updateDayModel(dayModel: DayModel | null): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrDateInput, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrDateInput, "[clrDate]", never, {
    "date": {
      "alias": "clrDate";
      "required": false;
    };
    "min": {
      "alias": "min";
      "required": false;
    };
    "max": {
      "alias": "max";
      "required": false;
    };
  }, {
    "dateChange": "clrDateChange";
  }, never, never, false, never>;
}
export declare class ClrStartDateInput extends ClrDateInputBase {
  dateChange: EventEmitter<Date | null>;
  inputWidth: number;
  set date(date: Date | string | null | undefined);
  get inputSize(): number;
  protected get userSelectedDayChange(): import("rxjs").Observable<DayModel | null | undefined>;
  ngOnInit(): void;
  protected updateDayModel(dayModel: DayModel | null): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrStartDateInput, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrStartDateInput, "[clrStartDate]", never, {
    "inputWidth": {
      "alias": "inputWidth";
      "required": false;
    };
    "date": {
      "alias": "clrStartDate";
      "required": false;
    };
  }, {
    "dateChange": "clrStartDateChange";
  }, never, never, false, never>;
}
export declare class ClrEndDateInput extends ClrDateInputBase {
  dateChange: EventEmitter<Date | null>;
  inputWidth: number;
  set date(date: Date | string | null | undefined);
  get inputSize(): number;
  protected get userSelectedDayChange(): import("rxjs").Observable<DayModel | null | undefined>;
  ngOnInit(): void;
  protected updateDayModel(dayModel: DayModel | null): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrEndDateInput, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrEndDateInput, "[clrEndDate]", never, {
    "inputWidth": {
      "alias": "inputWidth";
      "required": false;
    };
    "date": {
      "alias": "clrEndDate";
      "required": false;
    };
  }, {
    "dateChange": "clrEndDateChange";
  }, never, never, false, never>;
}
export declare class ClrDateInputValidator implements Validator {
  private dateIOService;
  constructor(dateIOService: DateIOService);
  validate(control: AbstractControl): ValidationErrors | null;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrDateInputValidator, [{
    optional: true;
  }]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrDateInputValidator, "[clrDate], [clrStartDate], [clrEndDate]", never, {}, {}, never, never, false, never>;
}
export declare class ClrStartDateInputValidator implements Validator {
  private dateIOService;
  private dateNavigationService;
  constructor(dateIOService: DateIOService, dateNavigationService: DateNavigationService);
  validate(control: AbstractControl): ValidationErrors | null;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrStartDateInputValidator, [{
    optional: true;
  }, {
    optional: true;
  }]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrStartDateInputValidator, "[clrStartDate]", never, {}, {}, never, never, false, never>;
}
export declare class ClrEndDateInputValidator implements Validator {
  private dateIOService;
  private dateNavigationService;
  constructor(dateIOService: DateIOService, dateNavigationService: DateNavigationService);
  validate(control: AbstractControl): ValidationErrors | null;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrEndDateInputValidator, [{
    optional: true;
  }, {
    optional: true;
  }]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrEndDateInputValidator, "[clrEndDate]", never, {}, {}, never, never, false, never>;
}
export declare class ClrDatepickerViewManager {
  commonStrings: ClrCommonStringsService;
  private viewManagerService;
  private dateNavigationService;
  private dateIOService;
  constructor(commonStrings: ClrCommonStringsService, viewManagerService: ViewManagerService, dateNavigationService: DateNavigationService, dateIOService: DateIOService);
  /**
   * Returns if the current view is the monthpicker.
   */
  get isMonthView(): boolean;
  /**
   * Returns if the current view is the yearpicker.
   */
  get isYearView(): boolean;
  /**
   * Returns if the current view is the daypicker.
   */
  get isDayView(): boolean;
  get hasRangeOptions(): boolean;
  protected get hasActionButtons(): boolean;
  protected get dateRangeOptions(): DateRangeOption[];
  onRangeOptionSelect(selectedRange: DateRangeOption): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrDatepickerViewManager, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrDatepickerViewManager, "clr-datepicker-view-manager", never, {}, {}, never, never, false, never>;
}
export declare class ClrDaypicker {
  private _viewManagerService;
  private _dateNavigationService;
  private _localeHelperService;
  commonStrings: ClrCommonStringsService;
  constructor(_viewManagerService: ViewManagerService, _dateNavigationService: DateNavigationService, _localeHelperService: LocaleHelperService, commonStrings: ClrCommonStringsService);
  get monthAttrString(): string;
  get yearAttrString(): string;
  /**
   * Returns the month value of the calendar in the TranslationWidth.Abbreviated format.
   */
  get calendarMonth(): string;
  /**
   * Returns the year value of the calendar.
   */
  get calendarYear(): number;
  /**
   * Calls the ViewManagerService to change to the monthpicker view.
   */
  changeToMonthView(): void;
  /**
   * Calls the ViewManagerService to change to the yearpicker view.
   */
  changeToYearView(): void;
  /**
   * Calls the DateNavigationService to move to the next month.
   */
  nextMonth(): void;
  /**
   * Calls the DateNavigationService to move to the previous month.
   */
  previousMonth(): void;
  /**
   * Calls the DateNavigationService to move to the current month.
   */
  currentMonth(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrDaypicker, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrDaypicker, "clr-daypicker", never, {}, {}, never, never, false, never>;
}
export declare class ClrMonthpicker implements AfterViewInit {
  private _localeHelperService;
  private _dateNavigationService;
  private _datepickerFocusService;
  private _elRef;
  private _viewManagerService;
  commonStrings: ClrCommonStringsService;
  /**
   * Keeps track of the current focused month.
   */
  private _focusedMonthIndex;
  constructor(_localeHelperService: LocaleHelperService, _dateNavigationService: DateNavigationService, _datepickerFocusService: DatepickerFocusService, _elRef: ElementRef, _viewManagerService: ViewManagerService, commonStrings: ClrCommonStringsService);
  /**
   * Gets the months array which is used to rendered the monthpicker view.
   * Months are in the TranslationWidth.Wide format.
   */
  get monthNames(): ReadonlyArray<string>;
  /**
   * Gets the month value of the Calendar.
   */
  get calendarMonthIndex(): number;
  /**
   * Gets the year which the user is currently on.
   */
  get calendarEndMonthIndex(): number | undefined;
  get yearAttrString(): string;
  /**
   * Returns the year value of the calendar.
   */
  get calendarYear(): number;
  get currentCalendarYear(): number;
  get currentCalendarMonth(): number;
  getIsRangeStartMonth(monthIndex: number): boolean;
  getIsRangeEndMonth(monthIndex: number): boolean;
  /**
   * Calls the ViewManagerService to change to the yearpicker view.
   */
  changeToYearView(): void;
  /**
   * Focuses on the current calendar month when the View is initialized.
   */
  ngAfterViewInit(): void;
  /**
   * Handles the Keyboard arrow navigation for the monthpicker.
   */
  onKeyDown(event: KeyboardEvent): void;
  isSelected(monthIndex: number): boolean;
  /**
   * Calls the DateNavigationService to update the hovered month value of the calendar
   */
  onHover(monthIndex: number): void;
  /**
   * Calls the DateNavigationService to update the month value of the calendar.
   * Also changes the view to the daypicker.
   */
  changeMonth(monthIndex: number): void;
  /**
   * Compares the month passed to the focused month and returns the tab index.
   */
  getTabIndex(monthIndex: number): number;
  /**
   * Calls the DateNavigationService to move to the next month.
   */
  nextYear(): void;
  /**
   * Calls the DateNavigationService to move to the previous month.
   */
  previousYear(): void;
  /**
   * Calls the DateNavigationService to move to the current month.
   */
  currentYear(): void;
  /**
   * Applicable only to date range picker
   * Compares the month passed is in between the start and end date range
   */
  isInRange(monthIndex: number): boolean;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrMonthpicker, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrMonthpicker, "clr-monthpicker", never, {}, {}, never, never, false, never>;
}
declare class YearRangeModel {
  private readonly year;
  yearRange: number[];
  constructor(year: number);
  /**
   * Gets the number in the middle of the range.
   */
  get middleYear(): number;
  /**
   * Generates the YearRangeModel for the next decade.
   */
  nextDecade(): YearRangeModel;
  /**
   * Generates the YearRangeModel for the previous decade.
   */
  previousDecade(): YearRangeModel;
  /**
   * Generates the YearRangeModel for the current decade.
   */
  currentDecade(): YearRangeModel;
  /**
   * Checks if the value is in the YearRangeModel.
   */
  inRange(value: number): boolean;
  /**
   * Generates the year range based on the year parameter.
   * eg: If 2018 is passed the output will be [2010, 2011, ..., 2019]
   */
  private generateYearRange;
  /**
   * Function which generate a range of numbers from floor to ceil.
   */
  private generateRange;
}
export declare class ClrYearpicker implements AfterViewInit {
  private _dateNavigationService;
  private _viewManagerService;
  private _datepickerFocusService;
  private _elRef;
  commonStrings: ClrCommonStringsService;
  /**
   * YearRangeModel which is used to build the YearPicker view.
   */
  readonly yearRangeModel: WritableSignal<YearRangeModel>;
  /**
   * Keeps track of the current focused year.
   */
  private _focusedYear;
  constructor(_dateNavigationService: DateNavigationService, _viewManagerService: ViewManagerService, _datepickerFocusService: DatepickerFocusService, _elRef: ElementRef<HTMLElement>, commonStrings: ClrCommonStringsService);
  get selectedStartYear(): number | undefined;
  get selectedEndYear(): number | undefined;
  /**
   * Gets the year which the user is currently on.
   */
  get calendarYear(): number;
  isCurrentCalendarYear(year: number): boolean;
  getIsRangeStartYear(year: number): boolean;
  getIsRangeEndYear(year: number): boolean;
  /**
   * Focuses on the current calendar year when the View is initialized.
   */
  ngAfterViewInit(): void;
  /**
   * Handles the Keyboard arrow navigation for the yearpicker.
   */
  onKeyDown(event: KeyboardEvent): void;
  /**
   * Calls the DateNavigationService to update the year value of the calendar.
   * Also changes the view to the daypicker.
   */
  changeYear(year: number): void;
  /**
   * Calls the DateNavigationService to update the hovered year value of the calendar
   */
  onHover(year: number): void;
  /**
   * Updates the YearRangeModel to the previous decade.
   */
  previousDecade(): void;
  /**
   * Updates the YearRangeModel to the current decade.
   */
  currentDecade(): void;
  /**
   * Updates the YearRangeModel to the next decade.
   */
  nextDecade(): void;
  /**
   * Compares the year passed to the focused year and returns the tab index.
   */
  getTabIndex(year: number): number;
  /**
   * Applicable only to date range picker
   * Compares the year passed is in between the start and end date range
   */
  isInRange(year: number): boolean;
  changeToDayView(): void;
  /**
   * Increments the focus year by the value passed. Updates the YearRangeModel if the
   * new value is not in the current decade.
   */
  private incrementFocusYearBy;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrYearpicker, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrYearpicker, "clr-yearpicker", never, {}, {}, never, never, false, never>;
}
declare class DayViewModel {
  dayModel: DayModel;
  isTodaysDate: boolean;
  isExcluded: boolean;
  isDisabled: boolean;
  isRangeStartDay: boolean;
  isRangeEndDay: boolean;
  private readonly _isFocusable;
  constructor(dayModel: DayModel, isTodaysDate?: boolean, isExcluded?: boolean, isDisabled?: boolean, isFocusable?: boolean, isRangeStartDay?: boolean, isRangeEndDay?: boolean);
  get isFocusable(): boolean;
  set isFocusable(value: boolean);
  /**
   * Gets the tab index based on the isFocusable flag.
   */
  get tabIndex(): number;
}
declare class CalendarViewModel {
  calendar: CalendarModel;
  private readonly selectedDay;
  private readonly selectedEndDay;
  private focusableDay;
  private today;
  firstDayOfWeek: number;
  private excludedDates;
  private currMonthDayViews;
  private _calendarView;
  constructor(calendar: CalendarModel, selectedDay: DayModel | null | undefined, selectedEndDay: DayModel | null | undefined, focusableDay: DayModel | null | undefined, today: DayModel, firstDayOfWeek: number, excludedDates: DateRange);
  /**
   * DayViewModel matrix. Size 6x7
   */
  get calendarView(): DayViewModel[][];
  /**
   * Updates the focusable day in the calendar.
   */
  updateFocusableDay(day: DayModel): void;
  /**
   * Generates a 6x7 matrix of DayViewModel based on the Calendar.
   * The 6x7 matrix is structured according to the first day of the week.
   * 6 rows to accommodate months which might have dates spanning over 6 weeks.
   * 7 columns because there are 7 days in a week :P :D
   */
  private initializeCalendarView;
  private isDateExcluded;
  /**
   * Generates a DayViewModel array based on the DayModel passed
   */
  private generateDayViewModels;
  /**
   * Gets the first day of the current month to figure out how many dates of previous month
   * are needed to complete the Calendar View based on the first day of the week.
   * eg: Assuming locale en-US, the first day of the week is Sunday,
   * if first day of the current month lands on Wednesday, then
   * (this.getDay function would return 3 since
   * first day of the week is 0), we need the 3 days from the previous month.
   */
  private numDaysFromPrevMonthInCalView;
  /**
   * Checks if the Day passed is in the CalendarView.
   */
  private isDayInCalendarView;
  /**
   * Using the DayViewModels from the previous, current and next month, this function
   * generates the CalendarView.
   */
  private generateCalendarView;
  /**
   * Initializes the focusable day if the day is in the calendar. If focusable day is not set, then
   * we check for the selected day. If selected day is not set then check if today is in the current
   * calendar. If not then just set the 15th of the current calendar month.
   */
  private initializeFocusableDay;
  private setFocusableFlag;
}
export declare class ClrCalendar implements OnDestroy {
  private _localeHelperService;
  private _dateNavigationService;
  private _datepickerFocusService;
  private _dateIOService;
  private _elRef;
  private _dateFormControlService;
  private _popoverService;
  private _subs;
  /**
   * Builds a new calendar view each time the displayed month, the first day of the week or the disabled dates change.
   * Focus is read once here and kept up to date on the view by the subscription below.
   */
  private readonly _calendarViewModel;
  constructor(_localeHelperService: LocaleHelperService, _dateNavigationService: DateNavigationService, _datepickerFocusService: DatepickerFocusService, _dateIOService: DateIOService, _elRef: ElementRef<HTMLElement>, _dateFormControlService: DateFormControlService, _popoverService: ClrPopoverService);
  /**
   * Calendar View Model to generate the Calendar.
   */
  get calendarViewModel(): CalendarViewModel;
  set calendarViewModel(value: CalendarViewModel);
  /**
   * Gets the locale days according to the TranslationWidth.Narrow format.
   */
  get localeDays(): ReadonlyArray<ClrDayOfWeek>;
  get calendar(): CalendarModel;
  get selectedDay(): DayModel | null | undefined;
  get selectedEndDay(): DayModel | null | undefined;
  get focusedDay(): DayModel | null | undefined;
  get today(): DayModel;
  /**
   * Focuses on the focusable day when the Calendar View is initialized.
   */
  ngAfterViewInit(): void;
  /**
   * Unsubscribe from subscriptions.
   */
  ngOnDestroy(): void;
  /**
   * Delegates Keyboard arrow navigation to the DateNavigationService.
   */
  onKeyDown(event: KeyboardEvent): void;
  setSelectedDay(day: DayModel): void;
  /**
   * Initialize subscriptions to:
   * 1. update the focusable day in the calendar view model.
   * 2. focus on the focusable day in the calendar.
   */
  private initializeSubscriptions;
  private validateAndCloseDatePicker;
  /**
   * Returns the selection after the day is picked. In a range picker, the day ends the open range,
   * or starts a new range when there is no open range or the day is before its start.
   */
  private selectionWith;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrCalendar, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrCalendar, "clr-calendar", never, {}, {}, never, never, false, never>;
}
export declare class ClrDay {
  private _dateNavigationService;
  private commonStrings;
  onSelectDay: EventEmitter<DayModel>;
  /**
   * DayViewModel input which is used to build the Day View.
   */
  readonly dayView: import("@angular/core").InputSignal<DayViewModel>;
  constructor(_dateNavigationService: DateNavigationService, commonStrings: ClrCommonStringsService);
  /**
   * Whether this day is the selected day, or the start or end day of the selected range.
   * Days shown from the previous and next months are never selected.
   */
  get isSelected(): boolean;
  get dayString(): string;
  get isRangeStartDay(): boolean;
  get isRangeEndDay(): boolean;
  /**
   * Calls the DateNavigationService to update the hovered day value of the calendar
   */
  hoverListener(): void;
  /**
   * Updates the focusedDay in the DateNavigationService when the ClrDay is focused.
   */
  onDayViewFocus(): void;
  /**
   * Updates the selectedDay when the ClrDay is selected and closes the datepicker popover.
   */
  selectDay(): void;
  /**
   * Applicable only to date range picker
   * Compares whether the day is in between the start and end date range
   */
  isInRange(): boolean;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrDay, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrDay, "clr-day", never, {
    "dayView": {
      "alias": "clrDayView";
      "required": true;
      "isSignal": true;
    };
  }, {
    "onSelectDay": "selectDay";
  }, never, never, false, never>;
}
export declare class ClrDatepickerActions {
  protected commonStrings: ClrCommonStringsService;
  private popoverService;
  private dateNavigationService;
  private dateFormControlService;
  constructor(commonStrings: ClrCommonStringsService, popoverService: ClrPopoverService, dateNavigationService: DateNavigationService, dateFormControlService: DateFormControlService);
  protected apply(): void;
  protected cancel(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrDatepickerActions, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrDatepickerActions, "clr-datepicker-actions", never, {}, {}, never, never, false, never>;
}
/**
 * The date format that Clarity date inputs use for a locale: the order of day, month and year and the
 * delimiters between them, read from the Angular locale short date format (`getLocaleDateFormat(locale,
 * FormatWidth.Short)`). Use it to format and parse dates exactly as `clrDate`, `clrStartDate` and
 * `clrEndDate` show and accept them, e.g. to convert a date input's form value.
 *
 * Instances are immutable and depend on the locale only, so they need no providers. Create one per locale
 * and share it (e.g. as a component field) rather than one per call: the constructor reads the locale data
 * and logs an error for an unexpected date format.
 *
 * ```ts
 * // In a field initializer or constructor, where inject() is available:
 * private readonly dateFormat = new ClrLocaleDateFormat(inject(LOCALE_ID));
 *
 * this.dateFormat.placeholder; // "MM/DD/YYYY" for en-US
 * this.dateFormat.format(new Date(2015, 1, 1)); // "02/01/2015"
 * this.dateFormat.parse('02/01/2015'); // Date for 1 February 2015, local midnight
 * ```
 */
export declare class ClrLocaleDateFormat {
  /**
   * The Angular locale id the format was read from.
   */
  readonly locale: string;
  private readonly displayFormat;
  private readonly delimiters;
  /**
   * @param locale An Angular locale id whose locale data is registered, such as the app's `LOCALE_ID`.
   */
  constructor(
  /**
   * The Angular locale id the format was read from.
   */
  locale: string);
  /**
   * The format as placeholder text, e.g. "MM/DD/YYYY" for en-US or "DD.MM.YYYY" for bg.
   */
  get placeholder(): string;
  /**
   * Formats a date as the date inputs show it, e.g. "02/01/2015" for en-US.
   * Returns an empty string for `null`, `undefined` or an invalid date.
   */
  format(date: Date | null | undefined): string;
  /**
   * Parses text typed in the locale's format into a `Date` at local midnight. Any non-digit characters
   * delimit the parts. Returns `null` when the text does not have three parts, the month or day does not
   * exist, or the year is not accepted. Minimum and maximum dates are not checked.
   *
   * Years, the same rules as the date picker:
   * - `1000`–`9999` are used as typed.
   * - `10`–`99` are expanded to the year in the current century, or the previous one when that would be
   *   more than 20 years ahead. In 2026, `46` is 2046 and `47` is 1947.
   * - `0`–`9`, including `00`–`09`, are rejected, so 2000–2009 must be typed with four digits.
   * - `101`–`998` and anything above `9999` are rejected.
   * - `100` and `999` (or `0999`) are expanded like two-digit years, e.g. to 2000 and 2899 in 2026.
   */
  parse(text: string): Date | null;
  private getDisplayFormat;
  private extractDelimiters;
  /**
   * Checks if the month entered by the user is valid or not.
   * Note: Month is 0 based.
   */
  private isValidMonth;
  /**
   * Checks if the date is valid depending on the year and month provided.
   */
  private isValidDate;
  /**
   * Validates the parameters provided and returns the date.
   * If the parameters are not valid then return null.
   * NOTE: (Month here is 1 based since the user has provided that as an input)
   */
  private validateAndGetDate;
}
export declare const CLR_DATEPICKER_DIRECTIVES: Type<any>[];
export declare class ClrDatepickerModule {
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrDatepickerModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrDatepickerModule, [typeof ClrDateInput, typeof ClrDay, typeof ClrDateContainer, typeof ClrDateInputValidator, typeof ClrStartDateInput, typeof ClrEndDateInput, typeof ClrStartDateInputValidator, typeof ClrEndDateInputValidator, typeof ClrDatepickerViewManager, typeof ClrMonthpicker, typeof ClrYearpicker, typeof ClrDaypicker, typeof ClrCalendar, typeof ClrDatepickerActions], [typeof i13.CommonModule, typeof i14.CdkTrapFocusModule, typeof i14.ClrHostWrappingModule, typeof i14.ClrConditionalModule, typeof i1.ClrPopoverCommonModule, typeof i16.ClrIcon, typeof i17.ClrCommonFormsModule, typeof i18.ClrVerticalNavModule], [typeof i17.ClrCommonFormsModule, typeof ClrDateInput, typeof ClrDay, typeof ClrDateContainer, typeof ClrDateInputValidator, typeof ClrStartDateInput, typeof ClrEndDateInput, typeof ClrStartDateInputValidator, typeof ClrEndDateInputValidator, typeof ClrDatepickerViewManager, typeof ClrMonthpicker, typeof ClrYearpicker, typeof ClrDaypicker, typeof ClrCalendar, typeof ClrDatepickerActions]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrDatepickerModule>;
}
export {};