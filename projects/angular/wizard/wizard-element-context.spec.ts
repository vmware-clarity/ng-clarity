/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ClrContextService } from '@clr/angular/ai';
import { publishedOn, publishedState } from '@clr/angular/testing';
import {
  CLR_CONTEXT_IGNORE_ATTRIBUTE,
  CLR_CONTEXT_REDACT_ATTRIBUTE,
  ClrComponentContext,
  elementContextOf,
} from '@clr/angular/utils';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrWizardModule } from './wizard.module';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <clr-wizard [(clrWizardOpen)]="open">
      <clr-wizard-title>Provision</clr-wizard-title>
      <clr-wizard-page>
        <ng-template clrPageTitle>Identity</ng-template>
      </clr-wizard-page>
      <clr-wizard-page [clrWizardPageHasError]="true">
        <ng-template clrPageTitle>Networking</ng-template>
      </clr-wizard-page>
      <clr-wizard-page>
        <ng-template clrPageTitle>Review</ng-template>
      </clr-wizard-page>
    </clr-wizard>
  `,
  standalone: false,
})
class TestComponent {
  open = true;
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <clr-wizard [clrWizardOpen]="open">
      <clr-wizard-title>Provision</clr-wizard-title>
      <clr-wizard-page></clr-wizard-page>
    </clr-wizard>
  `,
  standalone: false,
})
class UntitledTestComponent {
  open = true;
}

describe('ClrWizard element context', () => {
  let fixture: ComponentFixture<TestComponent>;

  function wizard(): HTMLElement {
    return fixture.nativeElement.querySelector('clr-wizard');
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ClrWizardModule, NoopAnimationsModule],
      declarations: [TestComponent, UntitledTestComponent],
    });
    fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('publishes how many steps there are and which one is current', () => {
    const state = publishedState(wizard());

    expect(state.stepCount).toBe(3);
    expect(state.currentStepIndex).toBe(0);
  });

  it('publishes per-step completion and error, which live in CSS classes', () => {
    // The stepnav icon does carry a label for these, but it sits inside a button, and a
    // button is described as a leaf — so nothing reaches the icon.
    expect(publishedState(wizard()).steps).toEqual([
      { index: 0, title: 'Identity', current: true, complete: false, error: false, navigable: true },
      { index: 1, title: 'Networking', current: false, complete: false, error: true, navigable: false },
      { index: 2, title: 'Review', current: false, complete: false, error: false, navigable: false },
    ]);
  });

  it('publishes each step with the title its stepnav item shows', () => {
    // A snapshot that leaves out the stepnav, as the minimal preset does, still says
    // which step is which.
    const steps = publishedState(wizard()).steps as { title: string }[];

    expect(steps.map(step => step.title)).toEqual(['Identity', 'Networking', 'Review']);
  });

  it('publishes no title from a stepnav kept from agents', () => {
    for (const mark of [CLR_CONTEXT_IGNORE_ATTRIBUTE, CLR_CONTEXT_REDACT_ATTRIBUTE]) {
      const stepnav = wizard().querySelector('clr-wizard-stepnav') as HTMLElement;
      stepnav.setAttribute(mark, '');

      const steps = publishedState(wizard()).steps as Record<string, unknown>[];
      expect(
        steps.some(step => 'title' in step),
        mark
      ).toBe(false);
      stepnav.removeAttribute(mark);
    }
  });

  it('leaves excluded text inside a stepnav title out of the step title', () => {
    const title = wizard().querySelector('[id$="-step-title"]') as HTMLElement;
    title.insertAdjacentHTML('beforeend', '<span class="secret"> ACC-42</span>');

    const steps = publishedState(wizard(), { excludeSelectors: ['.secret'] }).steps as { title: string }[];
    expect(steps[0].title).toBe('Identity');
  });

  it('publishes a step without a title when its stepnav item shows none', () => {
    fixture.destroy();
    fixture = TestBed.createComponent(UntitledTestComponent);
    fixture.detectChanges();

    const steps = publishedState(wizard()).steps as Record<string, unknown>[];
    expect(steps.length).toBe(1);
    expect('title' in steps[0]).toBe(false);
  });

  // A modal-focused walk starts at clr-wizard, the custom element around the open dialog,
  // so the state the wizard publishes on its host reaches the snapshot.
  it('puts the published steps on the dialog node of a modal-focused snapshot', async () => {
    const snapshot = await TestBed.inject(ClrContextService).snapshot({ root: 'modal' });
    expect(snapshot.modal).toBe(true);

    const dialogs: ClrComponentContext[] = [];
    const visit = (nodes: ClrComponentContext[] | undefined) =>
      nodes?.forEach(node => {
        if (node.type === 'dialog') {
          dialogs.push(node);
        }
        visit(node.children);
      });
    visit(snapshot.components);

    expect(dialogs.length).toBe(1);
    expect(dialogs[0].state?.['stepCount']).toBe(3);
    expect(dialogs[0].state?.['currentStepIndex']).toBe(0);
    expect((dialogs[0].state?.['steps'] as { title: string }[]).map(step => step.title)).toEqual([
      'Identity',
      'Networking',
      'Review',
    ]);
  });

  it('publishes which steps can be navigated to, so an agent does not propose an unreachable one', () => {
    // A step is navigable once it, or the step before it, is complete — which no attribute
    // on the stepnav conveys.
    const steps = publishedState(wizard()).steps as { navigable: boolean }[];

    expect(steps.map(step => step.navigable)).toEqual([true, false, false]);
  });

  it('publishes nothing while the wizard is closed, which is not on the page', () => {
    fixture.componentInstance.open = false;
    renderFixture(fixture);

    expect(publishedOn(wizard())).toBeNull();
  });

  it('stops publishing once the wizard is destroyed', () => {
    const host = wizard();
    fixture.destroy();

    expect(elementContextOf(host)).toBeUndefined();
  });
});
