/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { DebugElement, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AbstractControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import {
  ClrAbstractContainer,
  ClrCommonFormsModule,
  ClrFormLayout,
  ControlIdService,
  LayoutService,
  MarkControlService,
  NgControlService,
} from '@clr/angular/forms/common';
import { DatalistIdService } from '@clr/angular/forms/datalist';
import { ClrIcon } from '@clr/angular/icon';
import { ClrPopoverContent } from '@clr/angular/popover';
import { renderFixture } from '@clr/angular/utils/testing';

export function ContainerNoLabelSpec(
  testContainer: Type<unknown>,
  testControl: Type<unknown> | Type<unknown>[],
  testComponent: Type<unknown>
): void {
  describe('no label', () => {
    let fixture: ComponentFixture<unknown>;
    let containerDE: DebugElement;
    let containerEl: HTMLElement;
    let layoutService: LayoutService;

    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [ClrIcon, ClrCommonFormsModule, FormsModule, ClrPopoverContent],
        declarations: [testContainer, testControl, testComponent],
        providers: [NgControlService, LayoutService, MarkControlService],
      });
      fixture = TestBed.createComponent(testComponent);

      containerDE = fixture.debugElement.query(By.directive(testContainer));
      containerEl = containerDE.nativeElement;
      layoutService = containerDE.injector.get(LayoutService);
    });

    it('adds an empty label when instantiated without vertical layout', () => {
      renderFixture(fixture);
      const labels = containerEl.querySelectorAll('label');
      expect(Array.prototype.filter.call(labels, (label: HTMLLabelElement) => label.textContent === '').length).toBe(1);
    });

    it('does not add an empty label when instantiated with vertical layout', () => {
      layoutService.layout = ClrFormLayout.VERTICAL;
      renderFixture(fixture);
      const labels = containerEl.querySelectorAll('label');
      expect(Array.prototype.filter.call(labels, (label: HTMLLabelElement) => label.textContent === '').length).toBe(0);
    });
  });
}

export function TemplateDrivenSpec(
  testContainer: Type<unknown>,
  testControl: Type<unknown> | Type<unknown>[],
  testComponent: Type<unknown>,
  wrapperClass: string
): void {
  fullSpec('template-driven', testContainer, testControl, testComponent, wrapperClass);
}

export function ReactiveSpec(
  testContainer: Type<unknown>,
  testControl: Type<unknown> | Type<unknown>[],
  testComponent: Type<unknown>,
  wrapperClass: string
): void {
  fullSpec('reactive', testContainer, testControl, testComponent, wrapperClass);
}

function fullSpec(
  description: string,
  testContainer: Type<unknown>,
  directives: Type<unknown> | Type<unknown>[],
  testComponent: Type<unknown>,
  wrapperClass: string
) {
  describe(description, () => {
    let fixture: ComponentFixture<unknown>;
    let containerDE: DebugElement;
    let container: ClrAbstractContainer;
    let containerEl: HTMLElement;
    let layoutService: LayoutService;
    let markControlService: MarkControlService;
    const directiveList = Array.isArray(directives) ? directives : [directives];
    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [ClrIcon, ClrCommonFormsModule, FormsModule, ReactiveFormsModule, ClrPopoverContent],
        declarations: [testContainer, ...directiveList, testComponent],
        providers: [NgControlService, LayoutService, MarkControlService, ControlIdService, DatalistIdService],
      });
      fixture = TestBed.createComponent(testComponent);

      containerDE = fixture.debugElement.query(By.directive(testContainer));
      container = containerDE.componentInstance;
      containerEl = containerDE.nativeElement;
      markControlService = containerDE.injector.get(MarkControlService);
      layoutService = containerDE.injector.get(LayoutService);
      renderFixture(fixture);
    });

    function getFormControl(): AbstractControl {
      const control = container.control?.control;
      if (!control) {
        throw new Error('The container has no form control');
      }
      return control;
    }

    function setValid(valid: boolean) {
      // NOTE The order of these two events should in theory be insignificant, but it's not.
      // The scenarios were additionally verified by manual testing in a patched Stackblitz demo:
      // https://stackblitz.com/edit/input-on-blur-issue-onpush-td-13-4-3
      markControlService.markAsTouched();
      (getFormControl() as { value: boolean }).value = valid;
      getFormControl().markAsDirty();
    }

    it('injects the layoutService', () => {
      expect(layoutService).toBeTruthy();
      expect(layoutService.layout).toEqual(ClrFormLayout.HORIZONTAL);
    });

    it('reads the controls from NgControlService', () => {
      expect(container.controls).toEqual(container['ngControlService'].controls);
      expect(container.controls.length).toBeGreaterThan(0);
    });

    it('projects the label as first child', () => {
      const label = containerEl.querySelector('label');
      expect(label).toBeTruthy();
      expect(label?.previousElementSibling).toBeFalsy();
    });

    it('projects the control inside of the wrapper', () => {
      expect(containerEl.querySelector(wrapperClass)).toBeTruthy();
    });

    it('projects the helper text when the control is valid', () => {
      expect(containerEl.querySelector('clr-control-helper')).toBeTruthy();
    });

    it('display the helper text when invalid', () => {
      expect(containerEl.querySelector('clr-control-helper')).toBeTruthy();
      setValid(false);
      renderFixture(fixture);
      expect(containerEl.querySelector('clr-control-helper')).toBeTruthy();
    });

    it('display the helper text when valid', () => {
      expect(containerEl.querySelector('clr-control-helper')).toBeTruthy();
      setValid(true);
      renderFixture(fixture);
      expect(containerEl.querySelector('clr-control-helper')).toBeTruthy();
    });

    it('sets error classes and displays the icon when invalid', () => {
      expect(containerEl.querySelector('.clr-control-container')?.classList.contains('clr-error')).toBe(false);
      expect(containerEl.querySelector('.clr-validate-icon')).toBeFalsy();
      setValid(false);
      renderFixture(fixture);
      expect(containerEl.querySelector('.clr-control-container')?.classList.contains('clr-error')).toBe(true);
      expect(containerEl.querySelector('.clr-validate-icon')).toBeTruthy();
    });

    it('projects the error helper when invalid', () => {
      expect(containerEl.querySelector('clr-control-error')).toBeFalsy();
      setValid(false);
      renderFixture(fixture);
      expect(containerEl.querySelector('clr-control-error')).toBeTruthy();
    });

    it('projects the success content when valid', () => {
      setValid(true);
      getFormControl().updateValueAndValidity();
      renderFixture(fixture);
      expect(containerEl.querySelector('clr-control-error')).toBeFalsy();
      expect(containerEl.querySelector('clr-control-success')).toBeTruthy();
    });

    it('should have the success icon when valid', () => {
      setValid(true);
      getFormControl().updateValueAndValidity();
      renderFixture(fixture);
      const icon = containerEl.querySelector<HTMLElement>('cds-icon[shape=success-standard]');
      expect(icon).toBeTruthy();
    });

    it('adds the .clr-form-control class to the host', () => {
      expect(containerEl.classList).toContain('clr-form-control');
    });

    it('adds the .clr-row class to the host on non-vertical layouts', () => {
      expect(containerEl.classList).toContain('clr-row');
      layoutService.layout = ClrFormLayout.VERTICAL;
      renderFixture(fixture);
      expect(containerEl.classList).not.toContain('clr-row');
      layoutService.layout = ClrFormLayout.COMPACT;
      renderFixture(fixture);
      expect(containerEl.classList).toContain('clr-row');
    });

    it('adds the error class for the control container', () => {
      expect(container.controlClass()).not.toContain('clr-error');
      setValid(false);
      expect(container.controlClass()).toContain('clr-error');
    });

    it('adds the grid class for the control container when not vertical', () => {
      expect(container.controlClass()).toContain('clr-col-12');
      layoutService.layout = ClrFormLayout.VERTICAL;
      expect(container.controlClass()).not.toContain('clr-col-12');
    });

    it('tracks the validity of the form control', () => {
      expect(container.showInvalid).toBe(false);
      markControlService.markAsTouched();
      renderFixture(fixture);
      expect(container.showInvalid).toBe(true);
    });

    it('tracks the disabled state', async () => {
      const test = fixture.debugElement.componentInstance;
      test.disabled = true;
      renderFixture(fixture);
      // Have to wait for the whole control to settle or it doesn't track
      await fixture.whenStable();
      expect(containerEl.className).not.toContain('clr-form-control-disabled');
      if (test.form) {
        // Handle setting disabled based on reactive form
        test.form.get('model').reset({ value: '', disabled: true });
        renderFixture(fixture);
        expect(containerEl.className).toContain('clr-form-control-disabled');
      }
    });

    it('implements ngOnDestroy', () => {
      expect(container.ngOnDestroy).toBeDefined();
    });
  });
}
