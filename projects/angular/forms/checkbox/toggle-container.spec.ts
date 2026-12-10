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

import { ClrCheckbox } from './checkbox';
import { ClrCheckboxContainer } from './checkbox-container';
import { ClrCheckboxWrapper } from './checkbox-wrapper';
import { ClrCheckboxModule } from './checkbox.module';
import { ContainerNoLabelSpec, ReactiveSpec, TemplateDrivenSpec } from '../tests/container';
import {
  ContainerChangeDetectionSpec,
  ContainerTestHostOptions,
  containerTestHosts,
  eachContainerHost,
} from '../tests/onpush-container';

@Component({
  template: `
    <clr-toggle-container>
      <clr-control-helper>Helper text</clr-control-helper>
    </clr-toggle-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class NoLabelTest {}

@Component({
  template: `
    <clr-toggle-container [clrInline]="inline">
      <label>Hello World</label>
      <clr-toggle-wrapper>
        <label>Two</label>
        <input type="checkbox" clrToggle name="model" required [(ngModel)]="model" value="two" [disabled]="disabled" />
      </clr-toggle-wrapper>
      <clr-control-error>There was an error</clr-control-error>
      <clr-control-helper>Helper text</clr-control-helper>
      <clr-control-success>Valid</clr-control-success>
    </clr-toggle-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TemplateDrivenTest {
  inline = false;
  disabled = false;
  model = '';
}

@Component({
  template: `
    <form [formGroup]="form">
      <clr-toggle-container>
        <label>Hello World</label>
        <clr-toggle-wrapper>
          <label>One</label>
          <input clrToggle type="checkbox" formControlName="model" value="one" />
        </clr-toggle-wrapper>
        <clr-toggle-wrapper>
          <label>Two</label>
          <input clrToggle type="checkbox" formControlName="model" value="two" />
        </clr-toggle-wrapper>
        <clr-control-error>There was an error</clr-control-error>
        <clr-control-helper>Helper text</clr-control-helper>
        <clr-control-success>Valid</clr-control-success>
      </clr-toggle-container>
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
  wrapperLabel: true,
  imports: [ClrCheckboxModule],
  container: 'clr-toggle-container',
  controlMarkup:
    '<clr-toggle-wrapper><input type="checkbox" clrToggle [formControl]="control" /><label>Option</label></clr-toggle-wrapper>',
  initialValue: false,
  validValue: true,
  validator: Validators.requiredTrue,
};

describe('Checkbox component', () => {
  describe('ClrCheckboxContainer', () => {
    ContainerNoLabelSpec(ClrCheckboxContainer, [ClrCheckboxWrapper, ClrCheckbox], NoLabelTest);
    TemplateDrivenSpec(
      ClrCheckboxContainer,
      [ClrCheckboxWrapper, ClrCheckbox],
      TemplateDrivenTest,
      '.clr-toggle-wrapper [clrToggle]'
    );
    ReactiveSpec(
      ClrCheckboxContainer,
      [ClrCheckboxWrapper, ClrCheckbox],
      ReactiveTest,
      '.clr-toggle-wrapper [clrToggle]'
    );

    describe('inline buttons', () => {
      let fixture: ComponentFixture<TemplateDrivenTest>;
      let containerDE: DebugElement;
      let containerEl: HTMLElement;

      beforeEach(() => {
        TestBed.configureTestingModule({
          imports: [ClrIcon, ClrCommonFormsModule, FormsModule],
          declarations: [ClrCheckboxContainer, ClrCheckboxWrapper, ClrCheckbox, TemplateDrivenTest],
          providers: [NgControlService, LayoutService],
        });
        fixture = TestBed.createComponent(TemplateDrivenTest);

        containerDE = fixture.debugElement.query(By.directive(ClrCheckboxContainer));
        containerEl = containerDE.nativeElement;
        renderFixture(fixture);
      });

      it('sets the inline class', () => {
        expect(containerEl.querySelector('.clr-control-container')!.className).not.toContain('clr-control-inline');
        fixture.debugElement.componentInstance.inline = true;
        renderFixture(fixture);
        expect(containerEl.querySelector('.clr-control-container')!.className).toContain('clr-control-inline');
      });
    });
  });

  ContainerChangeDetectionSpec(hostOptions);

  describe('clr-toggle-wrapper in a container', () => {
    eachContainerHost(hostOptions.container, containerTestHosts(hostOptions), context => {
      it('renders the wrapper and groups the control under the container label', () => {
        const { containerEl } = context();
        const label = containerEl.querySelector(':scope > label')!;

        expect(containerEl.querySelector('clr-toggle-wrapper')!.classList).toContain('clr-toggle-wrapper');
        expect(containerEl.getAttribute('aria-labelledby')).toBe(label.id);
      });

      it('marks the wrapper disabled when consumer code disables the control', async () => {
        const { host, containerEl, settle } = context();
        const wrapper = containerEl.querySelector('clr-toggle-wrapper')!;

        host.control.disable();
        await settle();
        expect(wrapper.classList).toContain('clr-checkbox-wrapper-disabled');

        host.control.enable();
        await settle();
        expect(wrapper.classList).not.toContain('clr-checkbox-wrapper-disabled');
      });
    });
  });
});
