/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, input, PLATFORM_ID, signal, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ControlClassService, LayoutService, NgControlService } from '@clr/angular/forms/common';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrRange } from './range';
import { ClrRangeContainer } from './range-container';
import { ClrRangeModule } from './range.module';
import { ContainerNoLabelSpec, ReactiveSpec, TemplateDrivenSpec } from '../tests/container';
import {
  ContainerChangeDetectionSpec,
  ContainerTestHostOptions,
  containerTestHosts,
  eachContainerHost,
} from '../tests/onpush-container';

@Component({
  template: `
    <clr-range-container [clrRangeHasProgress]="true">
      <label>Server</label>
      <input type="range" clrRange [value]="50" />
    </clr-range-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
class ProgressTest {}

@Component({
  template: `
    <clr-range-container>
      <input name="model" clrRange required [(ngModel)]="model" [disabled]="disabled" />
      <label>Hello World</label>
      <clr-control-helper>Helper text</clr-control-helper>
      <clr-control-error>Must be at least 5 characters</clr-control-error>
      <clr-control-success>Valid</clr-control-success>
    </clr-range-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class SimpleTest {
  disabled = false;
  model = '';
}

@Component({
  template: `
    <clr-range-container>
      <input clrRange name="model" [(ngModel)]="model" />
      <clr-control-helper>Helper text</clr-control-helper>
    </clr-range-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class NoLabelTest {}

@Component({
  template: `
    <form [formGroup]="form">
      <clr-range-container>
        <input clrRange formControlName="model" />
        <label>Hello World</label>
        <clr-control-helper>Helper text</clr-control-helper>
        <clr-control-error>Must be at least 5 characters</clr-control-error>
        <clr-control-success>Valid</clr-control-success>
      </clr-range-container>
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

/** Shows its content the way a tab does: `[hidden]` in its own view, applied after the consumer's content hooks. */
@Component({
  selector: 'test-hidden-content',
  template: `<div [hidden]="!shown()"><ng-content></ng-content></div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HiddenContent {
  readonly shown = input(false);
}

/** Shows its content the way a modal does: `@if` in its own view. */
@Component({
  selector: 'test-conditional-content',
  template: `
    @if (shown()) {
      <ng-content></ng-content>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ConditionalContent {
  readonly shown = input(false);
}

function revealHost(wrapper: Type<unknown>, selector: string) {
  @Component({
    imports: [ReactiveFormsModule, ClrRangeModule, wrapper],
    template: `
      <${selector} [shown]="shown()">
        <clr-range-container [clrRangeHasProgress]="true">
          <input type="range" clrRange [formControl]="control" />
        </clr-range-container>
      </${selector}>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
  })
  class RevealHost {
    readonly shown = signal(false);
    readonly control = new FormControl(60);
  }
  return RevealHost;
}

@Component({
  imports: [ReactiveFormsModule, ClrRangeModule],
  template: `
    <clr-range-container>
      <input type="range" clrRange [max]="max()" [formControl]="control" />
    </clr-range-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BoundsHost {
  readonly max = signal(100);
  readonly control = new FormControl(50);
}

/** The track width is observed, so it arrives after the browser lays the input out. */
async function afterLayout(settle: () => Promise<void>) {
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await settle();
}

const hostOptions: ContainerTestHostOptions = {
  imports: [ClrRangeModule],
  container: 'clr-range-container',
  controlMarkup: '<input type="range" clrRange [formControl]="control" />',
  initialValue: 0,
  validValue: 50,
  validator: Validators.min(10),
};

describe('Radio component', () => {
  describe('ClrRangeContainer', () => {
    ContainerNoLabelSpec(ClrRangeContainer, ClrRange, NoLabelTest);
    TemplateDrivenSpec(ClrRangeContainer, ClrRange, SimpleTest, '.clr-range-wrapper [clrRange]');
    ReactiveSpec(ClrRangeContainer, ClrRange, ReactiveTest, '.clr-range-wrapper [clrRange]');
  });

  const layout = new LayoutService();

  it('returns an empty fill width before the track is measured', () => {
    const container = TestBed.runInInjectionContext(
      () => new ClrRangeContainer(layout, new ControlClassService(layout), new NgControlService())
    );
    expect(container.getRangeProgressFillWidth()).toBe('');
  });

  it('does not observe the track on the server', async () => {
    const observer = vi.fn();
    vi.stubGlobal('ResizeObserver', observer);
    try {
      TestBed.configureTestingModule({
        imports: [ClrRangeModule],
        declarations: [ProgressTest],
        providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
      });
      const fixture = TestBed.createComponent(ProgressTest);
      await fixture.whenStable();
      expect(observer).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  ContainerChangeDetectionSpec(hostOptions);

  describe('ClrRangeContainer progress fill', () => {
    eachContainerHost(
      'clr-range-container',
      containerTestHosts({ ...hostOptions, containerAttributes: '[clrRangeHasProgress]="true"' }),
      context => {
        function input() {
          return context().containerEl.querySelector('input')!;
        }
        function fillWidth() {
          return parseFloat(context().containerEl.querySelector<HTMLElement>('.fill-input')!.style.width);
        }

        it('follows a value set from consumer code', async () => {
          const { host, settle } = context();
          const width = input().offsetWidth;

          host.control.setValue(25);
          await afterLayout(settle);
          expect(fillWidth()).toBeCloseTo(width / 4);

          host.control.setValue(100);
          await settle();
          expect(fillWidth()).toBeCloseTo(width);
        });

        it('follows the value the user drags to', async () => {
          const { settle } = context();
          const width = input().offsetWidth;

          input().value = '75';
          input().dispatchEvent(new Event('input'));
          await afterLayout(settle);
          expect(fillWidth()).toBeCloseTo((width * 3) / 4);
        });
      }
    );

    for (const [name, wrapper, selector] of [
      ['a tab (hidden content)', HiddenContent, 'test-hidden-content'],
      ['a modal (conditional content)', ConditionalContent, 'test-conditional-content'],
    ] as const) {
      it(`measures the track when ${name} shows the range`, async () => {
        const host = revealHost(wrapper, selector);
        TestBed.configureTestingModule({ imports: [host] });
        const fixture = TestBed.createComponent(host);
        const settle = () => fixture.whenStable();
        await afterLayout(settle);

        fixture.componentInstance.shown.set(true);
        await afterLayout(settle);

        const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
        const fill: HTMLElement = fixture.nativeElement.querySelector('.fill-input');
        expect(input.offsetWidth).toBeGreaterThan(0);
        expect(parseFloat(fill.style.width)).toBeCloseTo(input.offsetWidth * 0.6);
        fixture.destroy();
      });
    }

    describe('in an OnPush host', () => {
      let fixture: ComponentFixture<BoundsHost>;
      const settle = () => fixture.whenStable();
      function fillWidth() {
        return parseFloat(fixture.nativeElement.querySelector('.fill-input').style.width);
      }

      beforeEach(async () => {
        TestBed.configureTestingModule({ imports: [BoundsHost] });
        fixture = TestBed.createComponent(BoundsHost);
        await settle();
      });

      afterEach(() => fixture.destroy());

      it('shows the fill when code sets hasProgress', async () => {
        const container = fixture.debugElement.query(By.directive(ClrRangeContainer)).componentInstance;
        expect(fixture.nativeElement.querySelector('.fill-input')).toBeNull();

        container.hasProgress = true;
        await afterLayout(settle);

        const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
        expect(fillWidth()).toBeCloseTo(input.offsetWidth / 2);
      });

      it('follows a max bound from a signal', async () => {
        fixture.debugElement.query(By.directive(ClrRangeContainer)).componentInstance.hasProgress = true;
        await afterLayout(settle);

        fixture.componentInstance.max.set(200);
        await settle();

        const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
        expect(fillWidth()).toBeCloseTo(input.offsetWidth / 4);
      });
    });

    it('follows a changed max on the next application check (Zone.js)', async () => {
      const { eager } = containerTestHosts({ ...hostOptions, containerAttributes: '[clrRangeHasProgress]="true"' });
      TestBed.configureTestingModule({ imports: [eager] });
      const fixture = TestBed.createComponent(eager);
      fixture.componentInstance.control.setValue(50);
      await afterLayout(async () => renderFixture(fixture));
      const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
      const fill: HTMLElement = fixture.nativeElement.querySelector('.fill-input');
      expect(parseFloat(fill.style.width)).toBeCloseTo(input.offsetWidth / 2);

      input.max = '200';
      renderFixture(fixture);

      expect(parseFloat(fill.style.width)).toBeCloseTo(input.offsetWidth / 4);
      fixture.destroy();
    });
  });
});
