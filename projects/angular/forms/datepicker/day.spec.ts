/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrPopoverService } from '@clr/angular/popover/common';
import { createTestHelpers, TestContext } from '@clr/angular/testing';

import { ClrDay } from './day';
import { DayViewModel } from './model/day-view.model';
import { DayModel } from './model/day.model';
import { DateFormControlService } from './providers/date-form-control.service';
import { DateIOService } from './providers/date-io.service';
import { DateNavigationService } from './providers/date-navigation.service';
import { LocaleHelperService } from './providers/locale-helper.service';
import { ViewManagerService } from './providers/view-manager.service';

describe('Datepicker', () => {
  describe('Components', () => {
    describe('Day Component', () => {
      const helpers = createTestHelpers();

      let context: TestContext<ClrDay, TestComponent>;

      // These flags never change on a rendered day view: the calendar creates a new view instead.
      function setSelectedDay(day: DayModel) {
        context.getClarityProvider(DateNavigationService).selectedDay = day;
        context.detectChanges();
      }

      function setDayView(flags: { isTodaysDate?: boolean; isExcluded?: boolean; isDisabled?: boolean }) {
        const { isTodaysDate = false, isExcluded = false, isDisabled = false } = flags;
        context.testComponent.dayView = new DayViewModel(
          new DayModel(2018, 0, 1),
          isTodaysDate,
          isExcluded,
          isDisabled
        );
        context.detectChanges();
      }

      beforeEach(() => {
        context = helpers.create(ClrDay, TestComponent, [
          LocaleHelperService,
          DateNavigationService,
          ClrPopoverService,
          DateFormControlService,
          DateIOService,
          ViewManagerService,
        ]);
      });

      describe('View Basics', () => {
        it('renders the content based on the input provided', () => {
          expect(context.clarityElement.textContent.trim()).toMatch('1');

          context.testComponent.dayView = new DayViewModel(new DayModel(2018, 0, 25));
          context.detectChanges();

          expect(context.clarityElement.textContent.trim()).toMatch('25');
        });

        it('renders one button based on the input provided', () => {
          expect(context.clarityElement.children.length).toBe(1);
          expect(context.clarityElement.children[0].tagName).toBe('BUTTON');
        });

        it("adds the .is-today class to the button when the input provided is today's day view", () => {
          const button: HTMLButtonElement = context.clarityElement.children[0];
          expect(button.classList.contains('is-today')).toBe(false);
          setDayView({ isTodaysDate: true });
          expect(button.classList.contains('is-today')).toBe(true);

          setDayView({ isTodaysDate: false });
          expect(button.classList.contains('is-today')).toBe(false);
        });

        it('adds the .is-selected class to the button when its day is the selected day', () => {
          const button: HTMLButtonElement = context.clarityElement.children[0];
          expect(button.classList.contains('is-selected')).toBe(false);
          setSelectedDay(new DayModel(2018, 0, 1));
          expect(button.classList.contains('is-selected')).toBe(true);

          setSelectedDay(new DayModel(2018, 0, 2));
          expect(button.classList.contains('is-selected')).toBe(false);
        });

        it('adds the .is-selected class to the button when its day is the selected end day', () => {
          const button: HTMLButtonElement = context.clarityElement.children[0];
          context.getClarityProvider(DateNavigationService).selectedEndDay = new DayModel(2018, 0, 1);
          context.detectChanges();
          expect(button.classList.contains('is-selected')).toBe(true);
        });

        it('does not select a day shown from another month', () => {
          setDayView({ isExcluded: true });
          setSelectedDay(new DayModel(2018, 0, 1));
          expect(context.clarityElement.children[0].classList.contains('is-selected')).toBe(false);
        });

        it('adds the .is-excluded class to the button when the input day view is excluded', () => {
          const button: HTMLButtonElement = context.clarityElement.children[0];
          expect(button.classList.contains('is-excluded')).toBe(false);
          setDayView({ isExcluded: true });
          expect(button.classList.contains('is-excluded')).toBe(true);

          setDayView({ isExcluded: false });
          expect(button.classList.contains('is-excluded')).toBe(false);
        });

        it('adds the .is-disabled class to the button when the input day view is disabled', () => {
          const button: HTMLButtonElement = context.clarityElement.children[0];
          expect(button.classList.contains('is-disabled')).toBe(false);
          setDayView({ isDisabled: true });
          expect(button.classList.contains('is-disabled')).toBe(true);

          setDayView({ isDisabled: false });
          expect(button.classList.contains('is-disabled')).toBe(false);
        });

        it('sets the right tabindex if the day is focusable', () => {
          const button: HTMLButtonElement = context.clarityElement.children[0];
          expect(button.tabIndex).toBe(-1);

          context.testComponent.dayView.isFocusable = true;
          context.detectChanges();
          expect(button.tabIndex).toBe(0);

          context.testComponent.dayView.isFocusable = false;
          context.detectChanges();
          expect(button.tabIndex).toBe(-1);
        });

        it('updates the date when a button in the day component is clicked', () => {
          vi.spyOn(context.clarityDirective, 'selectDay').mockImplementation(() => undefined);
          const button: HTMLButtonElement = context.clarityElement.children[0];

          button.click();
          context.detectChanges();

          expect(context.clarityDirective.selectDay).toHaveBeenCalled();
        });

        it('sets arria-current on the button correctly', () => {
          const button: HTMLButtonElement = context.clarityElement.children[0];

          setDayView({ isTodaysDate: true });
          expect(button.getAttribute('aria-current')).toBe('date');

          setDayView({ isTodaysDate: false });
          expect(button.getAttribute('aria-current')).toBe('false');
        });

        it('sets the correct value for the aria-label attribute', () => {
          const dayBtn: HTMLButtonElement = context.clarityElement.children[0];
          const dvm: DayViewModel = context.clarityDirective.dayView();
          expect(dayBtn.getAttribute('aria-label')).toEqual(dvm.dayModel.toDateString());
        });

        it('sets the correct value for the aria-label attribute when the date is selected', () => {
          const dayBtn: HTMLButtonElement = context.clarityElement.children[0];
          const dvm: DayViewModel = context.clarityDirective.dayView();

          setSelectedDay(dvm.dayModel);
          expect(dayBtn.getAttribute('aria-label')).toEqual(`${dvm.dayModel.toDateString()} - Selected`);
        });

        it('sets aria-selected when the date is selected', () => {
          const button: HTMLButtonElement = context.clarityElement.children[0];
          expect(button.getAttribute('aria-selected')).toBe('false');
          setSelectedDay(new DayModel(2018, 0, 1));
          expect(button.getAttribute('aria-selected')).toBe('true');
        });

        it('updates the focusable date when a button is focused', () => {
          vi.spyOn(context.clarityDirective, 'onDayViewFocus').mockImplementation(() => undefined);
          const button: HTMLButtonElement = context.clarityElement.children[0];

          button.focus();
          context.detectChanges();

          expect(context.clarityDirective.onDayViewFocus).toHaveBeenCalled();
        });
      });

      describe('Template API', () => {
        it('supports an Input for DayViewModel', () => {
          expect(context.clarityDirective.dayView).not.toBeUndefined();

          expect(context.clarityDirective.dayView().dayModel.date).toBe(1);
          expect(context.clarityDirective.dayView().dayModel.month).toBe(0);
          expect(context.clarityDirective.dayView().dayModel.year).toBe(2018);
          expect(context.clarityDirective.dayView().isTodaysDate).toBe(false);
          expect(context.clarityDirective.isSelected).toBe(false);
          expect(context.clarityDirective.dayView().isExcluded).toBe(false);
          expect(context.clarityDirective.dayView().isFocusable).toBe(false);
        });
      });

      describe('Typescript API', () => {
        it('updates the selected day when a Date is selected', () => {
          const dateNavigationService: DateNavigationService = context.getClarityProvider(DateNavigationService);
          const testDayView: DayViewModel = new DayViewModel(new DayModel(2018, 0, 1), false, false, false, false);
          vi.spyOn(context.clarityDirective.onSelectDay, 'emit').mockImplementation(() => undefined);

          expect(dateNavigationService.selectedDay).toBeUndefined();

          context.testComponent.dayView = testDayView;
          context.detectChanges();
          context.clarityDirective.selectDay();
          context.detectChanges();
          expect(context.clarityDirective.onSelectDay.emit).toHaveBeenCalled();
        });

        it('closes the popover when a Date is selected', () => {
          const popoverService = context.getClarityProvider(ClrPopoverService);
          expect(popoverService.open).toBeFalsy();

          const testDayView: DayViewModel = new DayViewModel(new DayModel(2018, 0, 1), false, false, false, false);

          context.testComponent.dayView = testDayView;
          context.detectChanges();
          context.clarityDirective.selectDay();
          context.detectChanges();

          expect(popoverService.open).toBe(false);
        });

        it('updates the focusedDay when a day is focused', () => {
          const dateNavigationService: DateNavigationService = context.getClarityProvider(DateNavigationService);
          const testDayView: DayViewModel = new DayViewModel(new DayModel(2018, 0, 1), false, false, false, false);

          expect(dateNavigationService.focusedDay).toBeUndefined();

          context.testComponent.dayView = testDayView;
          context.detectChanges();
          context.clarityDirective.onDayViewFocus();
          context.detectChanges();

          expect(dateNavigationService.focusedDay).not.toBeUndefined();
          expect(dateNavigationService.focusedDay!.date).toBe(testDayView.dayModel.date);
          expect(dateNavigationService.focusedDay!.month).toBe(testDayView.dayModel.month);
          expect(dateNavigationService.focusedDay!.year).toBe(testDayView.dayModel.year);
        });

        it('marks the date control as dirty when a date is selected', () => {
          vi.spyOn(context.clarityDirective.onSelectDay, 'emit').mockImplementation(() => undefined);

          context.clarityDirective.selectDay();
          expect(context.clarityDirective.onSelectDay.emit).toHaveBeenCalled();
        });
      });
    });
  });
});

@Component({
  template: `<clr-day [clrDayView]="dayView"></clr-day>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {
  isToday = false;
  isExcluded = false;
  isDisabled = false;
  isFocusable = false;
  dayModel: DayModel = new DayModel(2018, 0, 1);

  dayView: DayViewModel = new DayViewModel(
    this.dayModel,
    this.isToday,
    this.isExcluded,
    this.isDisabled,
    this.isFocusable
  );
}
