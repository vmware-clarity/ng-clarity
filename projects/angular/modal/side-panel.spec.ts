/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ClarityIcons, pinIcon, unpinIcon } from '@clr/angular/icon';
import { delay, enableCssAnimations, expectActiveElementToBe } from '@clr/angular/testing';
import { CdkTrapFocusModule, CdkTrapFocusModule_CdkTrapFocus } from '@clr/angular/utils';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrSidePanel } from './side-panel';
import { ClrSidePanelModule } from './side-panel.module';

@Component({
  template: `
    <clr-side-panel
      [(clrSidePanelOpen)]="opened"
      [clrSidePanelClosable]="closable"
      [clrSidePanelCloseButtonAriaLabel]="closeButtonAriaLabel"
      [clrSidePanelSize]="size"
    >
      <h4 class="side-panel-title">Title</h4>
      <div class="side-panel-body">
        <p>Body</p>
      </div>
      <div class="side-panel-footer">
        <button (click)="opened = false">Footer</button>
      </div>
    </clr-side-panel>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {
  @ViewChild(ClrSidePanel) sidePanelInstance: ClrSidePanel;

  opened = true;
  closable = true;
  closeButtonAriaLabel: string = undefined;
  size = '';
}

@Component({
  template: `
    <clr-side-panel [(clrSidePanelOpen)]="opened">
      <h4 class="side-panel-title">Title</h4>
      <div class="side-panel-body">
        <p>Body</p>
      </div>
      <div class="side-panel-footer">
        <button (click)="opened = false">Footer</button>
      </div>
    </clr-side-panel>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestDefaultsComponent {
  opened = true;
}

@Component({
  template: `
    <clr-side-panel [(clrSidePanelOpen)]="opened" [clrSidePanelPosition]="position">
      <div class="side-panel-body">Body</div>
    </clr-side-panel>
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
class PositionTestComponent {
  opened = false;
  position = 'right';
}

describe('Side Panel', () => {
  let fixture: ComponentFixture<TestComponent>;
  let compiled: HTMLElement;
  let sidePanel: ClrSidePanel;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [CdkTrapFocusModule, ClrSidePanelModule],
      declarations: [TestComponent, TestDefaultsComponent],
    });

    fixture = TestBed.createComponent(TestComponent);
    renderFixture(fixture);
    compiled = fixture.nativeElement;
    sidePanel = fixture.componentInstance.sidePanelInstance;

    await fixture.whenStable();
  });

  async function flushAndExpectOpen(componentFixture: ComponentFixture<any>, open: boolean) {
    renderFixture(componentFixture);
    await delay();

    const text: string = componentFixture.nativeElement.textContent.trim();
    if (open) {
      expect(text).not.toBe('');
    } else {
      expect(text).toBe('');
    }
  }

  it('projects content', async () => {
    expect(compiled.textContent).toMatch(/Title/);
    expect(compiled.textContent).toMatch(/Body/);
    expect(compiled.textContent).toMatch(/Footer/);
  });

  it('should set aria-hidden attribute to false if opened', async () => {
    fixture.componentInstance.opened = false;
    renderFixture(fixture);
    expect(compiled.querySelector('.modal-dialog')).toBeNull();
    // open modal
    sidePanel.open();
    renderFixture(fixture);
    expect(compiled.querySelector('.modal-dialog').getAttribute('aria-hidden')).toBe('false');
  });

  it('shows and hides the side panel based on the clrSidePanelOpen input', async () => {
    fixture.componentInstance.opened = false;
    await flushAndExpectOpen(fixture, false);

    fixture.componentInstance.opened = true;
    await flushAndExpectOpen(fixture, true);
  });

  it('exposes open() and close() methods', async () => {
    sidePanel.close();
    await flushAndExpectOpen(fixture, false);

    sidePanel.open();
    await flushAndExpectOpen(fixture, true);
  });

  it('should not open if already opened', async () => {
    vi.spyOn(sidePanel.openChange, 'emit').mockImplementation(() => undefined);
    sidePanel.open();
    expect(sidePanel.openChange.emit).not.toHaveBeenCalled();
  });

  it('should not close when already closed', async () => {
    fixture.componentInstance.opened = false;
    vi.spyOn(sidePanel, 'close').mockImplementation(() => undefined);
    expect(sidePanel.close).not.toHaveBeenCalled();
  });

  it('should not throw an error when close is called on an already closed side panel', async () => {
    // Close the test side panel
    fixture.componentInstance.sidePanelInstance.close();
    renderFixture(fixture);
    // App should not throw an error when already closed.
    expect(() => {
      fixture.componentInstance.sidePanelInstance.close();
      renderFixture(fixture);
    }).not.toThrow();
  });

  it('offers two-way binding on clrSidePanelOpen', async () => {
    expect(fixture.componentInstance.opened).toBe(true);
    sidePanel.close();
    renderFixture(fixture);
    await delay();
    expect(fixture.componentInstance.opened).toBe(false);
  });

  it('focuses on the title when opened', async () => {
    expectActiveElementToBe(fixture.nativeElement.querySelector('.modal-title-wrapper'));
  });

  it('supports a clrSidePanelSize option', async () => {
    expect(compiled.querySelector('.modal-sm')).toBeNull();
    expect(compiled.querySelector('.modal-lg')).toBeNull();

    fixture.componentInstance.size = 'sm';
    renderFixture(fixture);

    expect(compiled.querySelector('.modal-sm')).not.toBeNull();
    expect(compiled.querySelector('.modal-lg')).toBeNull();

    fixture.componentInstance.size = 'lg';
    renderFixture(fixture);

    expect(compiled.querySelector('.modal-sm')).toBeNull();
    expect(compiled.querySelector('.modal-lg')).not.toBeNull();

    fixture.componentInstance.size = 'full-screen';
    renderFixture(fixture);

    expect(compiled.querySelector('.modal-lg')).toBeNull();
    expect(compiled.querySelector('.modal-full-screen')).not.toBeNull();
  });

  it('should be closed on backdrop click by default', async () => {
    const defaultsFixture = TestBed.createComponent(TestDefaultsComponent);
    renderFixture(defaultsFixture);
    compiled = defaultsFixture.nativeElement;

    const backdrop: HTMLElement = compiled.querySelector('.modal-backdrop');

    backdrop.click();
    await flushAndExpectOpen(defaultsFixture, false);
    defaultsFixture.destroy();
  });

  it('traps user focus', () => {
    renderFixture(fixture);
    const focusTrap = fixture.debugElement.query(By.directive(CdkTrapFocusModule_CdkTrapFocus));

    expect(focusTrap).toBeTruthy();
  });

  it('close button should have default aria-label', () => {
    expect(compiled.querySelector('.close').getAttribute('aria-label')).toBe('Close');
  });

  it('close button should have customizable aria-label', () => {
    fixture.componentInstance.closeButtonAriaLabel = 'custom close label';
    renderFixture(fixture);

    expect(compiled.querySelector('.close').getAttribute('aria-label')).toBe('custom close label');
  });

  it('should add expected aria-labelledby', () => {
    // open side panel
    sidePanel.open();
    renderFixture(fixture);
    expect(compiled.querySelector('.modal-dialog').getAttribute('aria-labelledby')).toBeTruthy();
  });

  it('should have text based boundaries for screen readers', async () => {
    // MacOS + Voice Over does not properly isolate side panel content so
    // we must give screen reader users text based warnings when they
    // are entering and leaving side panel content.
    sidePanel.open();
    renderFixture(fixture);
    const messages = compiled.querySelectorAll<HTMLElement>('.clr-sr-only');
    expect(messages[0].innerText).toBe('Beginning of Modal Content');
    expect(messages[1].innerText).toBe('End of Modal Content');
  });

  it('renders the title before the close button', async () => {
    const modalHeader = compiled.querySelector('.modal-header--accessible');
    expect(modalHeader.children.length).toBeGreaterThanOrEqual(2);

    const maybeTitleWrapper = modalHeader.children[0];
    const maybleCloseButton = modalHeader.children[1];
    expect(maybeTitleWrapper.classList.contains('modal-title-wrapper')).toBe(true);
    expect(maybleCloseButton.classList.contains('close')).toBe(true);
  });

  it('should NOT add pinned classes to modalHost when panel is closed with pinned=true by default', () => {
    const testFixture = TestBed.createComponent(TestComponent);
    const testComponent = testFixture.componentInstance;
    testComponent.opened = false;
    renderFixture(testFixture);

    // Set pinned=true while panel is closed
    testComponent.sidePanelInstance.pinned = true;
    renderFixture(testFixture);

    const host = document.body;
    const hasPinnedClass = Array.from(host.classList).some(c => c.startsWith('clr-side-panel-pinned-'));
    expect(hasPinnedClass).toBe(false);
    testFixture.destroy();
  });

  it('should add pinned classes to modalHost when panel is open with pinned=true', () => {
    const testFixture = TestBed.createComponent(TestComponent);
    const testComponent = testFixture.componentInstance;
    testComponent.opened = true;
    renderFixture(testFixture);

    // Set pinned=true while panel is open
    testComponent.sidePanelInstance.pinned = true;
    renderFixture(testFixture);

    const host = document.body;
    const hasPinnedClass = Array.from(host.classList).some(c => c.startsWith('clr-side-panel-pinned-'));
    expect(hasPinnedClass).toBe(true);
    testFixture.destroy();
  });

  it('registers the pin and unpin icons', () => {
    vi.spyOn(ClarityIcons, 'addIcons').mockImplementation(() => undefined);

    const testFixture = TestBed.createComponent(TestComponent);
    renderFixture(testFixture);

    expect(ClarityIcons.addIcons).toHaveBeenCalledWith(pinIcon, unpinIcon);
    testFixture.destroy();
  });
});

describe('Side Panel with animations', () => {
  let fixture: ComponentFixture<PositionTestComponent>;
  let restoreAnimations: () => void;

  beforeEach(() => {
    restoreAnimations = enableCssAnimations();
    TestBed.configureTestingModule({
      imports: [CdkTrapFocusModule, ClrSidePanelModule],
      declarations: [PositionTestComponent],
      animationsEnabled: true,
    });
    fixture = TestBed.createComponent(PositionTestComponent);
  });

  afterEach(() => {
    fixture.destroy();
    restoreAnimations();
  });

  async function openAt(position: string) {
    fixture.componentInstance.position = position;
    renderFixture(fixture);
    fixture.componentInstance.opened = true;
    renderFixture(fixture);
    await delay();
  }

  it('slides in from the right', async () => {
    await openAt('right');
    expect(fixture.nativeElement.querySelector('.modal-dialog').classList).toContain('clr-fade-slide-left-enter');
  });

  it('slides in from the bottom', async () => {
    await openAt('bottom');
    expect(fixture.nativeElement.querySelector('.modal-dialog').classList).toContain('clr-fade-slide-up-enter');
  });
});
