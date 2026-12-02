/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, DebugElement, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, NgControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { declareForTesting, renderFixture } from '@clr/angular/utils/testing';

import { ClrNumberInput } from './number-input';
import { ClrNumberInputContainer } from './number-input-container';
import { ReactiveSpec, TemplateDrivenSpec } from '../tests/control';

@Component({
  template: `<input clrNumberInput type="number" />`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class InvalidUseTest {}

@Component({
  template: `
    <clr-number-input-container>
      <input clrNumberInput type="number" />
    </clr-number-input-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class NoFormControlTest {}

@Component({
  template: `
    <clr-number-input-container>
      <input clrNumberInput type="number" name="model" class="test-class" [(ngModel)]="model" />
    </clr-number-input-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TemplateDrivenTest {}

@Component({
  template: `
    <div [formGroup]="example">
      <clr-number-input-container>
        <input clrNumberInput type="number" name="model" class="test-class" formControlName="model" />
      </clr-number-input-container>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class ReactiveTest {
  example = new FormGroup({
    model: new FormControl('', Validators.required),
  });
}

describe('Number Input component', () => {
  describe('Input directive', () => {
    describe('invalid use', () => {
      it('should throw an error when used without a number-input container', () => {
        TestBed.configureTestingModule({
          imports: [ClrNumberInput],
          declarations: [InvalidUseTest],
        });
        expect(() => {
          const fixture = TestBed.createComponent(InvalidUseTest);
          renderFixture(fixture);
        }).toThrow();
      });
    });
    TemplateDrivenSpec(ClrNumberInputContainer, ClrNumberInput, TemplateDrivenTest, 'clr-number-input');
    ReactiveSpec(ClrNumberInputContainer, ClrNumberInput, ReactiveTest, 'clr-number-input');
    inputSpec('tempate-driven', ClrNumberInputContainer, ClrNumberInput, TemplateDrivenTest);
    inputSpec('reactive', ClrNumberInputContainer, ClrNumberInput, ReactiveTest);

    describe('without a form control', () => {
      let fixture: ComponentFixture<NoFormControlTest>;
      let control: DebugElement;
      let clarityDirective: ClrNumberInput;

      beforeEach(() => {
        TestBed.configureTestingModule({
          imports: [FormsModule, ClrCommonFormsModule, ReactiveFormsModule, ClrNumberInputContainer, ClrNumberInput],
          declarations: [NoFormControlTest],
        });
        fixture = TestBed.createComponent(NoFormControlTest);
        control = fixture.debugElement.query(By.directive(ClrNumberInput));
        clarityDirective = control.injector.get(ClrNumberInput);
        renderFixture(fixture);
      });

      it('should not throw when stepUp is called without an associated form control', () => {
        expect(() => clarityDirective.stepUp()).not.toThrow();
      });

      it('should not throw when stepDown is called without an associated form control', () => {
        expect(() => clarityDirective.stepDown()).not.toThrow();
      });

      it('should not throw when step buttons are clicked without an associated form control', () => {
        const inputGroup = control.nativeElement.closest('.clr-input-group');
        const stepDownButton = inputGroup.querySelector('button:has(cds-icon[shape="minus"])');
        const stepUpButton = inputGroup.querySelector('button:has(cds-icon[shape="plus"])');

        expect(() => {
          stepUpButton.click();
          renderFixture(fixture);
        }).not.toThrow();

        expect(() => {
          stepDownButton.click();
          renderFixture(fixture);
        }).not.toThrow();
      });
    });
  });
});

function inputSpec(
  description: string,
  testContainer: Type<unknown>,
  testControl: Type<ClrNumberInput>,
  testComponent: Type<unknown>
) {
  describe('Input specific value change tests ' + description, () => {
    let control: DebugElement;
    let fixture: ComponentFixture<unknown>;
    let clarityDirective: ClrNumberInput;

    beforeEach(() => {
      TestBed.configureTestingModule({
        ...declareForTesting(
          [testContainer, testControl, testComponent],
          [FormsModule, ClrCommonFormsModule, ReactiveFormsModule]
        ),
      });
      fixture = TestBed.createComponent(testComponent);
      control = fixture.debugElement.query(By.directive(testControl));
      clarityDirective = control.injector.get(testControl);
      renderFixture(fixture);
    });

    it('should handle valueChanges calls', () => {
      // control must be both invalid and blurred to register the validity
      let valueChanges = 0;
      control.injector.get(NgControl).control.valueChanges.subscribe(() => {
        valueChanges++;
      });

      // make sure blur alone does not trigger valueChanges
      control.nativeElement.dispatchEvent(new Event('focus'));
      control.nativeElement.dispatchEvent(new Event('blur'));
      renderFixture(fixture);
      expect(valueChanges).toBe(0);

      // now make sure input change triggers valueChanges
      control.nativeElement.dispatchEvent(new Event('focus'));
      control.nativeElement.value = 123;

      control.nativeElement.dispatchEvent(new Event('input'));
      control.nativeElement.dispatchEvent(new Event('blur'));
      renderFixture(fixture);
      expect(valueChanges).toBe(1);
    });

    it('should increase or decrease value on step buttons click', () => {
      vi.spyOn(clarityDirective, 'stepUp');
      vi.spyOn(clarityDirective, 'stepDown');

      const inputGroup = control.nativeElement.closest('.clr-input-group');
      const stepDownButton = inputGroup.querySelector('button:has(cds-icon[shape="minus"])');
      const stepUpButton = inputGroup.querySelector('button:has(cds-icon[shape="plus"])');
      stepUpButton.click();
      renderFixture(fixture);

      expect(control.nativeElement.value).toBe('1');
      expect(clarityDirective.stepUp).toHaveBeenCalled();

      stepDownButton.click();
      renderFixture(fixture);

      expect(control.nativeElement.value).toBe('0');
      expect(clarityDirective.stepDown).toHaveBeenCalled();
    });

    it('should trigger blur after clicking step buttons and focusing different element', () => {
      control.nativeElement.onblur = vi.fn();

      const inputGroup = control.nativeElement.closest('.clr-input-group');
      const stepUpButton = inputGroup.querySelector('button:has(cds-icon[shape="plus"])');
      stepUpButton.focus();
      stepUpButton.blur();
      renderFixture(fixture);

      expect(control.nativeElement.onblur).toHaveBeenCalled();
    });

    it('should trigger change after clicking step buttons', () => {
      control.nativeElement.onchange = vi.fn();

      const inputGroup = control.nativeElement.closest('.clr-input-group');
      const stepUpButton = inputGroup.querySelector('button:has(cds-icon[shape="plus"])');
      stepUpButton.click();
      renderFixture(fixture);

      expect(control.nativeElement.onchange).toHaveBeenCalled();
    });

    it('should trigger validation when stepUp is called', () => {
      vi.spyOn(clarityDirective, 'triggerValidation');

      clarityDirective.stepUp();
      renderFixture(fixture);

      expect(clarityDirective.triggerValidation).toHaveBeenCalled();
    });

    it('should trigger validation when stepDown is called', () => {
      vi.spyOn(clarityDirective, 'triggerValidation');

      clarityDirective.stepDown();
      renderFixture(fixture);

      expect(clarityDirective.triggerValidation).toHaveBeenCalled();
    });

    it('should mark the control as touched after stepUp', () => {
      const ngControl = control.injector.get(NgControl);
      expect(ngControl.control.touched).toBe(false);

      clarityDirective.stepUp();
      renderFixture(fixture);

      expect(ngControl.control.touched).toBe(true);
    });

    it('should mark the control as touched after stepDown', () => {
      const ngControl = control.injector.get(NgControl);
      expect(ngControl.control.touched).toBe(false);

      clarityDirective.stepDown();
      renderFixture(fixture);

      expect(ngControl.control.touched).toBe(true);
    });
  });
}
