/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, DebugElement, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import {
  ControlClassService,
  ControlIdService,
  FormsFocusService,
  LayoutService,
  NgControlService,
} from '@clr/angular/forms/common';
import { ClrPopoverService } from '@clr/angular/popover/common';
import {
  createTestHelpers,
  delay,
  expectActiveElementNotToBe,
  expectActiveElementToBe,
  TestContext,
} from '@clr/angular/testing';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrDateContainer } from './date-container';
import { ClrDateInput } from './date-single-input';
import { DayModel } from './model/day.model';
import { DateFormControlService } from './providers/date-form-control.service';
import { DateIOService } from './providers/date-io.service';
import { DateNavigationService } from './providers/date-navigation.service';
import { DatepickerEnabledService } from './providers/datepicker-enabled.service';
import { MockDatepickerEnabledService } from './providers/datepicker-enabled.service.mock';
import { DatepickerFocusService } from './providers/datepicker-focus.service';
import { LocaleHelperService } from './providers/locale-helper.service';
import { ViewManagerService } from './providers/view-manager.service';
import { ClrFormsModule } from '../forms.module';

describe('Datepicker', () => {
  describe('Components', () => {
    describe('Date Input Component', () => {
      const helpers = createTestHelpers();

      let context: TestContext<ClrDateInput, TestComponent>;
      let enabledService: MockDatepickerEnabledService;
      let dateIOService: DateIOService;
      let dateNavigationService: DateNavigationService;
      let dateFormControlService: DateFormControlService;
      let focusService: FormsFocusService;
      let controlClassService: ControlClassService;
      let datepickerFocusService: DatepickerFocusService;

      const DATEPICKER_PROVIDERS: any[] = [
        ControlClassService,
        NgControlService,
        LayoutService,
        ClrPopoverService,
        DatepickerFocusService,
        DateNavigationService,
        LocaleHelperService,
        ViewManagerService,
        DateIOService,
        ControlIdService,
        DateFormControlService,
      ];

      describe('Basics', () => {
        beforeEach(() => {
          TestBed.overrideComponent(ClrDateContainer, {
            set: {
              providers: [{ provide: DatepickerEnabledService, useClass: MockDatepickerEnabledService }],
            },
          });

          context = helpers.create(ClrDateInput, TestComponent, DATEPICKER_PROVIDERS);
          enabledService = context.fixture.debugElement
            .query(By.directive(ClrDateContainer))
            .injector.get(DatepickerEnabledService) as MockDatepickerEnabledService;
          dateIOService = context.fixture.debugElement
            .query(By.directive(ClrDateContainer))
            .injector.get(DateIOService);
          dateNavigationService = context.fixture.debugElement
            .query(By.directive(ClrDateContainer))
            .injector.get(DateNavigationService);
          focusService = context.fixture.debugElement.injector.get(FormsFocusService);
          controlClassService = context.fixture.debugElement.injector.get(ControlClassService);
          datepickerFocusService = context.fixture.debugElement.injector.get(DatepickerFocusService);

          vi.spyOn(datepickerFocusService, 'focusInput');
        });

        describe('View', () => {
          beforeEach(() => {
            context.detectChanges();
          });

          it('should apply the correct host classes', () => {
            expect(context.clarityElement.classList).toContain('clr-input');
          });

          it('should not capture any custom classes set on the control', () => {
            expect(controlClassService).toBeTruthy();
            expect(controlClassService.className).not.toContain('test-class');
          });

          it('should handle focus and blur events', () => {
            let focusState;
            const sub = focusService.focusChange.subscribe(state => (focusState = state));
            expect(focusState).toEqual(false);
            context.clarityElement.dispatchEvent(new Event('focus'));
            context.clarityElement.value = 'abc';
            context.detectChanges();
            expect(focusState).toEqual(true);
            context.clarityElement.dispatchEvent(new Event('input'));
            context.clarityElement.dispatchEvent(new Event('blur'));
            context.detectChanges();
            expect(focusState).toEqual(false);
            sub.unsubscribe();
          });

          it('should refocus input after selecting a date for a11y', async () => {
            const input: HTMLInputElement = context.testElement.querySelector('input');
            expectActiveElementNotToBe(input);
            dateNavigationService.notifySelectedDayChanged(new DayModel(2019, 1, 1));
            context.detectChanges();
            expectActiveElementToBe(input);
          });

          it('should allow a date be re-selected if date was previously selected and the erased from the input by the user', () => {
            const input: HTMLInputElement = context.testElement.querySelector('input');
            input.value = '04/12/2019';
            input.dispatchEvent(new Event('change'));

            input.value = '';
            input.dispatchEvent(new Event('change'));

            dateNavigationService.notifySelectedDayChanged(new DayModel(2019, 3, 12));
            context.detectChanges();

            expect(input.value).toBe('04/12/2019');
          });

          it('should set override classes and remove them from the control', () => {
            expect(controlClassService.className).toContain('clr-col-12');
            expect(context.clarityElement.className).not.toContain('clr-col-12');
          });

          it('should handle big endien date strings for min inputs', () => {
            // NOTE: big endian date format is yyyy-mm-dd
            const testComponent = context.fixture.componentInstance;
            const [minYear, minMonth, minDay] = testComponent.minDate!.split('-').map(n => parseInt(n, 10));
            const testMinDateModel = new DayModel(minYear, minMonth - 1, minDay);
            expect(testMinDateModel).toEqual(dateIOService.disabledDates.minDate);
          });

          it('should handle big endien date strings for max inputs', () => {
            // NOTE: big endian date format is yyyy-mm-dd
            const testComponent = context.fixture.componentInstance;
            const [maxYear, maxMonth, maxDay] = testComponent.maxDate!.split('-').map(n => parseInt(n, 10));
            const testMaxDateModel = new DayModel(maxYear, maxMonth - 1, maxDay);
            expect(testMaxDateModel).toEqual(dateIOService.disabledDates.maxDate);
          });
        });

        describe('Typescript API', () => {
          it('gets the placeholder from the IO service', () => {
            // since we are testing with en-US
            expect(context.clarityDirective.placeholderText).toBe(dateIOService.placeholderText);
          });

          it('does not override placeholder provided by the user', () => {
            context.clarityDirective.placeholder = 'Test';
            expect(context.clarityDirective.placeholderText).toBe('Test');
          });

          it('sets default values to min/max bounds if not provided by the user', () => {
            // This is a choice to remove the min/max added to the template for other tests, rather thean creating a completely
            // new test component
            delete context.fixture.componentInstance.minDate;
            delete context.fixture.componentInstance.maxDate;
            renderFixture(context.fixture);
            expect(dateIOService.disabledDates.minDate).toEqual(new DayModel(0, 0, 1));
            expect(dateIOService.disabledDates.maxDate).toEqual(new DayModel(9999, 11, 31));
          });

          it('sets min/max bounds correctly', () => {
            context.clarityDirective.min = '2000-05-07';
            expect(dateIOService.disabledDates.minDate).toEqual(new DayModel(2000, 4, 7));

            context.clarityDirective.max = '2020-05-07';
            expect(dateIOService.disabledDates.maxDate).toEqual(new DayModel(2020, 4, 7));
          });

          it('gets whether the datepicker is enabled or not', () => {
            expect(enabledService.isEnabled).toBe(true);
            expect(context.clarityDirective.inputType).toBe('text');

            enabledService.fakeIsEnabled = false;
            expect(enabledService.isEnabled).toBe(false);

            context.detectChanges();
            expect(context.clarityDirective.inputType).toBe('date');
          });

          it('sets the selectedDay if the value of the input is valid', () => {
            const testEl = document.createElement('INPUT') as HTMLInputElement;
            testEl.value = '01/02/2015';

            expect(dateNavigationService.selectedDay).toBeNull(); // TestComponent is <input clrDate>. null Input

            context.clarityDirective.onValueChange(testEl);
            expect(dateNavigationService.selectedDay).toEqual(new DayModel(2015, 0, 2));
          });

          it('sets the selectedDay to a null if the value of the input is invalid', () => {
            const testEl = document.createElement('INPUT') as HTMLInputElement;
            testEl.value = '01/02/201';

            expect(dateNavigationService.selectedDay).toBeNull();
            context.clarityDirective.onValueChange(testEl);

            expect(dateNavigationService.selectedDay).toBeNull();
          });

          it('outputs the date when the user selects a Date from the Date Picker', () => {
            expect(context.testComponent.date).toBeUndefined();

            dateNavigationService.notifySelectedDayChanged(new DayModel(2015, 1, 1));

            expect(context.testComponent.date.getFullYear()).toBe(2015);
            expect(context.testComponent.date.getMonth()).toBe(1);
            expect(context.testComponent.date.getDate()).toBe(1);
          });

          it('outputs the date when the user changes the date manually in the input', () => {
            expect(context.testComponent.date).toBeUndefined();

            const input: HTMLInputElement = context.testElement.querySelector('input');
            input.value = '01/01/2015';
            input.dispatchEvent(new Event('change'));

            expect(context.testComponent.date.getFullYear()).toBe(2015);
            expect(context.testComponent.date.getMonth()).toBe(0);
            expect(context.testComponent.date.getDate()).toBe(1);

            input.value = '01/01/201';
            input.dispatchEvent(new Event('change'));

            expect(context.testComponent.date).toBe(null);
          });
        });

        describe('Date Display', () => {
          it('displays correct date on mobile in specific timezones', () => {
            const inputEl: HTMLInputElement = context.testElement.querySelector('input');
            enabledService.fakeIsEnabled = false;
            context.detectChanges();

            const userInputDate = '1997-06-22';
            inputEl.value = userInputDate;
            inputEl.dispatchEvent(new Event('change'));
            expect(inputEl.value).toBe(userInputDate);
          });

          it('displays the date on the input when the selectedDay is updated', () => {
            dateNavigationService.notifySelectedDayChanged(new DayModel(2015, 1, 1));
            expect(context.clarityElement.value).toBe('02/01/2015');

            dateNavigationService.notifySelectedDayChanged(new DayModel(2018, 5, 1));
            expect(context.clarityElement.value).toBe('06/01/2018');
          });

          it('calls the DateIOService toLocaleDisplayFormatString method to display the selectedDay', () => {
            vi.spyOn(dateIOService, 'toLocaleDisplayFormatString').mockImplementation(() => '');
            dateNavigationService.notifySelectedDayChanged(new DayModel(2015, 1, 1));
            expect(dateIOService.toLocaleDisplayFormatString).toHaveBeenCalled();
          });
        });

        describe('Host Bindings & Listeners', () => {
          it('binds the placeholderText to the placeholder of the input', () => {
            expect(context.clarityElement.placeholder).toBe('MM/DD/YYYY');
          });

          it('binds the input type correctly', () => {
            expect(context.clarityElement.type).toBe('text');

            enabledService.fakeIsEnabled = false;
            context.detectChanges();

            expect(context.clarityElement.type).toBe('date');
          });

          it('listens to the input change events', () => {
            vi.spyOn(context.clarityDirective, 'onValueChange').mockImplementation(() => undefined);

            const inputEl = context.fixture.debugElement.query(By.directive(ClrDateInput));
            inputEl.triggerEventHandler('change', inputEl);

            expect(context.clarityDirective.onValueChange).toHaveBeenCalled();
          });

          it('binds to the min attribute', () => {
            const testComponent = context.fixture.componentInstance;
            const [minYear, minMonth, minDay] = testComponent.minDate!.split('-').map(n => parseInt(n, 10));
            const testMinDateModel = new DayModel(minYear, minMonth - 1, minDay);
            expect(testMinDateModel).toEqual(dateIOService.disabledDates.minDate);

            // should handle null input
            testComponent.minDate = null;
            renderFixture(context.fixture);
            expect(testMinDateModel).not.toEqual(dateIOService.disabledDates.minDate);

            // should handle undefined
            testComponent.minDate = undefined;
            renderFixture(context.fixture);
            expect(testMinDateModel).not.toEqual(dateIOService.disabledDates.minDate);

            // should handle empty string
            testComponent.minDate = '';
            renderFixture(context.fixture);
            expect(testMinDateModel).not.toEqual(dateIOService.disabledDates.minDate);
          });

          it('binds to the max attribute', () => {
            const testComponent = context.fixture.componentInstance;
            const [maxYear, maxMonth, maxDay] = testComponent.maxDate!.split('-').map(n => parseInt(n, 10));
            const testMaxDateModel = new DayModel(maxYear, maxMonth - 1, maxDay);
            expect(testMaxDateModel).toEqual(dateIOService.disabledDates.maxDate);

            // should handle null input
            testComponent.maxDate = null;
            renderFixture(context.fixture);
            expect(testMaxDateModel).not.toEqual(dateIOService.disabledDates.maxDate);

            // should handle undefined
            testComponent.maxDate = undefined;
            renderFixture(context.fixture);
            expect(testMaxDateModel).not.toEqual(dateIOService.disabledDates.maxDate);

            // should handle empty string
            testComponent.maxDate = '';
            renderFixture(context.fixture);
            expect(testMaxDateModel).not.toEqual(dateIOService.disabledDates.maxDate);
          });
        });
      });

      describe('Datepicker with ngModel', () => {
        let fixture: ComponentFixture<TestComponentWithNgModel>;
        let dateContainerDebugElement: DebugElement;
        let dateInputDebugElement: DebugElement;

        beforeEach(() => {
          TestBed.configureTestingModule({
            imports: [FormsModule, ClrFormsModule],
            providers: [NgControlService],
            declarations: [TestComponentWithNgModel],
          });

          vi.spyOn(TestBed.inject(NgControlService), 'addControl').mockImplementation(() => undefined);

          fixture = TestBed.createComponent(TestComponentWithNgModel);
          renderFixture(fixture);

          dateContainerDebugElement = fixture.debugElement.query(By.directive(ClrDateContainer));
          dateInputDebugElement = fixture.debugElement.query(By.directive(ClrDateInput));
          dateNavigationService = dateContainerDebugElement.injector.get(DateNavigationService);
        });

        it('should set control on NgControlService', async () => {
          expect(TestBed.inject(NgControlService).addControl).toHaveBeenCalled();
        });

        it('updates the selectedDay when the app changes the ngModel value', async () => {
          fixture.componentInstance.dateValue = '01/02/2015';

          renderFixture(fixture);
          await delay();

          expect(dateInputDebugElement.nativeElement.value).toBe('01/02/2015');
          expect(dateNavigationService.selectedDay).toEqual(new DayModel(2015, 0, 2));

          fixture.componentInstance.dateValue = '05/05/2015';

          renderFixture(fixture);
          await delay();

          expect(dateInputDebugElement.nativeElement.value).toBe('05/05/2015');
          expect(dateNavigationService.selectedDay).toEqual(new DayModel(2015, 4, 5));
        });

        it('updates the model and the input element when selectedDay updated notification is received', () => {
          expect(fixture.componentInstance.dateValue).toBeUndefined();

          dateNavigationService.notifySelectedDayChanged(new DayModel(2015, 1, 1));

          renderFixture(fixture);

          expect(dateInputDebugElement.nativeElement.value).toBe('02/01/2015');
          expect(fixture.componentInstance.dateValue).toBe('02/01/2015');
        });

        it('allows you to reset the model', async () => {
          fixture.componentInstance.dateValue = '01/02/2015';
          renderFixture(fixture);
          await delay();

          expect(dateInputDebugElement.nativeElement.value).toBe('01/02/2015');
          expect(dateNavigationService.selectedDay).toEqual(new DayModel(2015, 0, 2));

          fixture.nativeElement.querySelector('#reset').click();
          renderFixture(fixture);
          await delay();

          expect(dateInputDebugElement.nativeElement.value).toBe('');
          expect(dateNavigationService.selectedDay).toEqual(null);

          fixture.componentInstance.dateValue = '01/02/2015';
          renderFixture(fixture);
          await delay();

          expect(dateInputDebugElement.nativeElement.value).toBe('01/02/2015');
          expect(dateNavigationService.selectedDay).toEqual(new DayModel(2015, 0, 2));
        });

        it('updates the model and the selectedDay when the changes the input field', async () => {
          await fixture.whenStable();
          dateInputDebugElement.nativeElement.value = '01/02/2015';
          dateInputDebugElement.nativeElement.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));

          renderFixture(fixture);
          await delay();

          expect(dateNavigationService.selectedDay).toEqual(new DayModel(2015, 0, 2));
        });
      });

      describe('Mobile Datepicker with Reactive Forms', () => {
        let context: TestContext<ClrDateInput, TestComponentWithReactiveForms>;
        beforeEach(() => {
          TestBed.configureTestingModule({
            imports: [ReactiveFormsModule, ClrFormsModule],
            declarations: [TestComponentWithReactiveForms],
            providers: [ViewManagerService],
          });

          TestBed.overrideComponent(ClrDateContainer, {
            set: {
              providers: [{ provide: DatepickerEnabledService, useClass: MockDatepickerEnabledService }],
            },
          });

          context = helpers.create<ClrDateInput, TestComponentWithReactiveForms>(
            ClrDateInput,
            TestComponentWithReactiveForms,
            DATEPICKER_PROVIDERS
          );

          datepickerFocusService = context.fixture.debugElement.injector.get(DatepickerFocusService);
          enabledService = context.fixture.debugElement
            .query(By.directive(ClrDateContainer))
            .injector.get(DatepickerEnabledService) as MockDatepickerEnabledService;
        });

        it("date doesn't get deleted when setting it on mobile with a control attached", () => {
          const input: HTMLInputElement = context.fixture.nativeElement.querySelector('input');
          enabledService.fakeIsEnabled = false;
          datepickerFocusService.focusInput(input);
          context.detectChanges();

          input.value = '1997-06-22';
          input.dispatchEvent(new Event('change'));
          expect(input.value).not.toBe('');
        });
      });

      describe('Datepicker with Reactive Forms', () => {
        let fixture: ComponentFixture<TestComponentWithReactiveForms>;

        let dateContainerDebugElement: DebugElement;
        let dateInputDebugElement: DebugElement;

        beforeEach(() => {
          TestBed.configureTestingModule({
            imports: [ReactiveFormsModule, ClrFormsModule],
            providers: [NgControlService],
            declarations: [TestComponentWithReactiveForms],
          });

          vi.spyOn(TestBed.inject(NgControlService), 'addControl').mockImplementation(() => undefined);

          fixture = TestBed.createComponent(TestComponentWithReactiveForms);
          renderFixture(fixture);

          dateContainerDebugElement = fixture.debugElement.query(By.directive(ClrDateContainer));
          dateInputDebugElement = fixture.debugElement.query(By.directive(ClrDateInput));
          dateNavigationService = dateContainerDebugElement.injector.get(DateNavigationService);
          dateFormControlService = dateContainerDebugElement.injector.get(DateFormControlService);
        });

        it('should set control on NgControlService', async () => {
          expect(TestBed.inject(NgControlService).addControl).toHaveBeenCalled();
        });

        it('initializes the input and the selected day with the value set by the user', () => {
          expect(fixture.componentInstance.testForm.get('date')!.value).not.toBeNull();

          expect(dateInputDebugElement.nativeElement.value).toBe(fixture.componentInstance.dateInput);
          expect(dateNavigationService.selectedDay!.year).toBe(2015);
          expect(dateNavigationService.selectedDay!.month).toBe(0);
          expect(dateNavigationService.selectedDay!.date).toBe(1);
        });

        it('updates the input and the selected day when the value is updated by the user', () => {
          fixture.componentInstance.testForm.setValue({ date: '05/05/2018' });

          expect(dateInputDebugElement.nativeElement.value).toBe('05/05/2018');
          expect(dateNavigationService.selectedDay!.year).toBe(2018);
          expect(dateNavigationService.selectedDay!.month).toBe(4);
          expect(dateNavigationService.selectedDay!.date).toBe(5);
        });

        it('outputs the date when the user manually changes the date', () => {
          const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
          let date: Date = fixture.componentInstance.dateOutput;

          expect(date).toBeUndefined();
          inputEl.value = '01/01/2012';
          inputEl.dispatchEvent(new Event('change'));
          renderFixture(fixture);

          date = fixture.componentInstance.dateOutput;

          expect(date.getFullYear()).toBe(2012);
          expect(date.getMonth()).toBe(0);
          expect(date.getDate()).toBe(1);

          inputEl.value = '01/01/201';
          inputEl.dispatchEvent(new Event('change'));
          renderFixture(fixture);

          date = fixture.componentInstance.dateOutput;

          expect(date).toBeNull();
        });

        it('marks the form as touched when the markAsTouched event is received', () => {
          const date = fixture.componentInstance.testForm.get('date')!;
          expect(date.touched).toBe(false);

          dateFormControlService.markAsTouched();

          expect(date.touched).toBe(true);
        });

        it('marks the form as dirty when the markAsDirty event is received', () => {
          const date = fixture.componentInstance.testForm.get('date')!;
          expect(date.dirty).toBe(false);

          dateFormControlService.markAsDirty();

          expect(date.dirty).toBe(true);
        });
      });

      describe('Datepicker with Template Driven Forms', () => {
        let fixture: ComponentFixture<TestComponentWithTemplateDrivenForms>;
        let dateContainerDebugElement: DebugElement;

        beforeEach(() => {
          TestBed.configureTestingModule({
            imports: [FormsModule, ClrFormsModule],
            providers: [NgControlService],
            declarations: [TestComponentWithTemplateDrivenForms],
          });

          vi.spyOn(TestBed.inject(NgControlService), 'addControl').mockImplementation(() => undefined);

          fixture = TestBed.createComponent(TestComponentWithTemplateDrivenForms);
          renderFixture(fixture);

          dateContainerDebugElement = fixture.debugElement.query(By.directive(ClrDateContainer));
          dateFormControlService = dateContainerDebugElement.injector.get(DateFormControlService);
        });

        it('should set control on NgControlService', async () => {
          expect(TestBed.inject(NgControlService).addControl).toHaveBeenCalled();
        });

        it('marks the form as touched when the markAsTouched event is received', async () => {
          await fixture.whenStable();
          const form = fixture.componentInstance.templateForm.form;
          expect(form.get('date')!.touched).toBe(false);

          dateFormControlService.markAsTouched();

          renderFixture(fixture);
          expect(form.get('date')!.touched).toBe(true);
        });

        it('marks the form as dirty when the markAsDirty event is received', async () => {
          await fixture.whenStable();
          const form = fixture.componentInstance.templateForm.form;
          expect(form.get('date')!.dirty).toBe(false);

          dateFormControlService.markAsDirty();

          renderFixture(fixture);
          expect(form.get('date')!.dirty).toBe(true);
        });

        it('outputs the date when the user manually changes the date', () => {
          const inputEl: HTMLInputElement = fixture.nativeElement.querySelector('input');
          let date: Date = fixture.componentInstance.dateOutput;

          expect(date).toBeUndefined();
          inputEl.value = '01/01/2012';
          inputEl.dispatchEvent(new Event('change'));
          renderFixture(fixture);

          date = fixture.componentInstance.dateOutput;

          expect(date.getFullYear()).toBe(2012);
          expect(date.getMonth()).toBe(0);
          expect(date.getDate()).toBe(1);

          inputEl.value = '01/01/201';
          inputEl.dispatchEvent(new Event('change'));
          renderFixture(fixture);

          date = fixture.componentInstance.dateOutput;

          expect(date).toBeNull();
        });
      });

      describe('Datepicker with clrDate', () => {
        let fixture: ComponentFixture<TestComponentWithClrDate>;
        let dateContainerDebugElement: DebugElement;
        let dateInputDebugElement: DebugElement;

        beforeEach(() => {
          TestBed.configureTestingModule({
            imports: [FormsModule, ClrFormsModule],
            providers: [NgControlService],
            declarations: [TestComponentWithClrDate],
          });

          vi.spyOn(TestBed.inject(NgControlService), 'addControl').mockImplementation(() => undefined);

          fixture = TestBed.createComponent(TestComponentWithClrDate);
          renderFixture(fixture);

          dateContainerDebugElement = fixture.debugElement.query(By.directive(ClrDateContainer));
          dateInputDebugElement = fixture.debugElement.query(By.directive(ClrDateInput));
          dateNavigationService = dateContainerDebugElement.injector.get(DateNavigationService);
        });

        it('should not set control on NgControlService', async () => {
          expect(TestBed.inject(NgControlService).addControl).not.toHaveBeenCalled();
        });

        it('when disabled is true there must be attribute attached to the input', () => {
          fixture.componentInstance.disabled = true;
          renderFixture(fixture);
          const datePicker = fixture.nativeElement.querySelector('input');
          expect(datePicker.getAttribute('disabled')).not.toBeNull();

          // make sure that it won't stay and trick the styles
          fixture.componentInstance.disabled = false;
          renderFixture(fixture);
          expect(datePicker.getAttribute('disabled')).toBeNull();
        });

        it('supports a clrDate Input', () => {
          const date: Date = new Date();

          fixture.componentInstance.date = date;

          renderFixture(fixture);

          expect(dateNavigationService.selectedDay!.year).toBe(date.getFullYear());
          expect(dateNavigationService.selectedDay!.month).toBe(date.getMonth());
          expect(dateNavigationService.selectedDay!.date).toBe(date.getDate());

          // Change the Date
          fixture.componentInstance.date = new Date(2015, 1, 1);

          renderFixture(fixture);

          expect(dateNavigationService.selectedDay!.year).toBe(2015);
          expect(dateNavigationService.selectedDay!.month).toBe(1);
          expect(dateNavigationService.selectedDay!.date).toBe(1);
        });

        it('clears the date when null is bound to clrDate', () => {
          fixture.componentInstance.date = new Date(2015, 1, 1);
          renderFixture(fixture);

          fixture.componentInstance.date = null;
          renderFixture(fixture);

          expect(dateNavigationService.selectedDay).toBeNull();
          expect(fixture.nativeElement.querySelector('input').value).toBe('');
        });

        it('emits the output date correctly if using clarity datepicker', () => {
          expect(fixture.componentInstance.date).toBeUndefined();

          const date = new Date();
          dateNavigationService.notifySelectedDayChanged(
            new DayModel(date.getFullYear(), date.getMonth(), date.getDate())
          );
          renderFixture(fixture);

          expect(fixture.componentInstance.date!.getFullYear()).toBe(date.getFullYear());
          expect(fixture.componentInstance.date!.getMonth()).toBe(date.getMonth());
          expect(fixture.componentInstance.date!.getDate()).toBe(date.getDate());
        });

        it('emits the output date correctly if using native datepicker', () => {
          expect(fixture.componentInstance.date).toBeUndefined();

          dateInputDebugElement.nativeElement.value = '02/19/2015';
          dateInputDebugElement.nativeElement.dispatchEvent(new Event('change'));

          expect(fixture.componentInstance.date!.getFullYear()).toBe(2015);
          expect(fixture.componentInstance.date!.getMonth()).toBe(1);
          expect(fixture.componentInstance.date!.getDate()).toBe(19);
        });

        it('outputs the date appropriately when switching between user updates and programmatic updates', () => {
          expect(fixture.componentInstance.date).toBeUndefined();

          dateNavigationService.notifySelectedDayChanged(new DayModel(2015, 1, 1));
          renderFixture(fixture);
          expect(fixture.componentInstance.date!.getFullYear()).toBe(2015);

          fixture.componentInstance.date = new Date(2019, 1, 1);
          renderFixture(fixture);
          expect(fixture.componentInstance.date.getFullYear()).toBe(2019);

          dateNavigationService.notifySelectedDayChanged(new DayModel(2015, 1, 1));
          renderFixture(fixture);
          expect(fixture.componentInstance.date.getFullYear()).toBe(2015);
        });

        it('emits the date when the user changes the input', () => {
          dateInputDebugElement.nativeElement.value = '01/02/2015';
          dateInputDebugElement.nativeElement.dispatchEvent(new Event('change'));

          renderFixture(fixture);

          expect(fixture.componentInstance.date!.getFullYear()).toBe(2015);
          expect(fixture.componentInstance.date!.getMonth()).toBe(0);
          expect(fixture.componentInstance.date!.getDate()).toBe(2);

          dateInputDebugElement.nativeElement.value = '01/02/201';
          dateInputDebugElement.nativeElement.dispatchEvent(new Event('change'));

          renderFixture(fixture);

          expect(fixture.componentInstance.date).toBeNull();
        });

        it('preserves input value from user when date is invalid', () => {
          dateInputDebugElement.nativeElement.value = '01/02/201';
          dateInputDebugElement.nativeElement.dispatchEvent(new Event('change'));
          renderFixture(fixture);

          expect(fixture.componentInstance.date).toBe(null);
          expect(dateInputDebugElement.nativeElement.value).toBe('01/02/201');
        });

        it('updates the HTML input with value from clrDate input', () => {
          expect(fixture.componentInstance.date).toBeUndefined();
          renderFixture(fixture);
          expect(dateInputDebugElement.nativeElement.value).toBe('');

          fixture.componentInstance.date = new Date(2019, 2, 1);
          renderFixture(fixture);
          expect(dateInputDebugElement.nativeElement.value).toBe('03/01/2019');

          fixture.componentInstance.date = null;
          renderFixture(fixture);
          expect(dateInputDebugElement.nativeElement.value).toBe('');
        });
      });
    });
  });
});

@Component({
  template: `
    <input
      class="test-class clr-col-12 clr-col-md-8"
      type="date"
      [min]="minDate"
      [max]="maxDate"
      clrDate
      (clrDateChange)="dateChanged($event)"
    />
  `,
  providers: [FormsFocusService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {
  date!: Date;
  minDate: string | null | undefined = '2019-11-15';
  maxDate: string | null | undefined = '2019-11-20';
  dateChanged(date: Date) {
    this.date = date;
  }
}

@Component({
  template: `
    <input type="date" clrDate [(ngModel)]="dateValue" #picker="ngModel" />
    <button id="reset" (click)="picker.reset()">Reset</button>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponentWithNgModel {
  dateValue!: string;

  @ViewChild(ClrDateInput) dateInputInstance!: ClrDateInput;
}

@Component({
  template: `<input type="date" [(clrDate)]="date" [disabled]="disabled" />`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponentWithClrDate {
  date: Date | null | undefined;
  disabled = false;
}

@Component({
  template: `
    <form [formGroup]="testForm">
      <input id="dateControl" type="date" clrDate (clrDateChange)="dateChanged($event)" formControlName="date" />
    </form>
  `,
  providers: [FormsFocusService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponentWithReactiveForms {
  dateInput = '01/01/2015';
  testForm = new FormGroup({ date: new FormControl(this.dateInput) });

  dateOutput!: Date;

  dateChanged(date: Date) {
    this.dateOutput = date;
  }
}

@Component({
  template: `
    <form #templateForm="ngForm">
      <input type="date" clrDate (clrDateChange)="dateChanged($event)" [(ngModel)]="dateInput" name="date" />
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponentWithTemplateDrivenForms {
  @ViewChild('templateForm') templateForm!: NgForm;
  dateInput = '01/01/2015';
  dateOutput!: Date;

  dateChanged(date: Date) {
    this.dateOutput = date;
  }
}
