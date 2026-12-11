/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, inject, Injectable, signal, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ZoomLevel, ZoomLevelService } from '@clr/addons/a11y';
import { ZoomLevelServiceMock } from '@clr/addons/testing';
import {
  OnStepActivate,
  Step,
  StepModel,
  StepModelHolder,
  StepValidationState,
  Var,
  WorkflowModelManager,
} from '@clr/addons/var';
import { delay, renderFixture } from '@clr/angular/utils/testing';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

import { AppfxWorkflowsModule } from './appfx-workflows.module';

class ConsumerModel implements StepModel {
  loading = false;
  validationState = new StepValidationState();
}

@Component({
  selector: 'consumer-step',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<p class="consumer-text">{{ text }}</p>`,
})
class ConsumerStep implements StepModelHolder, OnStepActivate {
  model!: ConsumerModel;
  text = 'initial';

  activate(): void {
    // Consumer steps don't have to do anything on activation.
  }
}

@Injectable()
class WorkflowState {
  readonly relevanceResult = new Subject<boolean>();
  readonly dependency = Var.of(true);
  readonly relevant = Var.of(true);
  readonly steps: Step[] = [{ title: 'Consumer step', componentClass: ConsumerStep, model: new ConsumerModel() }];
  readonly model = {};

  /** Adds a step whose relevance check waits for `relevanceResult`. */
  withPendingRelevanceCheck(): this {
    this.steps.push({
      title: 'Optional step',
      componentClass: ConsumerStep,
      model: new ConsumerModel(),
      isRelevant: Var.from(this.dependency).by((): Observable<boolean> => this.relevanceResult),
    });
    return this;
  }

  /** Adds a step that is relevant while `relevant` is true. */
  withRelevanceVar(): this {
    this.steps.push({
      title: 'Optional step',
      componentClass: ConsumerStep,
      model: new ConsumerModel(),
      isRelevant: this.relevant,
    });
    return this;
  }
}

const template = {
  wizard: `<appfx-wizard title="Workflow" [pages]="state.steps" [wizardModel]="state.model"></appfx-wizard>`,
  stepper: `<appfx-stepper [steps]="state.steps" [wizardModel]="state.model"></appfx-stepper>`,
  tabs: `<appfx-tabs [tabs]="state.steps" [model]="state.model"></appfx-tabs>`,
};

// The element each component renders per visible step
const stepElement = { wizard: 'clr-wizard-page', stepper: 'clr-stepper-panel', tabs: '[clrTabLink]' };

function host(name: keyof typeof template, changeDetection: ChangeDetectionStrategy) {
  @Component({
    selector: 'workflow-host',
    changeDetection,
    imports: [AppfxWorkflowsModule],
    template: template[name],
  })
  class WorkflowHost {
    readonly state = inject(WorkflowState);
  }
  return WorkflowHost;
}

describe('workflow change detection', () => {
  for (const name of Object.keys(template) as (keyof typeof template)[]) {
    describe(`appfx-${name}`, () => {
      let fixture: ComponentFixture<{ state: WorkflowState }>;

      function create(hostType: Type<{ state: WorkflowState }>, setUp?: (state: WorkflowState) => void) {
        const state = new WorkflowState();
        setUp?.(state);
        TestBed.configureTestingModule({
          // Importing the module here makes TestBed apply its scope again, after specs that declare its components.
          imports: [AppfxWorkflowsModule],
          providers: [{ provide: WorkflowState, useValue: state }],
        });
        fixture = TestBed.createComponent(hostType);
      }

      function query(selector: string): HTMLElement | null {
        return fixture.nativeElement.querySelector(selector);
      }

      function consumerStep(): ConsumerStep {
        return fixture.debugElement.query(By.directive(ConsumerStep)).componentInstance;
      }

      // After every async task, a Zone app checks all Eager views without any notification from the code.
      // `zoneTick()` does the same check from the root view here.
      describe('in a Zone app with an Eager host', () => {
        const zoneTick = () => renderFixture(fixture);

        beforeEach(async () => {
          create(host(name, ChangeDetectionStrategy.Eager));
          await fixture.whenStable();
        });

        it('renders a field that the consumer step sets from async code', () => {
          consumerStep().text = 'loaded';
          zoneTick();

          expect(query('.consumer-text')?.textContent).toBe('loaded');
        });

        it('shows the spinner while the consumer step model is loading', () => {
          const model = consumerStep().model;

          model.loading = true;
          zoneTick();
          expect(query('appfx-spinner')).not.toBeNull();

          model.loading = false;
          zoneTick();
          expect(query('appfx-spinner')).toBeNull();
        });

        it('renders errors that the consumer pushes into the validation state', () => {
          const errors = consumerStep().model.validationState.errors;

          errors.push('Name is required');
          zoneTick();
          errors.push('Name is too long');
          zoneTick();

          const texts = [...fixture.nativeElement.querySelectorAll('appfx-validation-banner .alert-text')];
          expect(texts.map(text => text.textContent)).toEqual(['Name is required', 'Name is too long']);
        });
      });

      describe('in an OnPush host', () => {
        it('renders a validation state that the consumer replaces', async () => {
          create(host(name, ChangeDetectionStrategy.OnPush));
          await fixture.whenStable();

          consumerStep().model.validationState.errors = ['Name is required'];
          await fixture.whenStable();

          expect(query('appfx-validation-banner .alert-text')?.textContent).toBe('Name is required');
        });

        it('shows the spinner until a pending relevance check completes', async () => {
          create(host(name, ChangeDetectionStrategy.OnPush), state => state.withPendingRelevanceCheck());
          await fixture.whenStable();
          expect(query('appfx-spinner')).not.toBeNull();

          fixture.componentInstance.state.relevanceResult.next(true);
          await fixture.whenStable();

          expect(query('appfx-spinner')).toBeNull();
          expect(query('.consumer-text')?.textContent).toBe('initial');
        });

        it('hides a step whose relevance changes after the first render', async () => {
          create(host(name, ChangeDetectionStrategy.OnPush), state => state.withRelevanceVar());
          await fixture.whenStable();
          expect(fixture.nativeElement.querySelectorAll(stepElement[name]).length).toBe(2);

          fixture.componentInstance.state.relevant.value = false;
          await fixture.whenStable();

          expect(fixture.nativeElement.querySelectorAll(stepElement[name]).length).toBe(1);
        });
      });

      it('keeps the consumer loading input apart from its own loading', async () => {
        create(host(name, ChangeDetectionStrategy.OnPush));
        await fixture.whenStable();
        const element = fixture.debugElement.query(By.css(`appfx-${name}`));
        const component = element.componentInstance as { loading: boolean; isLoading: boolean };
        const modelManager = element.injector.get(WorkflowModelManager);

        component.loading = true;
        modelManager.loading$.next(true);
        modelManager.loading$.next(false);
        // The tabs debounce the model manager's loading state.
        await delay(20);

        expect(component.loading).toBe(true);
        expect(component.isLoading).toBe(true);
      });
    });
  }

  describe('appfx-wizard re-opened while the first relevance check is pending', () => {
    @Component({
      selector: 'reopen-host',
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [AppfxWorkflowsModule],
      template: `<appfx-wizard
        title="Workflow"
        [pages]="state.steps"
        [wizardModel]="state.model"
        [opened]="opened()"
      />`,
    })
    class ReopenHost {
      readonly state = inject(WorkflowState);
      readonly opened = signal(true);
    }

    it('shows the pages once the check completes', async () => {
      const state = new WorkflowState().withPendingRelevanceCheck();
      TestBed.configureTestingModule({
        imports: [AppfxWorkflowsModule],
        providers: [{ provide: WorkflowState, useValue: state }],
      });
      const fixture = TestBed.createComponent(ReopenHost);
      await fixture.whenStable();

      fixture.componentInstance.opened.set(false);
      await fixture.whenStable();
      fixture.componentInstance.opened.set(true);
      await fixture.whenStable();
      state.relevanceResult.next(true);
      await fixture.whenStable();

      expect(fixture.nativeElement.querySelector('.consumer-text')?.textContent).toBe('initial');
    });
  });

  describe('zoom level changes in an OnPush host', () => {
    const zoomTemplate = {
      wizard: template.wizard,
      tabs: `<appfx-tabs [tabs]="state.steps" [model]="state.model" tabLayout="vertical"></appfx-tabs>`,
    };
    // What each component shows at 2x zoom
    const zoomed = { wizard: '.app-wizard.zoom2x', tabs: 'appfx-tab-links' };

    for (const name of Object.keys(zoomTemplate) as (keyof typeof zoomTemplate)[]) {
      it(`updates appfx-${name}`, async () => {
        @Component({
          selector: 'zoom-host',
          changeDetection: ChangeDetectionStrategy.OnPush,
          imports: [AppfxWorkflowsModule],
          template: zoomTemplate[name],
        })
        class ZoomHost {
          readonly state = inject(WorkflowState);
        }
        const zoomLevelService = new ZoomLevelServiceMock();
        TestBed.configureTestingModule({
          imports: [AppfxWorkflowsModule],
          providers: [{ provide: WorkflowState, useValue: new WorkflowState() }],
        });
        // The module provides the service, so the host's standalone injector needs the override too.
        TestBed.overrideProvider(ZoomLevelService, { useValue: zoomLevelService });
        const fixture = TestBed.createComponent(ZoomHost);
        await fixture.whenStable();
        expect(fixture.nativeElement.querySelector(zoomed[name])).toBeNull();

        zoomLevelService.resizeSubject.next(ZoomLevel.x2);
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelector(zoomed[name])).not.toBeNull();
      });

      it(`updates appfx-${name} from a ZoomLevelService double without level`, async () => {
        @Component({
          selector: 'zoom-host',
          changeDetection: ChangeDetectionStrategy.OnPush,
          imports: [AppfxWorkflowsModule],
          template: zoomTemplate[name],
        })
        class ZoomHost {
          readonly state = inject(WorkflowState);
        }
        const onChange = new BehaviorSubject(ZoomLevel.none);
        TestBed.configureTestingModule({
          imports: [AppfxWorkflowsModule],
          providers: [{ provide: WorkflowState, useValue: new WorkflowState() }],
        });
        TestBed.overrideProvider(ZoomLevelService, { useValue: { onChange } });
        const fixture = TestBed.createComponent(ZoomHost);
        await fixture.whenStable();

        onChange.next(ZoomLevel.x2);
        await fixture.whenStable();

        expect(fixture.nativeElement.querySelector(zoomed[name])).not.toBeNull();
      });
    }
  });
});
