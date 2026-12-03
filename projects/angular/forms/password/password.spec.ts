/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ClrCommonFormsModule, LayoutService, NgControlService } from '@clr/angular/forms/common';
import { ClrIcon } from '@clr/angular/icon';
import { CLR_CONTEXT_REDACT_ATTRIBUTE } from '@clr/angular/utils';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrPassword } from './password';
import { ClrPasswordContainer, TOGGLE_SERVICE } from './password-container';
import { ReactiveSpec, TemplateDrivenSpec } from '../tests/control';

@Component({
  template: `<input type="password" clrPassword />`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class InvalidUseTest {}

@Component({
  template: `
    <clr-password-container>
      <input type="text" clrPassword class="test-class" name="model" [(ngModel)]="model" />
      <clr-control-success>Valid</clr-control-success>
    </clr-password-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TemplateDrivenTest {}

@Component({
  template: `
    <div [formGroup]="example">
      <clr-password-container>
        <input clrPassword class="test-class" formControlName="model" />
        <clr-control-success>Valid</clr-control-success>
      </clr-password-container>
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

describe('ClrPassword', () => {
  describe('ClrPassword', () => {
    describe('invalid use', () => {
      it('should throw an error when used without a password container', () => {
        TestBed.configureTestingModule({
          imports: [ClrPassword],
          declarations: [InvalidUseTest],
        });
        expect(() => {
          const fixture = TestBed.createComponent(InvalidUseTest);
          renderFixture(fixture);
        }).toThrow();
      });
    });
    TemplateDrivenSpec(ClrPasswordContainer, ClrPassword, TemplateDrivenTest, 'clr-input');
    ReactiveSpec(ClrPasswordContainer, ClrPassword, ReactiveTest, 'clr-input');

    describe('set password type', () => {
      let fixture: ComponentFixture<TemplateDrivenTest>;
      let containerDE: DebugElement;
      let containerEl: HTMLElement;

      beforeEach(() => {
        TestBed.configureTestingModule({
          imports: [ClrIcon, ClrCommonFormsModule, FormsModule],
          declarations: [ClrPasswordContainer, ClrPassword, TemplateDrivenTest],
          providers: [NgControlService, LayoutService],
        });
        fixture = TestBed.createComponent(TemplateDrivenTest);
        containerDE = fixture.debugElement.query(By.directive(ClrPasswordContainer));
        containerEl = containerDE.nativeElement;
        renderFixture(fixture);
      });

      it('should set the password type attribute', () => {
        expect(containerEl.querySelector('input').type).toEqual('password');
      });

      it('marks itself as holding a secret whatever type it currently shows', () => {
        const input = containerEl.querySelector('input');
        expect(input.hasAttribute(CLR_CONTEXT_REDACT_ATTRIBUTE)).toBe(true);

        // The reveal toggle switches the field to plain text; a context snapshot taken then
        // must still withhold what it holds.
        containerDE.injector.get(TOGGLE_SERVICE).next(true);
        fixture.detectChanges();
        expect(input.type).toEqual('text');
        expect(input.hasAttribute(CLR_CONTEXT_REDACT_ATTRIBUTE)).toBe(true);
      });
    });
  });
});
