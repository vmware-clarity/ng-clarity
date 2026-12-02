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

import { ClrInput } from './input';
import { ClrInputContainer } from './input-container';
import { ControlStandaloneSpec, ReactiveSpec, TemplateDrivenSpec } from '../tests/control';

@Component({
  template: `<input type="text" clrInput />`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class StandaloneUseTest {}

@Component({
  template: `<input clrInput name="model" class="test-class" [(ngModel)]="model" />`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TemplateDrivenTest {}

@Component({
  template: `
    <div [formGroup]="example">
      <input clrInput name="model" class="test-class" formControlName="model" />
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

describe('Input component', () => {
  describe('Input directive', () => {
    ControlStandaloneSpec(StandaloneUseTest);
    TemplateDrivenSpec(ClrInputContainer, ClrInput, TemplateDrivenTest, 'clr-input');
    ReactiveSpec(ClrInputContainer, ClrInput, ReactiveTest, 'clr-input');
    inputSpec('tempate-driven', ClrInputContainer, ClrInput, TemplateDrivenTest);
    inputSpec('reactive', ClrInputContainer, ClrInput, ReactiveTest);
  });
});

function inputSpec(
  description: string,
  testContainer: Type<unknown>,
  testControl: Type<unknown>,
  testComponent: Type<unknown>
) {
  describe('Input specific value change tests ' + description, () => {
    let control: DebugElement;
    let fixture: ComponentFixture<unknown>;

    beforeEach(() => {
      TestBed.configureTestingModule({
        ...declareForTesting(
          [testContainer, testControl, testComponent],
          [FormsModule, ClrCommonFormsModule, ReactiveFormsModule]
        ),
      });
      fixture = TestBed.createComponent(testComponent);
      control = fixture.debugElement.query(By.directive(testControl));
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
      control.nativeElement.value = 'abc';

      control.nativeElement.dispatchEvent(new Event('input'));
      control.nativeElement.dispatchEvent(new Event('blur'));
      renderFixture(fixture);
      expect(valueChanges).toBe(1);
    });
  });
}
