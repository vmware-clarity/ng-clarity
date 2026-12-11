/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DebugElement, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WorkflowStrings } from '@clr/addons/workflow/strings';
import { ClrStackViewModule } from '@clr/angular/data/stack-view';
import { ClrIcon } from '@clr/angular/icon';
import { renderFixture } from '@clr/angular/utils/testing';

import { ErrorComponent } from './error.component';
import { ActivationError } from './interfaces';

interface ThisTest {
  fixture: ComponentFixture<ErrorComponent>;
  component: ErrorComponent;
  error: ActivationError;
  button: DebugElement;
  strings: WorkflowStrings;
}

function expandStackBlock(fixture: ComponentFixture<ErrorComponent>): void {
  const sbLabel = fixture.debugElement.query(By.css('.stack-block-label'));
  sbLabel.nativeElement.click();
  renderFixture(fixture);
}

describe('ErrorComponent', () => {
  let testContext: ThisTest;
  beforeEach(() => {
    testContext = {} as ThisTest;
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ClrStackViewModule, ClrIcon, CommonModule],
      declarations: [ErrorComponent],
      providers: [WorkflowStrings],
    });
    testContext.fixture = TestBed.createComponent(ErrorComponent);
    testContext.component = testContext.fixture.componentInstance;
    testContext.error = {
      data: {
        message: 'Error Message',
        stackTrace: 'Error stack trace',
      },
    };
    testContext.strings = TestBed.inject(WorkflowStrings);
    testContext.fixture.componentRef.setInput('error', testContext.error);
    renderFixture(testContext.fixture);
  });
  afterEach(() => {
    testContext.fixture.destroy();
  });

  describe('should render', () => {
    it('title', () => {
      const element = testContext.fixture.debugElement.query(By.css('.card-header span'));
      expect(element.nativeElement.innerText).toEqual(testContext.strings.error.title);
    });

    it('error loading description', () => {
      const element = testContext.fixture.debugElement.query(By.css('.card-block > div'));
      expect(element.nativeElement.innerText).toEqual(testContext.strings.error.description);
    });

    it('error details label', () => {
      const element = testContext.fixture.debugElement.query(By.css('clr-stack-view  clr-stack-block clr-stack-label'));
      expect(element.nativeElement.innerText).toEqual(testContext.strings.error.details);
    });

    it('error details message', () => {
      expandStackBlock(testContext.fixture);
      const element = testContext.fixture.debugElement.query(
        By.css('clr-stack-view  clr-stack-block .error-details-block span')
      );
      expect(element.nativeElement.innerText).toEqual(testContext.error.data.message as string);
    });

    it('error details stack trace', () => {
      expandStackBlock(testContext.fixture);
      const element = testContext.fixture.debugElement.query(
        By.css('clr-stack-view  clr-stack-block .error-details-block .stack-trace')
      );
      expect(element.nativeElement.innerText.trim()).toEqual(testContext.error.data.stackTrace as string);
    });

    it('error-details-block stack-view-key should not be visible', () => {
      expandStackBlock(testContext.fixture);
      const element: Element = testContext.fixture.debugElement.nativeElement;
      const stackViewKey = element.querySelector('.error-details-block div.stack-view-key');
      expect(stackViewKey).not.toBeNull();
      const computedStyle = getComputedStyle(stackViewKey as Element);
      expect(computedStyle.display).toEqual('none');
    });

    it('error-details-block stack-block-label is visible', () => {
      expandStackBlock(testContext.fixture);
      const element: Element = testContext.fixture.debugElement.nativeElement;
      const stackBlockLabel = element.querySelector('.error-details-block div.stack-block-label');
      expect(stackBlockLabel).not.toBeNull();
      const computedStyle = getComputedStyle(stackBlockLabel as Element);
      expect(computedStyle.display).not.toEqual('none');
    });
  });

  describe('retry button', () => {
    beforeEach(() => {
      testContext.button = testContext.fixture.debugElement.query(By.css('div.card-footer.text-right button'));
    });

    it('should have icon', () => {
      const icon = testContext.fixture.debugElement.query(By.css('div.card-footer.text-right button cds-icon'));
      expect(icon.nativeElement.attributes.getNamedItem('shape').value).toEqual('refresh');
    });

    it('should render retry text', () => {
      // `.btn` applies text-transform: uppercase, so innerText reflects the rendered case.
      expect(testContext.button.nativeElement.innerText.toLowerCase()).toEqual(
        testContext.strings.error.retry.toLowerCase()
      );
    });

    it('click, should emit retry event', () => {
      vi.spyOn(testContext.component.onRetry, 'emit');
      const button = testContext.fixture.debugElement.query(By.css('div.card-footer.text-right button')).nativeElement;
      button.click();
      expect(testContext.component.onRetry.emit).toHaveBeenCalled();
    });
  });
});

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<appfx-error [error]="error()" (onRetry)="retries = retries + 1"></appfx-error>',
})
class OnPushHostComponent {
  readonly error = signal<ActivationError>({ data: { message: 'First error' } } as ActivationError);
  retries = 0;
}

describe('ErrorComponent in an OnPush host', () => {
  let fixture: ComponentFixture<OnPushHostComponent>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ClrStackViewModule, ClrIcon, CommonModule],
      declarations: [ErrorComponent, OnPushHostComponent],
      providers: [WorkflowStrings],
    });
    fixture = TestBed.createComponent(OnPushHostComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.stack-block-label').click();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('renders a new error given after it was rendered', async () => {
    expect(fixture.nativeElement.querySelector('.error-details-block').textContent).toContain('First error');

    fixture.componentInstance.error.set({
      data: { message: 'Second error', stackTrace: 'at step' },
    } as ActivationError);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.error-details-block').textContent).toContain('Second error');
    expect(fixture.nativeElement.querySelector('.stack-trace').textContent.trim()).toBe('at step');
  });

  it('renders an error written from code', async () => {
    const component = fixture.debugElement.query(By.directive(ErrorComponent)).componentInstance as ErrorComponent;

    component.error = { data: { message: 'Written error' } } as ActivationError;
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.error-details-block').textContent).toContain('Written error');
  });

  it('emits retry', () => {
    fixture.nativeElement.querySelector('.card-footer button').click();

    expect(fixture.componentInstance.retries).toBe(1);
  });
});
