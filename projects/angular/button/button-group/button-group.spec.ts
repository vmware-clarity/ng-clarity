/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClrPopoverPosition } from '@clr/angular/popover/common';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrButtonGroup } from './button-group';
import { ClrButtonGroupModule } from './button-group.module';

describe('Button Group Directives', () => {
  describe('Button Group', () => {
    let fixture: ComponentFixture<any>;
    let compiled: any;
    let testBtnGroup: ClrButtonGroup;

    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [ClrButtonGroupModule],
        declarations: [
          BtnGroupInlineViewContainer,
          BtnGroupBothViewContainersTest,
          BtnGroupMenuViewContainer,
          BtnGroupFlipTest1,
          BtnGroupFlipTest2,
          BtnGroupProjectionUpdateTest,
          BtnGroupEHCAIWCTest,
        ],
      });
    });

    describe('Buttons in Inline Buttons View Container', () => {
      beforeEach(() => {
        fixture = TestBed.createComponent(BtnGroupInlineViewContainer);
        renderFixture(fixture);
        compiled = fixture.nativeElement;
        testBtnGroup = fixture.componentInstance.btnGroup;
      });

      afterEach(() => {
        fixture.destroy();
      });

      it('renders all the inline buttons', () => {
        expect(compiled.textContent).toMatch(/Button 1/);
        expect(compiled.textContent).toMatch(/Button 2/);
        expect(compiled.textContent).toMatch(/Button 3/);
        expect(compiled.textContent).toMatch(/Button 4/);
        expect(compiled.textContent).toMatch(/Button 5/);
      });

      it('does not render the overflow', () => {
        const overflow: HTMLElement = compiled.querySelector('.btn-group-overflow');
        expect(overflow).toBeNull();
      });

      it('renders all buttons in the inline buttons view container', () => {
        const btnGroupChildrenCompiled: HTMLCollection = compiled.children[0].children;
        expect(btnGroupChildrenCompiled.length).toBe(5);

        // Should be a button
        expect(btnGroupChildrenCompiled[0].classList.contains('btn')).toBe(true);
        expect(btnGroupChildrenCompiled[1].classList.contains('btn')).toBe(true);
        expect(btnGroupChildrenCompiled[2].classList.contains('btn')).toBe(true);
        expect(btnGroupChildrenCompiled[3].classList.contains('btn')).toBe(true);
        expect(btnGroupChildrenCompiled[4].classList.contains('btn')).toBe(true);
      });
    });

    describe('Buttons in both View Containers', () => {
      beforeEach(() => {
        fixture = TestBed.createComponent(BtnGroupBothViewContainersTest);
        renderFixture(fixture);
        compiled = fixture.nativeElement;
        testBtnGroup = fixture.componentInstance.btnGroup;
      });

      afterEach(() => {
        fixture.destroy();
      });

      it('renders the inline buttons', () => {
        expect(compiled.textContent).toMatch(/Button 1/);
        expect(compiled.textContent).toMatch(/Button 2/);
        expect(compiled.textContent).not.toMatch(/Button 3/);
        expect(compiled.textContent).not.toMatch(/Button 4/);
        expect(compiled.textContent).not.toMatch(/Button 5/);
      });

      it('initializes the button groups based on the clrInMenu input', () => {
        expect(testBtnGroup.inlineButtons.length).toBe(2);
        expect(testBtnGroup.menuButtons.length).toBe(3);
      });

      it('should be able to set toggle button aria-label text', async () => {
        const dropdownToggle: HTMLElement = compiled.querySelector('.dropdown-toggle');
        expect(dropdownToggle.getAttribute('aria-label')).toBe('Button Group Menu Toggle');
      });

      it('falls back to the default clrMenuPosition for an invalid value', () => {
        testBtnGroup.menuPosition = ClrPopoverPosition.TOP_RIGHT;
        expect(testBtnGroup.menuPosition).toBe(ClrPopoverPosition.TOP_RIGHT);
        testBtnGroup.menuPosition = 'invalid';
        expect(testBtnGroup.menuPosition).toBe(ClrPopoverPosition.BOTTOM_LEFT);
      });

      it('overflow is visible when atleast one button exists in the menu', () => {
        const overflow: HTMLElement = compiled.querySelector('.btn-group-overflow');
        expect(overflow).not.toBeNull();
      });

      it('renders inline buttons in the inline buttons view container', () => {
        const btnGroupChildrenCompiled: HTMLCollection = compiled.children[0].children;
        expect(btnGroupChildrenCompiled.length).toBe(3);

        // Should be a button
        expect(btnGroupChildrenCompiled[0].classList.contains('btn')).toBe(true);
        expect(btnGroupChildrenCompiled[1].classList.contains('btn')).toBe(true);

        // Should be the overflow
        expect(btnGroupChildrenCompiled[2].classList.contains('btn')).toBe(false);
        expect(btnGroupChildrenCompiled[2].classList.contains('btn-group-overflow')).toBe(true);
      });

      it('renders menu buttons in the menu buttons view container', () => {
        const dropdownToggle: HTMLElement = compiled.querySelector('.dropdown-toggle');
        dropdownToggle.click();

        renderFixture(fixture);

        const dropdownMenu: HTMLElement = document.querySelector('.dropdown-menu')!;
        expect(dropdownMenu.children.length).toBe(3);

        // Should be a button
        expect(dropdownMenu.children[0].classList.contains('btn')).toBe(true);
        expect(dropdownMenu.children[1].classList.contains('btn')).toBe(true);
        expect(dropdownMenu.children[2].classList.contains('btn')).toBe(true);
      });
    });

    describe('Flip Test 1', () => {
      beforeEach(() => {
        fixture = TestBed.createComponent(BtnGroupFlipTest1);
        renderFixture(fixture);
        compiled = fixture.nativeElement;
        testBtnGroup = fixture.componentInstance.btnGroup;
      });

      afterEach(() => {
        fixture.destroy();
      });

      it('renders all the inline buttons', () => {
        expect(compiled.textContent).toMatch(/Button 1/);
        expect(compiled.textContent).toMatch(/Button 2/);
        expect(compiled.textContent).toMatch(/Button 3/);
        expect(compiled.textContent).toMatch(/Button 4/);
        expect(compiled.textContent).toMatch(/Button 5/);
      });

      it('initializes the buttons correctly', () => {
        expect(testBtnGroup.inlineButtons.length).toBe(5);
        expect(testBtnGroup.menuButtons.length).toBe(0);
      });

      it('does not render the overflow initially', () => {
        const overflow: HTMLElement = compiled.querySelector('.btn-group-overflow');
        expect(overflow).toBeNull();
      });

      it('renders all buttons in the inline buttons view container', () => {
        const btnGroupChildrenCompiled: HTMLCollection = compiled.children[0].children;
        expect(btnGroupChildrenCompiled.length).toBe(5);

        // Should be a button
        expect(btnGroupChildrenCompiled[0].classList.contains('btn')).toBe(true);
        expect(btnGroupChildrenCompiled[1].classList.contains('btn')).toBe(true);
        expect(btnGroupChildrenCompiled[2].classList.contains('btn')).toBe(true);
        expect(btnGroupChildrenCompiled[3].classList.contains('btn')).toBe(true);
        expect(btnGroupChildrenCompiled[4].classList.contains('btn')).toBe(true);
      });

      it('re-initializes the buttons correctly when the clrInMenu Input is set to true', () => {
        fixture.componentInstance.flip = true;

        renderFixture(fixture);

        expect(testBtnGroup.inlineButtons.length).toBe(4);
        expect(testBtnGroup.menuButtons.length).toBe(1);
      });

      it('renders the overflow when the clrInMenu Input is set to true', () => {
        let overflow: HTMLElement = compiled.querySelector('.btn-group-overflow');
        expect(overflow).toBeNull();

        fixture.componentInstance.flip = true;

        renderFixture(fixture);
        overflow = compiled.querySelector('.btn-group-overflow');
        expect(overflow).not.toBeNull();
      });

      it('renders the overflow when the clrInMenu Input is set to true', () => {
        let overflow: HTMLElement = compiled.querySelector('.btn-group-overflow');
        expect(overflow).toBeNull();

        fixture.componentInstance.flip = true;

        renderFixture(fixture);
        overflow = compiled.querySelector('.btn-group-overflow');
        expect(overflow).not.toBeNull();
      });

      it('renders only the inline buttons in the menu view container', () => {
        fixture.componentInstance.flip = true;

        renderFixture(fixture);

        expect(compiled.textContent).toMatch(/Button 1/);
        expect(compiled.textContent).toMatch(/Button 2/);
        expect(compiled.textContent).toMatch(/Button 3/);
        expect(compiled.textContent).toMatch(/Button 4/);
      });

      it('renders all buttons in the menu view container', () => {
        fixture.componentInstance.flip = true;

        renderFixture(fixture);

        const dropdownToggle: HTMLElement = compiled.querySelector('.dropdown-toggle');
        dropdownToggle.click();

        renderFixture(fixture);

        const overflowMenu: HTMLElement = document.querySelector('.dropdown-menu')!;

        expect(overflowMenu.children.length).toBe(1);

        // Should be a button
        expect(overflowMenu.children[0].classList.contains('btn')).toBe(true);
        expect(overflowMenu.children[0].textContent).toMatch(/Button 5/);
      });
    });

    describe('Flip Test 2', () => {
      beforeEach(() => {
        fixture = TestBed.createComponent(BtnGroupFlipTest2);
        renderFixture(fixture);
        compiled = fixture.nativeElement;
        testBtnGroup = fixture.componentInstance.btnGroup;
      });

      afterEach(() => {
        fixture.destroy();
      });

      it('projects the inline buttons projected by the user', () => {
        expect(compiled.textContent).toMatch(/Button 1/);
        expect(compiled.textContent).toMatch(/Button 2/);
        expect(compiled.textContent).toMatch(/Button 3/);
        expect(compiled.textContent).toMatch(/Button 4/);
        expect(compiled.textContent).not.toMatch(/Button 5/);
      });

      it('projects the menu buttons projected by the user when the menu is open', () => {
        const dropdownToggle: HTMLElement = compiled.querySelector('.dropdown-toggle');
        dropdownToggle.click();

        renderFixture(fixture);
        const overflow = document.querySelector('.dropdown-menu');

        expect(overflow!.textContent).toMatch(/Button 5/);
      });

      it('renders the overflow initially', () => {
        const overflow: HTMLElement = compiled.querySelector('.btn-group-overflow');
        expect(overflow).not.toBeNull();
      });

      it('initializes the buttons correctly', () => {
        expect(testBtnGroup.inlineButtons.length).toBe(4);
        expect(testBtnGroup.menuButtons.length).toBe(1);
      });

      it('does not hide the overflow clrInMenu Input is set to toggled', () => {
        let overflow: HTMLElement = compiled.querySelector('.btn-group-overflow');
        expect(overflow).not.toBeNull();

        fixture.componentInstance.flip = true;

        renderFixture(fixture);
        overflow = compiled.querySelector('.btn-group-overflow');
        expect(overflow).not.toBeNull();

        fixture.componentInstance.flip = true;
        renderFixture(fixture);
        overflow = compiled.querySelector('.btn-group-overflow');
        expect(overflow).not.toBeNull();
      });
    });

    describe('Content Projection Update', () => {
      beforeEach(() => {
        fixture = TestBed.createComponent(BtnGroupProjectionUpdateTest);
        renderFixture(fixture);
        compiled = fixture.nativeElement;
        testBtnGroup = fixture.componentInstance.btnGroup;
      });

      afterEach(() => {
        fixture.destroy();
      });

      it('initializes the buttons correctly', () => {
        expect(testBtnGroup.inlineButtons.length).toBe(3);
        expect(testBtnGroup.menuButtons.length).toBe(2);
      });

      it('projects the inline buttons', () => {
        expect(compiled.textContent).toMatch(/Button 1/);
        expect(compiled.textContent).toMatch(/Button 2/);
        expect(compiled.textContent).toMatch(/Button 3/);
        expect(compiled.textContent).not.toMatch(/Button 4/);
        expect(compiled.textContent).not.toMatch(/Button 5/);
      });

      it('renders the overflow initially', () => {
        const overflow: HTMLElement = compiled.querySelector('.btn-group-overflow');
        expect(overflow).not.toBeNull();
      });

      it('hides the overflow when there are no buttons in it', () => {
        fixture.componentInstance.show = false;

        renderFixture(fixture);

        const overflow: HTMLElement = compiled.querySelector('.btn-group-overflow');
        expect(overflow).toBeNull();
      });

      it('shows only the projected buttons', () => {
        fixture.componentInstance.show = false;

        renderFixture(fixture);

        expect(compiled.textContent).toMatch(/Button 1/);
        expect(compiled.textContent).toMatch(/Button 3/);

        fixture.componentInstance.show = true;

        renderFixture(fixture);

        expect(compiled.textContent).toMatch(/Button 1/);
        expect(compiled.textContent).toMatch(/Button 2/);
        expect(compiled.textContent).toMatch(/Button 3/);
      });

      it('re-initializes the buttons correctly when the content projection is updated', () => {
        fixture.componentInstance.show = false;

        renderFixture(fixture);

        expect(testBtnGroup.inlineButtons.length).toBe(2);
        expect(testBtnGroup.menuButtons.length).toBe(0);
      });
    });

    /* This feature is not recommended but we are just testing the fallback */
    describe('Buttons in Menu View Container', () => {
      beforeEach(() => {
        fixture = TestBed.createComponent(BtnGroupMenuViewContainer);
        renderFixture(fixture);
        compiled = fixture.nativeElement;
        testBtnGroup = fixture.componentInstance.btnGroup;
      });

      afterEach(() => {
        fixture.destroy();
      });

      it('does not render any buttons initially', () => {
        expect(compiled.textContent).not.toMatch(/Button 1/);
        expect(compiled.textContent).not.toMatch(/Button 2/);
        expect(compiled.textContent).not.toMatch(/Button 3/);
        expect(compiled.textContent).not.toMatch(/Button 4/);
        expect(compiled.textContent).not.toMatch(/Button 5/);
      });

      it('renders the overflow', () => {
        const overflow: HTMLElement = compiled.querySelector('.btn-group-overflow');
        expect(overflow).not.toBeNull();
      });

      it('renders all buttons in overflow container', () => {
        const dropdownToggle: HTMLElement = compiled.querySelector('.dropdown-toggle');
        dropdownToggle.click();

        renderFixture(fixture);

        const overflowMenu: HTMLElement = document.querySelector('.dropdown-menu')!;
        expect(overflowMenu.children.length).toBe(5);

        // Should be a button
        expect(overflowMenu.children[0].classList.contains('btn')).toBe(true);
        expect(overflowMenu.children[1].classList.contains('btn')).toBe(true);
        expect(overflowMenu.children[2].classList.contains('btn')).toBe(true);
        expect(overflowMenu.children[3].classList.contains('btn')).toBe(true);
        expect(overflowMenu.children[4].classList.contains('btn')).toBe(true);

        expect(overflowMenu.textContent).toMatch(/Button 1/);
        expect(overflowMenu.textContent).toMatch(/Button 2/);
        expect(overflowMenu.textContent).toMatch(/Button 3/);
        expect(overflowMenu.textContent).toMatch(/Button 4/);
        expect(overflowMenu.textContent).toMatch(/Button 5/);
      });

      it('does not throw when popoverVisible fires before the menu view query has resolved', () => {
        // Regression: `menu`/`menuToggle` sit on the *clrPopoverContent element, so the
        // queries only resolve once that embedded view exists and change detection has
        // refreshed them. popoverVisible is emitted from a setTimeout inside showOverlay(),
        // which is normally late enough - but when it isn't, dereferencing the ElementRefs
        // unguarded threw "Cannot read properties of undefined (reading 'nativeElement')"
        // and aborted the handler.
        const popoverService = (testBtnGroup as any).popoverService;
        testBtnGroup.menu = undefined!;
        testBtnGroup.menuToggle = undefined!;

        expect(() => popoverService.popoverVisibleEmit(true)).not.toThrow();
      });
    });

    describe('Toggling Button Group Overflow Menus', () => {
      beforeEach(() => {
        fixture = TestBed.createComponent(BtnGroupEHCAIWCTest);
        renderFixture(fixture);
        compiled = fixture.nativeElement;
      });

      afterEach(() => {
        fixture.destroy();
      });

      it('renders only the views created in the dropdown menu', () => {
        const dropdownToggle1: HTMLElement = compiled.querySelector('.test-btn-group-1 .dropdown-toggle');
        const dropdownToggle2: HTMLElement = compiled.querySelector('.test-btn-group-2 .dropdown-toggle');

        // In this case only the first dropdown is opened
        dropdownToggle1.click();
        renderFixture(fixture);
        let overflowMenu = document.querySelector('.dropdown-menu');

        expect(compiled.textContent).toMatch(/Button 1/);
        expect(compiled.textContent).toMatch(/Button 2/);
        expect(compiled.textContent).toMatch(/Button 3/);
        expect(overflowMenu!.textContent).toMatch(/Button 4/);
        expect(overflowMenu!.textContent).toMatch(/Button 5/);

        expect(compiled.textContent).toMatch(/Button 6/);
        expect(compiled.textContent).toMatch(/Button 7/);
        expect(compiled.textContent).toMatch(/Button 8/);
        expect(overflowMenu!.textContent).not.toMatch(/Button 9/);
        expect(overflowMenu!.textContent).not.toMatch(/Button 10/);

        // Now second is opened, first is closed
        dropdownToggle2.click();
        renderFixture(fixture);
        overflowMenu = document.querySelector('.dropdown-menu');

        expect(compiled.textContent).toMatch(/Button 1/);
        expect(compiled.textContent).toMatch(/Button 2/);
        expect(compiled.textContent).toMatch(/Button 3/);
        expect(overflowMenu!.textContent).not.toMatch(/Button 4/);
        expect(overflowMenu!.textContent).not.toMatch(/Button 5/);

        expect(compiled.textContent).toMatch(/Button 6/);
        expect(compiled.textContent).toMatch(/Button 7/);
        expect(compiled.textContent).toMatch(/Button 8/);
        expect(overflowMenu!.textContent).toMatch(/Button 9/);
        expect(overflowMenu!.textContent).toMatch(/Button 10/);

        // Back to the first, second is closed
        dropdownToggle1.click();
        renderFixture(fixture);
        overflowMenu = document.querySelector('.dropdown-menu');

        expect(compiled.textContent).toMatch(/Button 1/);
        expect(compiled.textContent).toMatch(/Button 2/);
        expect(compiled.textContent).toMatch(/Button 3/);
        expect(overflowMenu!.textContent).toMatch(/Button 4/);
        expect(overflowMenu!.textContent).toMatch(/Button 5/);

        expect(compiled.textContent).toMatch(/Button 6/);
        expect(compiled.textContent).toMatch(/Button 7/);
        expect(compiled.textContent).toMatch(/Button 8/);
        expect(overflowMenu!.textContent).not.toMatch(/Button 9/);
        expect(overflowMenu!.textContent).not.toMatch(/Button 10/);
      });
    });
  });
});

@Component({
  template: `
    <clr-button-group>
      <clr-button>Button 1</clr-button>
      <clr-button>Button 2</clr-button>
      <clr-button>Button 3</clr-button>
      <clr-button>Button 4</clr-button>
      <clr-button>Button 5</clr-button>
    </clr-button-group>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class BtnGroupInlineViewContainer {
  @ViewChild(ClrButtonGroup) btnGroup!: ClrButtonGroup;
}

@Component({
  template: `
    <clr-button-group [clrToggleButtonAriaLabel]="clrToggleButtonAriaLabel">
      <clr-button>Button 1</clr-button>
      <clr-button>Button 2</clr-button>
      <clr-button [clrInMenu]="true">Button 3</clr-button>
      <clr-button [clrInMenu]="true">Button 4</clr-button>
      <clr-button [clrInMenu]="true">Button 5</clr-button>
    </clr-button-group>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class BtnGroupBothViewContainersTest {
  @ViewChild(ClrButtonGroup) btnGroup!: ClrButtonGroup;

  clrToggleButtonAriaLabel = 'Button Group Menu Toggle';
}

@Component({
  template: `
    <clr-button-group>
      <clr-button>Button 1</clr-button>
      <clr-button>Button 2</clr-button>
      <clr-button>Button 3</clr-button>
      <clr-button>Button 4</clr-button>
      <clr-button [clrInMenu]="flip">Button 5</clr-button>
    </clr-button-group>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class BtnGroupFlipTest1 {
  @ViewChild(ClrButtonGroup) btnGroup!: ClrButtonGroup;

  flip = false;
}

@Component({
  template: `
    <clr-button-group>
      <clr-button>Button 1</clr-button>
      <clr-button>Button 2</clr-button>
      <clr-button>Button 3</clr-button>
      <clr-button [clrInMenu]="flip">Button 4</clr-button>
      <clr-button [clrInMenu]="true">Button 5</clr-button>
    </clr-button-group>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class BtnGroupFlipTest2 {
  @ViewChild(ClrButtonGroup) btnGroup!: ClrButtonGroup;

  flip = false;
}

@Component({
  template: `
    <clr-button-group>
      <clr-button>Button 1</clr-button>
      @if (show) {
        <clr-button>Button 2</clr-button>
      }
      <clr-button>Button 3</clr-button>
      @if (show) {
        <clr-button [clrInMenu]="true">Button 4</clr-button>
      }
      @if (show) {
        <clr-button [clrInMenu]="true">Button 5</clr-button>
      }
    </clr-button-group>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class BtnGroupProjectionUpdateTest {
  @ViewChild(ClrButtonGroup) btnGroup!: ClrButtonGroup;

  show = true;
}

/* This feature is not recommended but we are just testing the fallback */
@Component({
  template: `
    <clr-button-group>
      <clr-button [clrInMenu]="true">Button 1</clr-button>
      <clr-button [clrInMenu]="true">Button 2</clr-button>
      <clr-button [clrInMenu]="true">Button 3</clr-button>
      <clr-button [clrInMenu]="true">Button 4</clr-button>
      <clr-button [clrInMenu]="true">Button 5</clr-button>
    </clr-button-group>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class BtnGroupMenuViewContainer {
  @ViewChild(ClrButtonGroup) btnGroup!: ClrButtonGroup;
}

/*
 * Testing the case which was throwing the Expression has changed error
 * after the popover integration
 */
@Component({
  template: `
    <clr-button-group #btnGroup1 class="test-btn-group-1">
      <clr-button>Button 1</clr-button>
      <clr-button>Button 2</clr-button>
      <clr-button>Button 3</clr-button>
      <clr-button [clrInMenu]="true">Button 4</clr-button>
      <clr-button [clrInMenu]="true">Button 5</clr-button>
    </clr-button-group>

    <clr-button-group #btnGroup2 class="test-btn-group-2">
      <clr-button>Button 6</clr-button>
      <clr-button>Button 7</clr-button>
      <clr-button>Button 8</clr-button>
      <clr-button [clrInMenu]="true">Button 9</clr-button>
      <clr-button [clrInMenu]="true">Button 10</clr-button>
    </clr-button-group>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class BtnGroupEHCAIWCTest {
  @ViewChild('btnGroup1') btnGroup1!: ClrButtonGroup;
  @ViewChild('btnGroup2') btnGroup2!: ClrButtonGroup;
}
