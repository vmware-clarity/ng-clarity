/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, DebugElement, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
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
    <clr-checkbox-container>
      <clr-control-helper>Helper text</clr-control-helper>
    </clr-checkbox-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class NoLabelTest {}

@Component({
  template: `
    <clr-checkbox-container [clrInline]="inline">
      <label>Hello World</label>
      <clr-checkbox-wrapper>
        <label>Two</label>
        <input
          type="checkbox"
          clrCheckbox
          name="model"
          required
          [(ngModel)]="model"
          value="two"
          [disabled]="disabled"
        />
      </clr-checkbox-wrapper>
      <clr-control-error>There was an error</clr-control-error>
      <clr-control-helper>Helper text</clr-control-helper>
      <clr-control-success>Valid</clr-control-success>
    </clr-checkbox-container>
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
    <clr-checkbox-container>
      <label [id]="labelId">My Group</label>
      <clr-checkbox-wrapper>
        <label>Option</label>
        <input type="checkbox" clrCheckbox name="opt" [(ngModel)]="model" value="opt" />
      </clr-checkbox-wrapper>
    </clr-checkbox-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class AriaLabelledByTest {
  model = '';
  labelId: string | null = null;
}

@Component({
  template: `
    <clr-checkbox-container>
      <label>My Group</label>
    </clr-checkbox-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class AriaLabelledByNoCheckboxesTest {}

@Component({
  template: `
    <form [formGroup]="form">
      <clr-checkbox-container>
        <label>Hello World</label>
        <clr-checkbox-wrapper>
          <label>One</label>
          <input clrCheckbox type="checkbox" formControlName="model" value="one" />
        </clr-checkbox-wrapper>
        <clr-checkbox-wrapper>
          <label>Two</label>
          <input clrCheckbox type="checkbox" formControlName="model" value="two" />
        </clr-checkbox-wrapper>
        <clr-control-error>There was an error</clr-control-error>
        <clr-control-helper>Helper text</clr-control-helper>
        <clr-control-success>Valid</clr-control-success>
      </clr-checkbox-container>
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

@Component({
  imports: [ReactiveFormsModule, ClrCheckboxModule],
  template: `
    <clr-checkbox-container>
      <label>Options</label>
      <clr-checkbox-wrapper>
        <input type="checkbox" clrCheckbox [formControl]="first" />
        <label>First</label>
      </clr-checkbox-wrapper>
      <clr-checkbox-wrapper>
        <input type="checkbox" clrCheckbox [formControl]="second" />
        <label>Second</label>
      </clr-checkbox-wrapper>
    </clr-checkbox-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TwoCheckboxesHost {
  readonly first = new FormControl(false);
  readonly second = new FormControl(false);
}

@Component({
  imports: [ReactiveFormsModule, ClrCheckboxModule],
  template: `
    <clr-checkbox-wrapper>
      <input type="checkbox" clrCheckbox [formControl]="control" />
      <label>Agree</label>
    </clr-checkbox-wrapper>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class WrapperWithoutContainerHost {
  readonly control = new FormControl(false);
}

const hostOptions: ContainerTestHostOptions = {
  wrapperLabel: true,
  imports: [ClrCheckboxModule],
  container: 'clr-checkbox-container',
  controlMarkup:
    '<clr-checkbox-wrapper><input type="checkbox" clrCheckbox [formControl]="control" /><label>Option</label></clr-checkbox-wrapper>',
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
      '.clr-checkbox-wrapper [clrCheckbox]'
    );
    ReactiveSpec(
      ClrCheckboxContainer,
      [ClrCheckboxWrapper, ClrCheckbox],
      ReactiveTest,
      '.clr-checkbox-wrapper [clrCheckbox]'
    );

    describe('aria-labelledby', () => {
      function createFixture<T>(testComponent: Type<T>) {
        TestBed.configureTestingModule({
          imports: [ClrIcon, ClrCommonFormsModule, FormsModule],
          declarations: [ClrCheckboxContainer, ClrCheckboxWrapper, ClrCheckbox, testComponent],
          providers: [NgControlService, LayoutService],
        });
        const fixture = TestBed.createComponent(testComponent);
        const containerEl = fixture.debugElement.query(By.directive(ClrCheckboxContainer)).nativeElement;
        return { fixture, containerEl };
      }

      it('sets aria-labelledby on the host pointing to a generated label id', () => {
        const { fixture, containerEl } = createFixture(AriaLabelledByTest);
        renderFixture(fixture);
        const label = containerEl.querySelector('label');
        expect(label.id).toBeTruthy();
        expect(containerEl.getAttribute('aria-labelledby')).toBe(label.id);
      });

      it('preserves an existing label id instead of overwriting it', () => {
        const { fixture, containerEl } = createFixture(AriaLabelledByTest);
        fixture.componentInstance.labelId = 'my-label';
        renderFixture(fixture);
        expect(containerEl.getAttribute('aria-labelledby')).toBe('my-label');
      });

      it('does not set aria-labelledby when there are no checkboxes', () => {
        const { fixture, containerEl } = createFixture(AriaLabelledByNoCheckboxesTest);
        renderFixture(fixture);
        expect(containerEl.getAttribute('aria-labelledby')).toBeNull();
      });

      it('does not throw and leaves aria-labelledby unset when there is no label', () => {
        const { fixture, containerEl } = createFixture(NoLabelTest);
        expect(() => renderFixture(fixture)).not.toThrow();
        expect(containerEl.getAttribute('aria-labelledby')).toBeNull();
      });
    });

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

  it('marks a wrapper without a container disabled when consumer code disables the control (OnPush host)', async () => {
    TestBed.configureTestingModule({ imports: [WrapperWithoutContainerHost] });
    const fixture = TestBed.createComponent(WrapperWithoutContainerHost);
    const wrapper: HTMLElement = fixture.nativeElement.querySelector('clr-checkbox-wrapper');
    await fixture.whenStable();

    fixture.componentInstance.control.disable();
    await fixture.whenStable();
    expect(wrapper.classList).toContain('clr-checkbox-wrapper-disabled');

    fixture.componentInstance.control.enable();
    await fixture.whenStable();
    expect(wrapper.classList).not.toContain('clr-checkbox-wrapper-disabled');
    fixture.destroy();
  });

  it('is disabled only when all of its checkboxes are disabled (OnPush host)', async () => {
    TestBed.configureTestingModule({ imports: [TwoCheckboxesHost] });
    const fixture = TestBed.createComponent(TwoCheckboxesHost);
    const container: HTMLElement = fixture.nativeElement.querySelector('clr-checkbox-container');
    await fixture.whenStable();

    fixture.componentInstance.first.disable();
    await fixture.whenStable();
    expect(container.classList).not.toContain('clr-form-control-disabled');

    fixture.componentInstance.second.disable();
    await fixture.whenStable();
    expect(container.classList).toContain('clr-form-control-disabled');

    fixture.componentInstance.first.enable();
    await fixture.whenStable();
    expect(container.classList).not.toContain('clr-form-control-disabled');
    fixture.destroy();
  });

  describe('clr-checkbox-wrapper in a container', () => {
    eachContainerHost(hostOptions.container, containerTestHosts(hostOptions), context => {
      it('renders the wrapper and groups the control under the container label', () => {
        const { containerEl } = context();
        const label = containerEl.querySelector(':scope > label')!;

        expect(containerEl.querySelector('clr-checkbox-wrapper')!.classList).toContain('clr-checkbox-wrapper');
        expect(containerEl.getAttribute('aria-labelledby')).toBe(label.id);
      });

      it('marks the wrapper disabled when consumer code disables the control', async () => {
        const { host, containerEl, settle } = context();
        const wrapper = containerEl.querySelector('clr-checkbox-wrapper')!;

        host.control.disable();
        await settle();
        expect(wrapper.classList).toContain('clr-checkbox-wrapper-disabled');

        host.control.enable();
        await settle();
        expect(wrapper.classList).not.toContain('clr-checkbox-wrapper-disabled');
      });

      it('follows clrInline set from code', async () => {
        const { fixture, containerEl, settle } = context();
        const container = fixture.debugElement.query(By.directive(ClrCheckboxContainer))
          .componentInstance as ClrCheckboxContainer;
        const controlContainer = containerEl.querySelector('.clr-control-container')!;

        container.clrInline = true;
        await settle();
        expect(controlContainer.classList).toContain('clr-control-inline');

        container.clrInline = 'false';
        await settle();
        expect(controlContainer.classList).not.toContain('clr-control-inline');
      });
    });
  });
});
