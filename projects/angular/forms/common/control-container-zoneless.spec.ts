/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  Injector,
  input,
  Optional,
  Renderer2,
  Self,
  signal,
  ViewContainerRef,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, NgControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { ClrCommonFormsModule } from './common.module';
import { ClrControlContainer } from './control-container';
import { ClrForm } from './form';
import { ClrControlLabel } from './label';
import { ClrFormLayout } from './providers/layout.service';
import { NgControlService } from './providers/ng-control.service';
import { WrappedFormControl } from './wrapped-control';

/**
 * OnPush hosts that never mark themselves dirty: every change below comes from consumer code outside a template
 * event (an HTTP callback, a submit handler), so only the library's own signals can refresh the container.
 */
@Component({
  template: `
    <form clrForm>
      <clr-control-container>
        @if (showLabel()) {
          <label>Name</label>
        }
        <input clrControl [formControl]="control()" />
        <clr-control-helper>Helper</clr-control-helper>
        @if (showError()) {
          <clr-control-error>Required</clr-control-error>
        }
        <clr-control-success>Valid</clr-control-success>
      </clr-control-container>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ClrCommonFormsModule, ReactiveFormsModule],
})
class ReactiveHost {
  readonly control = signal(new FormControl('', Validators.required));
  readonly showLabel = signal(true);
  readonly showError = signal(true);
}

@Component({
  template: `
    <form [formGroup]="form">
      <clr-control-container>
        <label>Name</label>
        <input clrControl formControlName="name" />
        <clr-control-error>Required</clr-control-error>
      </clr-control-container>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ClrCommonFormsModule, ReactiveFormsModule],
})
class FormControlNameHost {
  readonly form = new FormGroup({ name: new FormControl('', Validators.required) });
}

@Component({
  template: `
    <clr-control-container>
      <label>Name</label>
      <input clrControl name="name" required [(ngModel)]="name" [disabled]="disabled()" />
      <clr-control-error>Required</clr-control-error>
    </clr-control-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ClrCommonFormsModule, FormsModule],
})
class TemplateDrivenHost {
  name = '';
  readonly disabled = signal(false);
}

@Component({
  template: `
    <clr-control-container>
      <label>Name</label>
      <input clrControl [formControl]="control()" />
      <clr-control-error *clrIfError="'required'">Required</clr-control-error>
    </clr-control-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ClrCommonFormsModule, ReactiveFormsModule],
})
class IfErrorHost {
  readonly control = signal(new FormControl('', Validators.required));
}

/** Shows the protected per-control state the way a control's own template or host binding reads it. */
@Directive({
  selector: '[stateProbe]',
  host: { '[attr.data-disabled]': 'controlState().disabled', '[attr.data-touched]': 'controlState().touched' },
})
class StateProbe extends WrappedFormControl<ClrControlContainer> {
  constructor(
    vcr: ViewContainerRef,
    injector: Injector,
    @Self() @Optional() ngControl: NgControl,
    renderer: Renderer2,
    el: ElementRef<HTMLElement>
  ) {
    super(vcr, ClrControlContainer, injector, ngControl, renderer, el);
  }
}

@Component({
  template: `
    <clr-control-container>
      <label>Names</label>
      <input stateProbe [formControl]="first" />
      <input stateProbe [formControl]="second" />
      <clr-control-error>Required</clr-control-error>
    </clr-control-container>
    <input stateProbe class="alone" [formControl]="alone" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ClrCommonFormsModule, ReactiveFormsModule, StateProbe],
})
class StateProbeHost {
  readonly first = new FormControl('Ada');
  readonly second = new FormControl('', Validators.required);
  readonly alone = new FormControl('');
}

@Component({
  template: `
    <form [formGroup]="form">
      <clr-control-container>
        <label>Name</label>
        <input clrControl formControlName="name" />
        <clr-control-error>Required</clr-control-error>
      </clr-control-container>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // ReactiveFormsModule first: formControlName runs its ngOnChanges before clrControl on the same element.
  imports: [ReactiveFormsModule, ClrCommonFormsModule],
})
class FormsFirstHost {
  readonly form = new FormGroup({ name: new FormControl({ value: '', disabled: true }, Validators.required) });
}

@Component({
  template: `
    <form clrForm [clrLayout]="layout()" [clrLabelSize]="labelSize()">
      <clr-control-container>
        <label>Name</label>
        <input clrControl [id]="id()" [formControl]="control" />
        <clr-control-helper>Helper</clr-control-helper>
      </clr-control-container>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ClrCommonFormsModule, ReactiveFormsModule],
})
class LayoutHost {
  readonly layout = signal('horizontal');
  readonly labelSize = signal(2);
  readonly id = signal('name');
  readonly control = new FormControl('');
}

@Component({
  selector: 'child-input',
  template: `<input clrControl [formControl]="control()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ClrCommonFormsModule, ReactiveFormsModule],
})
class ChildInput {
  readonly control = input.required<FormControl>();
}

@Component({
  template: `
    <clr-control-container>
      <label>Name</label>
      <child-input [control]="control" />
    </clr-control-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ClrCommonFormsModule, ChildInput],
})
class ChildInputHost {
  readonly control = new FormControl('');
}

@Component({
  template: `
    <clr-control-container>
      <label>Name</label>
      <input clrControl [formControl]="control" />
      <clr-control-error *clrIfError="'minlength'; error as error">
        {{ error.actualLength }} of {{ error.requiredLength }}
      </clr-control-error>
    </clr-control-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ClrCommonFormsModule, ReactiveFormsModule],
})
class ErrorPayloadHost {
  readonly control = new FormControl('ab', Validators.minLength(5));
}

describe('ClrControlContainer (zoneless, OnPush host)', () => {
  // Other spec files declare the subtexts in their own testing modules. Importing the module here gives them
  // their module scope back, because the browser test files share one environment.
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ClrCommonFormsModule] });
  });

  function container(fixture: ComponentFixture<unknown>): HTMLElement {
    return fixture.nativeElement.querySelector('clr-control-container');
  }

  function controlContainer(fixture: ComponentFixture<unknown>): HTMLElement {
    return fixture.nativeElement.querySelector('.clr-control-container');
  }

  /** The label and the subtexts that are shown. */
  function text(fixture: ComponentFixture<unknown>): string {
    return Array.from(container(fixture).querySelectorAll('label, .clr-subtext'))
      .map(element => element.textContent.trim())
      .filter(Boolean)
      .join(' ');
  }

  describe('reactive', () => {
    let fixture: ComponentFixture<ReactiveHost>;
    let host: ReactiveHost;

    beforeEach(async () => {
      fixture = TestBed.createComponent(ReactiveHost);
      host = fixture.componentInstance;
      await fixture.whenStable();
    });

    afterEach(() => {
      fixture.destroy();
    });

    it('shows the error when the control is touched from consumer code', async () => {
      expect(text(fixture)).toBe('Name Helper');

      host.control().markAsTouched();
      await fixture.whenStable();

      expect(controlContainer(fixture).classList).toContain('clr-error');
      expect(text(fixture)).toBe('Name Helper Required');
    });

    it('shows success when the value is set from consumer code', async () => {
      host.control().markAsTouched();
      await fixture.whenStable();

      host.control().setValue('Ada');
      await fixture.whenStable();

      expect(controlContainer(fixture).classList).toContain('clr-success');
      expect(controlContainer(fixture).classList).not.toContain('clr-error');
      expect(text(fixture)).toBe('Name Helper Valid');
    });

    it('marks the container disabled when the control is disabled from consumer code', async () => {
      host.control().disable();
      await fixture.whenStable();
      expect(container(fixture).classList).toContain('clr-form-control-disabled');

      host.control().enable();
      await fixture.whenStable();
      expect(container(fixture).classList).not.toContain('clr-form-control-disabled');
    });

    it('updates when errors are set from consumer code', async () => {
      host.control().setValue('Ada');
      host.control().markAsTouched();
      await fixture.whenStable();
      expect(controlContainer(fixture).classList).toContain('clr-success');

      host.control().setErrors({ taken: true });
      await fixture.whenStable();

      expect(controlContainer(fixture).classList).toContain('clr-error');
    });

    it('catches up with changes made with emitEvent: false when the host is checked', async () => {
      host.control().disable({ emitEvent: false });
      fixture.changeDetectorRef.markForCheck();
      await fixture.whenStable();
      expect(container(fixture).classList).toContain('clr-form-control-disabled');

      host.control().enable({ emitEvent: false });
      host.control().setValue('Ada', { emitEvent: false });
      host.control().markAsTouched();
      fixture.changeDetectorRef.markForCheck();
      await fixture.whenStable();
      expect(container(fixture).classList).not.toContain('clr-form-control-disabled');
      expect(controlContainer(fixture).classList).toContain('clr-success');

      host.control().setErrors({ taken: true }, { emitEvent: false });
      fixture.changeDetectorRef.markForCheck();
      await fixture.whenStable();
      expect(controlContainer(fixture).classList).toContain('clr-error');
    });

    it('describes the input by the error text when invalid', async () => {
      const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
      expect(input.getAttribute('aria-describedby')).not.toContain('-error');

      host.control().markAsTouched();
      await fixture.whenStable();

      expect(input.getAttribute('aria-describedby')).toContain('-error');
    });

    it('marks the controls touched when the form is marked from a submit handler', async () => {
      const form: ClrForm = fixture.debugElement.children[0].injector.get(ClrForm);

      form.markAsTouched();
      await fixture.whenStable();

      expect(controlContainer(fixture).classList).toContain('clr-error');
    });

    it('follows the layout set after the first render', async () => {
      const form: ClrForm = fixture.debugElement.children[0].injector.get(ClrForm);
      expect(container(fixture).classList).toContain('clr-row');

      form.layoutService.layout = ClrFormLayout.VERTICAL;
      await fixture.whenStable();

      expect(container(fixture).classList).not.toContain('clr-row');
      expect(fixture.nativeElement.querySelector('form').classList).not.toContain('clr-form-horizontal');
    });

    it('shows a late error message', async () => {
      host.showError.set(false);
      await fixture.whenStable();
      host.control().markAsTouched();
      await fixture.whenStable();
      expect(text(fixture)).toBe('Name Helper');

      host.showError.set(true);
      await fixture.whenStable();

      expect(text(fixture)).toBe('Name Helper Required');
    });

    it('adds the grid placeholder label when the label is removed', async () => {
      expect(container(fixture).querySelectorAll('label').length).toBe(1);

      host.showLabel.set(false);
      await fixture.whenStable();

      const labels = container(fixture).querySelectorAll('label');
      expect(labels.length).toBe(1);
      expect(labels[0].textContent).toBe('');
    });

    it('follows a replaced control and ignores the previous one', async () => {
      const previous = host.control();
      const next = new FormControl('Ada', Validators.required);
      next.markAsTouched();

      host.control.set(next);
      await fixture.whenStable();
      expect(controlContainer(fixture).classList).toContain('clr-success');

      previous.markAsTouched();
      await fixture.whenStable();
      expect(controlContainer(fixture).classList).toContain('clr-success');

      next.setValue('');
      await fixture.whenStable();
      expect(controlContainer(fixture).classList).toContain('clr-error');
    });

    it('keeps label and the subtext components assignable', () => {
      const instance = fixture.debugElement.query(By.directive(ClrControlContainer)).componentInstance;
      const queried = instance.label;
      expect(queried).toBeDefined();

      const replacement = {} as ClrControlLabel;
      instance.label = replacement;
      expect(instance.label).toBe(replacement);

      instance.label = undefined;
      expect(instance.label).toBe(queried);
    });

    it('stops following the control when destroyed', () => {
      const states = fixture.debugElement
        .query(By.directive(ClrControlContainer))
        .injector.get(NgControlService).states;
      const control = host.control();
      expect(states()[0].touched).toBe(false);

      fixture.destroy();
      control.markAsTouched();

      expect(states()[0].touched).toBe(false);
    });
  });

  describe('formControlName', () => {
    it('follows the control resolved by the form group', async () => {
      const fixture = TestBed.createComponent(FormControlNameHost);
      await fixture.whenStable();

      fixture.componentInstance.form.markAllAsTouched();
      await fixture.whenStable();

      expect(controlContainer(fixture).classList).toContain('clr-error');
      expect(text(fixture)).toBe('Name Required');
      fixture.destroy();
    });
  });

  describe('formControlName before clrControl', () => {
    it('follows a control that is disabled when it is created', async () => {
      const fixture = TestBed.createComponent(FormsFirstHost);
      await fixture.whenStable();
      expect(container(fixture).classList).toContain('clr-form-control-disabled');

      fixture.componentInstance.form.enable();
      fixture.componentInstance.form.markAllAsTouched();
      await fixture.whenStable();
      expect(container(fixture).classList).not.toContain('clr-form-control-disabled');
      expect(controlContainer(fixture).classList).toContain('clr-error');
      fixture.destroy();
    });
  });

  describe('per-control state', () => {
    let fixture: ComponentFixture<StateProbeHost>;
    let host: StateProbeHost;

    function probes(): HTMLInputElement[] {
      return Array.from(fixture.nativeElement.querySelectorAll('input'));
    }

    beforeEach(async () => {
      fixture = TestBed.createComponent(StateProbeHost);
      host = fixture.componentInstance;
      await fixture.whenStable();
    });

    afterEach(() => {
      fixture.destroy();
    });

    it('gives each control of a container its own state', async () => {
      host.second.disable();
      await fixture.whenStable();

      expect(probes().map(probe => probe.getAttribute('data-disabled'))).toEqual(['false', 'true', 'false']);
    });

    it('shows the container error once any control is touched and one is invalid', async () => {
      expect(controlContainer(fixture).classList).not.toContain('clr-error');

      host.first.markAsTouched();
      await fixture.whenStable();

      expect(controlContainer(fixture).classList).toContain('clr-error');
      expect(probes().map(probe => probe.getAttribute('data-touched'))).toEqual(['true', 'false', 'false']);
    });

    it('follows a control that has no container', async () => {
      host.alone.disable();
      host.alone.markAsTouched();
      await fixture.whenStable();

      const alone = fixture.nativeElement.querySelector('input.alone');
      expect(alone.getAttribute('data-disabled')).toBe('true');
      expect(alone.getAttribute('data-touched')).toBe('true');
    });
  });

  describe('layout and ids', () => {
    let fixture: ComponentFixture<LayoutHost>;
    let host: LayoutHost;

    function label(): HTMLLabelElement {
      return container(fixture).querySelector('label')!;
    }

    beforeEach(async () => {
      fixture = TestBed.createComponent(LayoutHost);
      host = fixture.componentInstance;
      await fixture.whenStable();
    });

    afterEach(() => {
      fixture.destroy();
    });

    it('sizes the label and the control from a later label size', async () => {
      expect(label().classList).toContain('clr-col-md-2');

      host.labelSize.set(4);
      await fixture.whenStable();

      expect(label().classList).toContain('clr-col-md-4');
      expect(label().classList).not.toContain('clr-col-md-2');
      expect(controlContainer(fixture).classList).toContain('clr-col-md-8');
    });

    it('drops the label grid classes for a later vertical layout and adds them back', async () => {
      host.layout.set('vertical');
      await fixture.whenStable();
      expect(label().classList).not.toContain('clr-col-12');
      expect(container(fixture).classList).not.toContain('clr-row');

      host.layout.set('horizontal');
      await fixture.whenStable();
      expect(label().classList).toContain('clr-col-12');
      expect(container(fixture).classList).toContain('clr-row');
    });

    it('drops the label grid classes when the grid is disabled after the first render', async () => {
      fixture.debugElement.query(By.directive(ClrControlLabel)).injector.get(ClrControlLabel).disableGrid();
      await fixture.whenStable();

      expect(label().classList).not.toContain('clr-col-12');
      expect(label().classList).not.toContain('clr-col-md-2');
    });

    it('ignores an invalid layout', async () => {
      host.layout.set('sideways');
      await fixture.whenStable();

      expect(fixture.nativeElement.querySelector('form').classList).toContain('clr-form-horizontal');
    });

    it('points the label and the helper at a changed input id', async () => {
      host.id.set('full-name');
      await fixture.whenStable();

      const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
      expect(input.id).toBe('full-name');
      expect(label().getAttribute('for')).toBe('full-name');
      expect(label().id).toBe('full-name-label');
      expect(container(fixture).querySelector('clr-control-helper')!.id).toBe('full-name-helper');
      expect(input.getAttribute('aria-describedby')).toBe('full-name-helper');
    });
  });

  describe('input in a child component', () => {
    it('catches up with emitEvent: false after the child view was checked', async () => {
      const fixture = TestBed.createComponent(ChildInputHost);
      await fixture.whenStable();

      fixture.componentInstance.control.disable({ emitEvent: false });
      fixture.changeDetectorRef.markForCheck();
      await fixture.whenStable();

      expect(container(fixture).classList).toContain('clr-form-control-disabled');
      fixture.destroy();
    });
  });

  describe('clrIfError', () => {
    it('renders a changed error payload', async () => {
      const fixture = TestBed.createComponent(ErrorPayloadHost);
      fixture.componentInstance.control.markAsTouched();
      await fixture.whenStable();
      expect(container(fixture).querySelector('clr-control-error')!.textContent!.trim()).toBe('2 of 5');

      fixture.componentInstance.control.setValue('abc');
      await fixture.whenStable();

      expect(container(fixture).querySelector('clr-control-error')!.textContent!.trim()).toBe('3 of 5');
      fixture.destroy();
    });

    it('shows the error once for a replaced control', async () => {
      const fixture = TestBed.createComponent(IfErrorHost);
      await fixture.whenStable();
      fixture.componentInstance.control().markAsTouched();
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelectorAll('clr-control-error').length).toBe(1);

      const next = new FormControl('Ada', Validators.required);
      next.markAsTouched();
      fixture.componentInstance.control.set(next);
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelectorAll('clr-control-error').length).toBe(0);

      next.setValue('');
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelectorAll('clr-control-error').length).toBe(1);
      fixture.destroy();
    });
  });

  describe('template-driven', () => {
    it('follows the disabled input and the model value', async () => {
      const fixture = TestBed.createComponent(TemplateDrivenHost);
      await fixture.whenStable();

      fixture.componentInstance.disabled.set(true);
      await fixture.whenStable();
      expect(container(fixture).classList).toContain('clr-form-control-disabled');

      fixture.componentInstance.disabled.set(false);
      await fixture.whenStable();
      fixture.nativeElement.querySelector('input').dispatchEvent(new Event('blur'));
      await fixture.whenStable();
      expect(text(fixture)).toBe('Name Required');
      fixture.destroy();
    });
  });
});
