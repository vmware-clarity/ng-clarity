/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { registerLocaleData } from '@angular/common';
import localeDe from '@angular/common/locales/de';
import { ChangeDetectionStrategy, Component, LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import {
  ClrCommonFormsModule,
  ClrFormLayout,
  ControlClassService,
  ControlIdService,
  FormsFocusService,
  LayoutService,
  NgControlService,
} from '@clr/angular/forms/common';
import { ClrPopoverPosition, ClrPopoverService } from '@clr/angular/popover/common';
import { createTestHelpers, expectActiveElementToBe, TestContext } from '@clr/angular/testing';

import { ClrDateContainer } from './date-container';
import { ClrWeekday } from './enums/weekday.enum';
import { DayModel } from './model/day.model';
import { DateFormControlService } from './providers/date-form-control.service';
import { DateIOService } from './providers/date-io.service';
import { DateNavigationService } from './providers/date-navigation.service';
import { DatepickerEnabledService } from './providers/datepicker-enabled.service';
import { MockDatepickerEnabledService } from './providers/datepicker-enabled.service.mock';
import { LocaleHelperService } from './providers/locale-helper.service';
import { ViewManagerService } from './providers/view-manager.service';

registerLocaleData(localeDe);

const DATEPICKER_PROVIDERS: any[] = [
  ClrPopoverService,
  DateNavigationService,
  ViewManagerService,
  LocaleHelperService,
  ControlClassService,
  LayoutService,
  NgControlService,
  DateIOService,
  ControlIdService,
  DateFormControlService,
];

describe('Datepicker', () => {
  describe('Components', () => {
    describe('Date Container Component', () => {
      const helpers = createTestHelpers();

      let context: TestContext<ClrDateContainer, TestComponent>;
      let enabledService: MockDatepickerEnabledService;
      let dateFormControlService: DateFormControlService;
      let dateNavigationService: DateNavigationService;
      let popoverService: ClrPopoverService;
      let container: any;

      beforeEach(() => {
        TestBed.configureTestingModule({
          imports: [FormsModule, ClrCommonFormsModule],
        });
        TestBed.overrideComponent(ClrDateContainer, {
          set: {
            providers: [{ provide: DatepickerEnabledService, useClass: MockDatepickerEnabledService }],
          },
        });

        context = helpers.create(ClrDateContainer, TestComponent, DATEPICKER_PROVIDERS);

        enabledService = context.getClarityProvider(DatepickerEnabledService) as MockDatepickerEnabledService;
        dateFormControlService = context.getClarityProvider(DateFormControlService);
        popoverService = context.getClarityProvider(ClrPopoverService);
        dateNavigationService = context.getClarityProvider(DateNavigationService);
        container = context.clarityDirective;
      });

      function setValid(valid: boolean) {
        dateFormControlService.markAsTouched();
        container.control.control.value = valid ? valid : null;
        container.control.control.markAsDirty();
      }

      // @deprecated these tests refer to the old forms layout only and can be removed when its removed
      describe('View Basics', () => {
        beforeEach(() => {
          context.detectChanges();
        });

        afterEach(() => {
          // Close the popover to clear the DOM
          const viewManager = document.querySelector('clr-datepicker-view-manager');
          if (viewManager) {
            viewManager.remove();
          }
        });

        it('should returns focus to calendar when we close it', () => {
          const actionButton: HTMLButtonElement = context.clarityElement.querySelector('.clr-input-group-icon-action');
          actionButton.click();
          context.detectChanges();
          actionButton.click();
          context.detectChanges();
          expectActiveElementToBe(actionButton);
        });

        it('should not call focus when date-picker is not visible', () => {
          const actionButton: HTMLButtonElement = context.clarityElement.querySelector('.clr-input-group-icon-action');
          const actionButtonSpy = vi.spyOn(actionButton, 'focus').mockImplementation(() => undefined);
          const event = new KeyboardEvent('keyup', {
            key: 'Escape',
          });
          document.body.dispatchEvent(event);
          context.detectChanges();
          expect(vi.mocked(actionButtonSpy).mock.calls.length).toBe(0);
        });

        it('applies the clr-form-control class', () => {
          expect(context.clarityElement.className).toContain('clr-form-control');
        });

        it('renders the datepicker toggle button based on the enabled service', () => {
          expect(enabledService.isEnabled).toBe(true);
          expect(context.clarityElement.querySelector('.clr-input-group-icon-action')).not.toBeNull();

          enabledService.fakeIsEnabled = false;
          context.detectChanges();

          expect(context.clarityElement.querySelector('.clr-input-group-icon-action')).toBeNull();
        });

        it('clicking on the button toggles the datepicker popover', () => {
          const button: HTMLButtonElement = context.clarityElement.querySelector('.clr-input-group-icon-action');

          button.click();
          context.detectChanges();

          expect(context.clarityDirective.open).toEqual(true);
        });

        it('projects the date input', () => {
          context.detectChanges();
          expect(context.clarityElement.querySelector('input')).not.toBeNull();
        });

        it('shows the datepicker view manager when icon button is clicked', () => {
          expect(document.querySelector('clr-datepicker-view-manager')).toBeNull();

          const button: HTMLButtonElement = context.clarityElement.querySelector('.clr-input-group-icon-action');
          button.click();
          context.detectChanges();
          expect(document.querySelector('clr-datepicker-view-manager')).not.toBeNull();
        });

        it('tracks the disabled state', async () => {
          expect(context.clarityElement.className).not.toContain('clr-form-control-disabled');
          context.testComponent.disabled = true;
          context.detectChanges();
          // Have to wait for the whole control to settle or it doesn't track
          await context.fixture.whenStable();
          context.detectChanges();
          expect(context.clarityElement.className).toContain('clr-form-control-disabled');
        });

        it('should set disabled state when dateFormControlService.disabled is true', () => {
          dateFormControlService.disabled = true;
          context.detectChanges();
          expect(context.clarityElement.className).toContain('clr-form-control-disabled');
        });

        it('has an accessible title and aria-label on the calendar toggle button', async () => {
          const toggleButton: HTMLButtonElement = context.clarityElement.querySelector('.clr-input-group-icon-action');
          expect(toggleButton.title).toEqual('Choose date');
          expect(toggleButton.getAttribute('aria-label')).toEqual('Choose date');

          dateNavigationService.notifySelectedDayChanged(new DayModel(2022, 1, 1));
          context.detectChanges();

          expect(toggleButton.title).toEqual('Change date, 02/01/2022');
          expect(toggleButton.getAttribute('aria-label')).toEqual('Change date, 02/01/2022');
        });

        it('supports clrPosition option', () => {
          context.testComponent.position = ClrPopoverPosition.TOP_LEFT;
          context.detectChanges();
          expect(context.clarityDirective.popoverPosition).toEqual(ClrPopoverPosition.TOP_LEFT);
        });

        it('falls back to the default clrPosition for an invalid value', () => {
          context.testComponent.position = ClrPopoverPosition.TOP_LEFT;
          context.detectChanges();
          context.testComponent.position = 'invalid';
          context.detectChanges();
          expect(context.clarityDirective.popoverPosition).toEqual(ClrPopoverPosition.BOTTOM_LEFT);
        });

        it('should add/remove success icon and text', () => {
          /* valid */
          setValid(true);
          container.control.control.updateValueAndValidity();
          context.detectChanges();
          expect(context.clarityElement.querySelector('clr-control-success')).toBeTruthy();
          expect(context.clarityElement.querySelector('clr-icon[shape=success-standard]')).toBeTruthy();

          /* invalid */
          setValid(false);
          container.control.control.updateValueAndValidity();
          context.detectChanges();
          expect(context.clarityElement.querySelector('clr-control-success')).toBeNull();
          expect(context.clarityElement.querySelector('clr-icon[shape=success-standard]')).toBeNull();
        });
        it('autocomplete on input is set to off', () => {
          const input = context.clarityElement.querySelector('input');
          expect(input.getAttribute('autocomplete')).toEqual('off');
        });
      });

      describe('Typescript API', () => {
        it('marks the date control as touched when the datepicker popover is toggled', () => {
          vi.spyOn(dateFormControlService, 'markAsTouched').mockImplementation(() => undefined);
          popoverService.open = true;
          expect(dateFormControlService.markAsTouched).toHaveBeenCalled();
        });

        it('returns the classes to apply to the control', () => {
          expect(context.clarityDirective.controlClass()).toContain('clr-col-md-10');
          expect(context.clarityDirective.controlClass()).toContain('clr-col-12');
          expect(context.clarityDirective.controlClass()).not.toContain('clr-error');
          setValid(false);
          context.detectChanges();
          expect(context.clarityDirective.controlClass()).toContain('clr-error');
          const controlClassService = context.getClarityProvider(ControlClassService);
          const layoutService = context.getClarityProvider(LayoutService);
          layoutService.layout = ClrFormLayout.VERTICAL;
          setValid(true);
          container.control.control.updateValueAndValidity();
          context.detectChanges();
          expect(context.clarityDirective.controlClass()).not.toContain('clr-error');
          expect(context.clarityDirective.controlClass()).not.toContain('clr-col-md-10');
          controlClassService.className = 'clr-col-2';
          expect(context.clarityDirective.controlClass()).not.toContain('clr-col-md-10');
          expect(context.clarityDirective.controlClass()).toContain('clr-success');
        });
      });
    });

    describe('Date Container with firstDayOfWeek', () => {
      const helpers = createTestHelpers();

      let context: TestContext<ClrDateContainer, TestComponentWithFirstDay>;
      let localeHelperService: LocaleHelperService;

      beforeEach(() => {
        TestBed.configureTestingModule({
          imports: [FormsModule, ClrCommonFormsModule],
        });
        TestBed.overrideComponent(ClrDateContainer, {
          set: {
            providers: [{ provide: DatepickerEnabledService, useClass: MockDatepickerEnabledService }],
          },
        });

        context = helpers.create(ClrDateContainer, TestComponentWithFirstDay, DATEPICKER_PROVIDERS);
        localeHelperService = context.getClarityProvider(LocaleHelperService);
      });

      it('overrides first day of week via the clrFirstDayOfWeek input', () => {
        context.testComponent.firstDayOfWeek = ClrWeekday.Monday;
        context.detectChanges();
        expect(localeHelperService.firstDayOfWeek).toBe(ClrWeekday.Monday);
      });

      it('updates locale day headers when first day of week is overridden', () => {
        expect(localeHelperService.localeDays[0].day).toBe('Sunday');

        context.testComponent.firstDayOfWeek = ClrWeekday.Monday;
        context.detectChanges();

        expect(localeHelperService.localeDays[0].day).toBe('Monday');
        expect(localeHelperService.localeDays[6].day).toBe('Sunday');
      });

      it('supports setting first day of week to ClrWeekday.Saturday', () => {
        context.testComponent.firstDayOfWeek = ClrWeekday.Saturday;
        context.detectChanges();
        expect(localeHelperService.firstDayOfWeek).toBe(ClrWeekday.Saturday);
        expect(localeHelperService.localeDays[0].day).toBe('Saturday');
        expect(localeHelperService.localeDays[1].day).toBe('Sunday');
      });
    });

    describe('Date Container with DE locale firstDayOfWeek', () => {
      const helpers = createTestHelpers();

      let context: TestContext<ClrDateContainer, TestComponentWithFirstDay>;
      let localeHelperService: LocaleHelperService;

      beforeEach(() => {
        TestBed.configureTestingModule({
          imports: [FormsModule, ClrCommonFormsModule],
        });
        TestBed.overrideComponent(ClrDateContainer, {
          set: {
            providers: [{ provide: DatepickerEnabledService, useClass: MockDatepickerEnabledService }],
          },
        });

        context = helpers.create(ClrDateContainer, TestComponentWithFirstDay, [
          ...DATEPICKER_PROVIDERS,
          { provide: LOCALE_ID, useValue: 'de' },
        ]);
        localeHelperService = context.getClarityProvider(LocaleHelperService);
        context.detectChanges();
      });

      it('reverts to locale default when firstDayOfWeek is cleared', () => {
        console.log(localeHelperService.firstDayOfWeek);

        expect(localeHelperService.firstDayOfWeek).toBe(ClrWeekday.Monday);

        context.testComponent.firstDayOfWeek = ClrWeekday.Wednesday;
        context.detectChanges();
        expect(localeHelperService.firstDayOfWeek).toBe(ClrWeekday.Wednesday);

        context.testComponent.firstDayOfWeek = null;
        context.detectChanges();
        expect(localeHelperService.firstDayOfWeek).toBe(ClrWeekday.Monday);
      });
    });
  });
});

@Component({
  template: `
    <clr-date-container [clrPosition]="position">
      <input type="date" clrDate [(ngModel)]="model" required [disabled]="disabled" autocomplete="off" />
      <clr-control-success>Valid</clr-control-success>
    </clr-date-container>
  `,
  providers: [FormsFocusService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {
  model = '';
  disabled = false;
  position!: string | ClrPopoverPosition;
}

@Component({
  template: `
    <clr-date-container [clrFirstDayOfWeek]="firstDayOfWeek">
      <input type="date" clrDate [(ngModel)]="model" autocomplete="off" />
    </clr-date-container>
  `,
  providers: [FormsFocusService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponentWithFirstDay {
  model = '';
  firstDayOfWeek: ClrWeekday | null = null;
}
