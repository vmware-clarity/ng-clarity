/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrPopoverService } from '@clr/angular/popover/common';
import { createTestHelpers, TestContext } from '@clr/angular/testing';
import { ClrCommonStringsService, Keys } from '@clr/angular/utils';

import { DateNavigationService } from './providers/date-navigation.service';
import { DatepickerFocusService } from './providers/datepicker-focus.service';
import { LocaleHelperService } from './providers/locale-helper.service';
import { ViewManagerService } from './providers/view-manager.service';
import { ClrYearpicker } from './yearpicker';

describe('Datepicker', () => {
  describe('Components', () => {
    describe('Yearpicker Component', () => {
      const helpers = createTestHelpers();

      let context: TestContext<ClrYearpicker, TestComponent>;
      let dateNavigationService: DateNavigationService;
      const selectedYear = 2003;

      function initializeCalendar(selYear: number) {
        dateNavigationService = new DateNavigationService();
        dateNavigationService.initializeCalendar();
        dateNavigationService.changeYear(selYear);
      }

      describe('View Basics', () => {
        beforeEach(() => {
          initializeCalendar(selectedYear);

          context = helpers.create(ClrYearpicker, TestComponent, [
            ViewManagerService,
            DatepickerFocusService,
            ClrPopoverService,
            { provide: DateNavigationService, useValue: dateNavigationService },
            LocaleHelperService,
            ClrCommonStringsService,
          ]);
        });

        it('renders the year range', () => {
          const years: HTMLButtonElement[] = context.clarityElement.querySelectorAll('.year');
          expect(years).not.toBeNull();
          expect(years.length).toBe(10);

          for (let i = 0; i < 10; i++) {
            expect(years[i].textContent).toMatch(`${2000 + i}`);
          }
        });

        it('calls to navigate to the previous decade', () => {
          vi.spyOn(context.clarityDirective, 'previousDecade').mockImplementation(() => undefined);
          const switchers: HTMLElement = context.clarityElement.querySelector('.year-switchers');
          const button = switchers.children[0] as HTMLButtonElement;

          button.click();
          context.detectChanges();

          expect(context.clarityDirective.previousDecade).toHaveBeenCalled();
        });

        it('calls to navigate to the current decade', () => {
          vi.spyOn(context.clarityDirective, 'currentDecade').mockImplementation(() => undefined);
          const switchers: HTMLElement = context.clarityElement.querySelector('.year-switchers');
          const button = switchers.children[1] as HTMLButtonElement;

          button.click();
          context.detectChanges();

          expect(context.clarityDirective.currentDecade).toHaveBeenCalled();
        });

        it('calls to navigate to the next decade', () => {
          vi.spyOn(context.clarityDirective, 'nextDecade').mockImplementation(() => undefined);
          const switchers: HTMLElement = context.clarityElement.querySelector('.year-switchers');
          const button = switchers.children[2] as HTMLButtonElement;

          button.click();
          context.detectChanges();

          expect(context.clarityDirective.nextDecade).toHaveBeenCalled();
        });

        it('updates the year when a year button is clicked', () => {
          vi.spyOn(context.clarityDirective, 'changeYear').mockImplementation(() => undefined);
          const years: HTMLButtonElement[] = context.clarityElement.querySelectorAll('.year');

          for (const year of years) {
            year.click();
            context.detectChanges();
            expect(context.clarityDirective.changeYear).toHaveBeenCalled();
          }
        });

        it('adds a .yearpicker class on the host', () => {
          expect(context.clarityElement.classList.contains('yearpicker')).toBe(true);
        });

        it('has the correct aria-label for the previousDecade button', () => {
          const switchers: HTMLElement = context.clarityElement.querySelector('.year-switchers');
          const previousDecadeBtn = switchers.children[0] as HTMLButtonElement;
          expect(previousDecadeBtn.getAttribute('aria-label')).toEqual('Previous decade');
        });

        it('has the correct aria-label for the currentDecade button', () => {
          const switchers: HTMLElement = context.clarityElement.querySelector('.year-switchers');
          const currentDecadeBtn = switchers.children[1] as HTMLButtonElement;
          expect(currentDecadeBtn.getAttribute('aria-label')).toEqual('Current decade');
        });

        it('has the correct aria-label for the nextDecade button', () => {
          const switchers: HTMLElement = context.clarityElement.querySelector('.year-switchers');
          const nextDecadeBtn = switchers.children[2] as HTMLButtonElement;
          expect(nextDecadeBtn.getAttribute('aria-label')).toEqual('Next decade');
        });

        it('updates the tab indices correctly', () => {
          const buttons: HTMLButtonElement[] = context.clarityElement.querySelectorAll('.year');

          expect(buttons[3].tabIndex).toBe(0);

          context.clarityElement.dispatchEvent(new KeyboardEvent('keydown', { key: Keys.ArrowDown }));
          context.detectChanges();

          expect(buttons[3].tabIndex).toBe(-1);
          expect(buttons[5].tabIndex).toBe(0);

          context.clarityElement.dispatchEvent(new KeyboardEvent('keydown', { key: Keys.ArrowUp }));
          context.detectChanges();

          expect(buttons[5].tabIndex).toBe(-1);
          expect(buttons[3].tabIndex).toBe(0);

          context.clarityElement.dispatchEvent(new KeyboardEvent('keydown', { key: Keys.ArrowRight }));
          context.detectChanges();

          expect(buttons[3].tabIndex).toBe(-1);
          expect(buttons[4].tabIndex).toBe(0);

          context.clarityElement.dispatchEvent(new KeyboardEvent('keydown', { key: Keys.ArrowLeft }));
          context.detectChanges();

          expect(buttons[4].tabIndex).toBe(-1);
          expect(buttons[3].tabIndex).toBe(0);
        });
      });

      describe('Typescript API', () => {
        beforeEach(() => {
          initializeCalendar(selectedYear);

          context = helpers.create(ClrYearpicker, TestComponent, [
            ViewManagerService,
            DatepickerFocusService,
            ClrPopoverService,
            { provide: DateNavigationService, useValue: dateNavigationService },
            LocaleHelperService,
            ClrCommonStringsService,
          ]);
        });

        it('has access to the calendar year', () => {
          expect(context.clarityDirective.calendarYear).toBe(selectedYear);
        });

        it('generates a YearRangeModel based on the selected year on initialization', () => {
          const testArr: number[] = [2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009];
          expect(context.clarityDirective.yearRangeModel()).not.toBeNull();
          expect(context.clarityDirective.yearRangeModel().yearRange.length).toBe(10);

          expect(context.clarityDirective.yearRangeModel().yearRange).toEqual(testArr);
        });

        it('updates the year range model when moving to the previous decade', () => {
          expect(context.clarityDirective.yearRangeModel().inRange(selectedYear)).toBe(true);

          context.clarityDirective.previousDecade();

          expect(context.clarityDirective.yearRangeModel().inRange(selectedYear)).toBe(false);
          expect(context.clarityDirective.yearRangeModel().inRange(selectedYear - 10)).toBe(true);
        });

        it('updates the year range model when moving to the next decade', () => {
          expect(context.clarityDirective.yearRangeModel().inRange(selectedYear)).toBe(true);

          context.clarityDirective.nextDecade();

          expect(context.clarityDirective.yearRangeModel().inRange(selectedYear)).toBe(false);
          expect(context.clarityDirective.yearRangeModel().inRange(selectedYear + 10)).toBe(true);
        });

        it('updates the year range model when moving to the current decade', () => {
          expect(context.clarityDirective.yearRangeModel().inRange(selectedYear)).toBe(true);

          context.clarityDirective.currentDecade();

          expect(context.clarityDirective.yearRangeModel().inRange(selectedYear)).toBe(false);
          expect(context.clarityDirective.yearRangeModel().inRange(new Date().getFullYear())).toBe(true);
        });

        it('does not regenerate the year range when its on the current decade', () => {
          // Move to the current decade
          context.clarityDirective.currentDecade();
          expect(context.clarityDirective.yearRangeModel().inRange(new Date().getFullYear())).toBe(true);

          // Move again and check
          vi.spyOn(context.clarityDirective.yearRangeModel(), 'currentDecade').mockReturnThis();
          context.clarityDirective.currentDecade();
          expect(context.clarityDirective.yearRangeModel().currentDecade).not.toHaveBeenCalled();
        });

        it('gets the correct tab indices on initialization', () => {
          const years: number[] = context.clarityDirective.yearRangeModel().yearRange;

          for (const year of years) {
            if (year === selectedYear) {
              expect(context.clarityDirective.getTabIndex(year)).toBe(0);
            } else {
              expect(context.clarityDirective.getTabIndex(year)).toBe(-1);
            }
          }
        });

        it('changes view to day picker when changeYear is called', () => {
          const viewManagerService: ViewManagerService = context.getClarityProvider(ViewManagerService);

          viewManagerService.changeToYearView();
          expect(viewManagerService.isYearView).toBe(true);

          context.clarityDirective.changeYear(2015);

          expect(viewManagerService.isYearView).toBe(false);
          expect(viewManagerService.isDayView).toBe(true);
        });

        it('updates year value in the date navigation service', () => {
          const dateNavService: DateNavigationService = context.getClarityProvider(DateNavigationService);

          expect(dateNavService.displayedCalendar.year).toBe(selectedYear);

          context.clarityDirective.changeYear(2015);

          expect(dateNavService.displayedCalendar.year).toBe(2015);
        });
      });

      describe('Keyboard Navigation', () => {
        // Yearpicker Layout
        // 2000 | 2005
        // 2001 | 2006
        // 2002 | 2007
        // 2003 | 2008
        // 2004 | 2009

        function createYearPicker(selYear: number) {
          initializeCalendar(selYear);

          context = helpers.create(ClrYearpicker, TestComponent, [
            ViewManagerService,
            DatepickerFocusService,
            ClrPopoverService,
            { provide: DateNavigationService, useValue: dateNavigationService },
            LocaleHelperService,
            ClrCommonStringsService,
          ]);
        }

        it('handles up arrow', () => {
          createYearPicker(2010);

          // Boundary
          expect(context.clarityDirective.getTabIndex(2010)).toBe(0);
          expect(context.clarityDirective.yearRangeModel().inRange(2009)).toBe(false);

          for (let i = 2008; i >= 2000; i = i - 2) {
            context.clarityDirective.onKeyDown(new KeyboardEvent('keydown', { key: Keys.ArrowUp }));
            expect(context.clarityDirective.getTabIndex(i), 'Year ' + i + " doesn't have tabindex 0").toBe(0);
          }

          expect(context.clarityDirective.yearRangeModel().inRange(2010)).toBe(false);
        });

        it('handles down arrow', () => {
          createYearPicker(2009);

          // Boundary
          expect(context.clarityDirective.getTabIndex(2009)).toBe(0);
          expect(context.clarityDirective.yearRangeModel().inRange(2010)).toBe(false);

          for (let i = 2011; i <= 2019; i = i + 2) {
            context.clarityDirective.onKeyDown(new KeyboardEvent('keydown', { key: Keys.ArrowDown }));
            expect(context.clarityDirective.getTabIndex(i), 'Year ' + i + " doesn't have tabindex 0").toBe(0);
          }

          expect(context.clarityDirective.yearRangeModel().inRange(2010)).toBe(true);
        });

        it('handles right arrow', () => {
          createYearPicker(2008);
          expect(context.clarityDirective.getTabIndex(2008), "Year 2008 doesn't have tabindex 0").toBe(0);
          context.clarityDirective.onKeyDown(new KeyboardEvent('keydown', { key: Keys.ArrowRight }));
          expect(context.clarityDirective.getTabIndex(2009), "Year 2009 doesn't have tabindex 0").toBe(0);

          // Boundary
          expect(context.clarityDirective.yearRangeModel().inRange(2010)).toBe(false);
          context.clarityDirective.onKeyDown(new KeyboardEvent('keydown', { key: Keys.ArrowRight }));
          expect(context.clarityDirective.yearRangeModel().inRange(2010)).toBe(true);
          expect(context.clarityDirective.getTabIndex(2010), "Year 2010 doesn't have tabindex 0").toBe(0);
        });

        it('handles left arrow', () => {
          createYearPicker(2011);
          expect(context.clarityDirective.getTabIndex(2011), "Year 2011 doesn't have tabindex 0").toBe(0);
          context.clarityDirective.onKeyDown(new KeyboardEvent('keydown', { key: Keys.ArrowLeft }));
          expect(context.clarityDirective.getTabIndex(2010), "Year 2010 doesn't have tabindex 0").toBe(0);

          // Boundary
          expect(context.clarityDirective.yearRangeModel().inRange(2009)).toBe(false);
          context.clarityDirective.onKeyDown(new KeyboardEvent('keydown', { key: Keys.ArrowLeft }));
          expect(context.clarityDirective.yearRangeModel().inRange(2009)).toBe(true);
          expect(context.clarityDirective.getTabIndex(2009), "Year 2009 doesn't have tabindex 0").toBe(0);
        });
      });
    });
  });
});

@Component({
  template: `<clr-yearpicker></clr-yearpicker>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {}
