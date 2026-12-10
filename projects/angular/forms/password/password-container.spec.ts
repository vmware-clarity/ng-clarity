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
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrPassword } from './password';
import { ClrPasswordContainer } from './password-container';
import { ClrPasswordModule } from './password.module';
import { ContainerNoLabelSpec, ReactiveSpec, TemplateDrivenSpec } from '../tests/container';
import {
  ContainerChangeDetectionSpec,
  ContainerTestHostOptions,
  containerTestHosts,
  eachContainerHost,
} from '../tests/onpush-container';

@Component({
  template: `
    <clr-password-container [clrToggle]="toggler">
      <input type="password" name="test" clrPassword required [(ngModel)]="model" [disabled]="disabled" />
      <label>Hello World</label>
      <clr-control-helper>Helper text</clr-control-helper>
      <clr-control-error>Must be at least 5 characters</clr-control-error>
      <clr-control-success>Valid</clr-control-success>
    </clr-password-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TemplateDrivenTest {
  disabled = false;
  model = '';
  toggler = true;
}

@Component({
  template: `
    <clr-password-container>
      <input clrPassword [(ngModel)]="model" />
      <clr-control-helper>Helper text</clr-control-helper>
    </clr-password-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class NoLabelTest {}

@Component({
  template: `
    <form [formGroup]="form">
      <clr-password-container>
        <input clrPassword formControlName="model" />
        <label>Hello World</label>
        <clr-control-helper>Helper text</clr-control-helper>
        <clr-control-error>Must be at least 5 characters</clr-control-error>
        <clr-control-success>Valid</clr-control-success>
      </clr-password-container>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class ReactiveTest {
  disabled = false;
  form = new FormGroup({
    model: new FormControl({ value: '', disabled: this.disabled }, Validators.required),
  });
}

const hostOptions: ContainerTestHostOptions = {
  imports: [ClrPasswordModule],
  container: 'clr-password-container',
  controlMarkup: '<input clrPassword [formControl]="control" />',
  initialValue: '',
  validValue: 'secret',
  validator: Validators.required,
};

describe('ClrPassword', () => {
  describe('ClrPasswordContainer', () => {
    ContainerNoLabelSpec(ClrPasswordContainer, ClrPassword, NoLabelTest);
    TemplateDrivenSpec(ClrPasswordContainer, ClrPassword, TemplateDrivenTest, '.clr-input-wrapper [clrPassword]');
    ReactiveSpec(ClrPasswordContainer, ClrPassword, ReactiveTest, '.clr-input-wrapper [clrPassword]');

    describe('password toggle', () => {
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

      it('toggles the visibility of the password', () => {
        const button = containerEl.querySelector('button')!;
        expect(containerEl.querySelector('input')!.type).toEqual('password');
        button.click();
        renderFixture(fixture);
        expect(containerEl.querySelector('input')!.type).toEqual('text');
      });

      it('should disable toggling', () => {
        expect(containerEl.querySelector('button')).toBeTruthy();
        fixture.componentInstance.toggler = false;
        renderFixture(fixture);
        expect(containerEl.querySelector('button')).toBeFalsy();
      });

      it('should provide screen-reader only text for toggle button', () => {
        const button: HTMLButtonElement = containerEl.querySelector('button')!;
        expect(button.textContent.trim()).toEqual('Show password for Hello World');
        button.click();
        renderFixture(fixture);
        expect(button.textContent.trim()).toEqual('Hide password for Hello World');
      });
    });
  });

  ContainerChangeDetectionSpec(hostOptions);

  describe('ClrPasswordContainer change detection', () => {
    eachContainerHost('clr-password-container', containerTestHosts(hostOptions), context => {
      function input() {
        return context().containerEl.querySelector('input')!;
      }
      function toggleButton() {
        return context().containerEl.querySelector('button')!;
      }

      it('shows the focus state while the input has focus', async () => {
        const { containerEl, settle } = context();
        const group = containerEl.querySelector('.clr-input-group')!;

        input().dispatchEvent(new Event('focus'));
        await settle();
        expect(group.classList).toContain('clr-focus');

        input().dispatchEvent(new Event('blur'));
        await settle();
        expect(group.classList).not.toContain('clr-focus');
      });

      it('keeps focus assignable, as it was a field', async () => {
        const { fixture, containerEl, settle } = context();
        const container = fixture.debugElement.query(By.directive(ClrPasswordContainer))
          .componentInstance as ClrPasswordContainer;

        container.focus = true;
        await settle();
        expect(container.focus).toBe(true);
        expect(containerEl.querySelector('.clr-input-group')!.classList).toContain('clr-focus');
      });

      it('disables the toggle button when consumer code disables the control', async () => {
        const { host, settle } = context();

        host.control.disable();
        await settle();
        expect(toggleButton().disabled).toBe(true);

        host.control.enable();
        await settle();
        expect(toggleButton().disabled).toBe(false);
      });

      it('uses the current label text in the toggle button text', async () => {
        const { settle, set } = context();
        expect(toggleButton().textContent.trim()).toBe('Show password for Name');

        set('label', 'Secret');
        await settle();
        expect(toggleButton().textContent.trim()).toBe('Show password for Secret');

        toggleButton().click();
        await settle();
        expect(toggleButton().textContent.trim()).toBe('Hide password for Secret');
        expect(input().type).toBe('text');
      });

      it('follows clrToggle set from code', async () => {
        const { fixture, settle } = context();
        const container = fixture.debugElement.query(By.directive(ClrPasswordContainer))
          .componentInstance as ClrPasswordContainer;

        container.clrToggle = false;
        await settle();
        expect(toggleButton()).toBeNull();

        container.clrToggle = true;
        await settle();
        expect(toggleButton()).not.toBeNull();
      });
    });
  });
});
