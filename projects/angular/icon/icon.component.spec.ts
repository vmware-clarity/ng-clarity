/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrIcon } from './icon.component';
import { renderIcon } from './icon.renderer';
import { ClarityIcons } from './icon.service'; // Static import

const testIcon = renderIcon('test');

@Component({
  template: ` <cds-icon></cds-icon> `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {
  @ViewChild(ClrIcon) icon!: ClrIcon;
}

describe('icon element', () => {
  let fixture: ComponentFixture<TestComponent>;
  let component: ClrIcon;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ClrIcon],
      declarations: [TestComponent],
      // No providers needed for the static services
    });

    // Add icons using the static class
    ClarityIcons.addIcons(['testing', testIcon]);

    fixture = TestBed.createComponent(TestComponent);
    renderFixture(fixture);
    component = fixture.componentInstance.icon;
  });

  describe('null inputs: ', () => {
    it('falls back to the defaults when inputs are set to null', () => {
      component.size = 'lg';
      component.direction = 'down';
      component.flip = 'horizontal';
      component.status = 'danger';
      renderFixture(fixture);

      component.shape = null;
      component.size = null;
      component.direction = null;
      component.flip = null;
      component.status = null;
      renderFixture(fixture);

      const host: HTMLElement = fixture.nativeElement.querySelector('cds-icon');
      expect(component.shape).toBe('unknown');
      expect(component.size).toBeUndefined();
      expect(component.direction).toBeUndefined();
      expect(component.flip).toBeUndefined();
      expect(host.hasAttribute('size')).toBe(false);
      expect(host.hasAttribute('direction')).toBe(false);
      expect(host.hasAttribute('flip')).toBe(false);
      expect(host.hasAttribute('status')).toBe(false);
    });

    it('falls back to the defaults when direction, flip and status get invalid strings', () => {
      component.direction = 'down';
      component.flip = 'horizontal';
      component.status = 'danger';
      renderFixture(fixture);

      component.direction = 'sideways';
      component.flip = 'diagonal';
      component.status = 'critical';
      renderFixture(fixture);

      const host: HTMLElement = fixture.nativeElement.querySelector('cds-icon');
      expect(component.direction).toBeUndefined();
      expect(component.flip).toBeUndefined();
      expect(component.status).toBeUndefined();
      expect(host.hasAttribute('direction')).toBe(false);
      expect(host.hasAttribute('flip')).toBe(false);
      expect(host.hasAttribute('status')).toBe(false);
    });
  });

  describe('shape: ', () => {
    it('shape should default to unknown if one is not given', async () => {
      expect(component.shape).toBe('unknown');
    });

    it('shape should get shape if it is in the registry', async () => {
      component.shape = 'testing';
      renderFixture(fixture);
      expect(component.shape).toBe('testing');
    });

    it('shape should render when a matching shape is updated in the registry', async () => {
      const shape = 'jabberwocky';
      const svg = '<svg>jabberwocky</svg>';

      component.shape = shape;
      renderFixture(fixture);
      expect(component.shape).toBe(shape);
      // The component should fall back to the "unknown" icon
      expect(component.isStringIcon).toBe(false); // "unknown" is an SVG, not a string

      // Use the static service to add the new icon
      ClarityIcons.addIcons([shape, svg]);
      renderFixture(fixture);

      // The subscription in ngOnInit should pick up the change and update the icon
      expect(component.isStringIcon).toBe(true); // as it's a raw string
      expect(component.iconSVG).toContain(svg);
    });

    it('shape should render when a matching user-defined icon shape is added to the registry', async () => {
      const shape = 'custom-shape-icon';
      const outline = '<path d="custom-outline"/>';

      component.shape = shape;
      renderFixture(fixture);
      expect(component.iconSVG).not.toContain(outline);

      ClarityIcons.addIcons([shape, renderIcon({ outline })]);
      renderFixture(fixture);

      expect(component.isStringIcon).toBe(false);
      expect(component.iconSVG).toContain(outline);
    });

    it('shape should not run an update if the shape is assigned the value it already has', async () => {
      component.shape = 'testing';
      renderFixture(fixture);
      vi.spyOn(component, 'updateIcon');
      component.shape = 'testing';
      renderFixture(fixture);
      expect(component.updateIcon).not.toHaveBeenCalled();
    });

    it('shape should not run an update if the shape is assigned a nil or empty value', async () => {
      const testShape = 'testing';
      component.shape = testShape;
      renderFixture(fixture);
      vi.spyOn(component, 'updateIcon');

      component.shape = '';
      renderFixture(fixture);
      expect(component.updateIcon).not.toHaveBeenCalled();

      component.shape = null!;
      renderFixture(fixture);
      expect(component.updateIcon).not.toHaveBeenCalled();

      component.shape = void 0;
      renderFixture(fixture);
      expect(component.updateIcon).not.toHaveBeenCalled();
    });

    it('does not update after the element is destroyed', async () => {
      const shape = 'registered-after-destroy';
      component.shape = shape;
      renderFixture(fixture);

      // Destroy the component, which unsubscribes in ngOnDestroy
      fixture.destroy();
      const updateIconSpy = vi.spyOn(component, 'updateIcon');

      // A registry update after destroy must not reach the destroyed component
      ClarityIcons.addIcons([shape, 'registered-after-destroy-template']);

      expect(updateIconSpy).not.toHaveBeenCalled();
    });
  });

  describe('size: ', () => {
    it('should update if assigned a new value', async () => {
      component.size = 'xl';
      renderFixture(fixture);
      vi.spyOn(component, 'updateIconSize');
      component.size = 'md';
      renderFixture(fixture);
      expect(component.updateIconSize).toHaveBeenCalled();
    });

    it('should not run an update if assigned the value it already has', async () => {
      component.size = 'md';
      renderFixture(fixture);
      vi.spyOn(component, 'updateIconSize');
      component.size = 'md';
      renderFixture(fixture);
      expect(component.updateIconSize).not.toHaveBeenCalled();
    });

    it('should add width/height styles if passed numerical value', async () => {
      expect(component.el.nativeElement.style.width).toBe('');
      expect(component.el.nativeElement.style.height).toBe('');
      component.size = '43';
      renderFixture(fixture);
      expect(component.el.nativeElement.style.width).toBe('calc((43 / var(--cds-global-base)) * 1rem)');
      expect(component.el.nativeElement.style.height).toBe('calc((43 / var(--cds-global-base)) * 1rem)');
    });

    it('should remove the size attribute if set to undefined', async () => {
      component.size = 'md'; // Set a value first
      renderFixture(fixture);
      expect(component.el.nativeElement.hasAttribute('size')).toBe(true);

      component.size = undefined!;
      renderFixture(fixture);
      expect(component.el.nativeElement.hasAttribute('size')).toBe(false);
    });

    it('should remove the size attribute if set to null', async () => {
      component.size = 'md'; // Set a value first
      renderFixture(fixture);
      expect(component.el.nativeElement.hasAttribute('size')).toBe(true);

      component.size = null!;
      renderFixture(fixture);
      expect(component.el.nativeElement.hasAttribute('size')).toBe(false);
    });
  });

  describe('solid: ', () => {
    it('should default to false', async () => {
      expect(component.el.nativeElement.hasAttribute('solid')).toBe(false);
    });
    it('should update if assigned a new value', async () => {
      component.solid = true;
      renderFixture(fixture);
      expect(component.el.nativeElement.hasAttribute('solid')).toBe(true);
    });
  });

  describe('status: ', () => {
    it('should default to empty string', async () => {
      expect(component.status).toEqual(undefined);
    });
    it('should update if assigned a new value', async () => {
      component.status = 'info';
      renderFixture(fixture);
      expect(component.status).toEqual('info');
    });
  });

  describe('inverse: ', () => {
    it('should default to false', async () => {
      expect(component.el.nativeElement.hasAttribute('inverse')).toBe(false);
    });
    it('should update if assigned a new value', async () => {
      component.inverse = true;
      renderFixture(fixture);
      expect(component.el.nativeElement.hasAttribute('inverse')).toBe(true);
    });
  });

  describe('badge: ', () => {
    it('should default to false', async () => {
      expect(component.badge).toBe(undefined);
      expect(component.el.nativeElement.hasAttribute('badge')).toBe(false);
    });
    it('should update if assigned a new value', async () => {
      component.badge = 'warning';
      renderFixture(fixture);
      expect(component.el.nativeElement.hasAttribute('badge')).toBe(true);
    });
    it('should update if assigned a new value', async () => {
      component.badge = 'info';
      renderFixture(fixture);
      expect(component.el.nativeElement.hasAttribute('badge')).toBe(true);
      renderFixture(fixture);
      expect(component.badge).toEqual('info');
    });
    it('should be removed if set to null', async () => {
      component.badge = 'danger';
      renderFixture(fixture);
      expect(component.el.nativeElement.hasAttribute('badge')).toBe(true);
      component.badge = null!;
      renderFixture(fixture);
      expect(component.el.nativeElement.hasAttribute('badge')).toBe(false);
    });
  });

  describe('innerOffset: ', () => {
    it('should default to undefined', async () => {
      expect(component.innerOffset).toBe(undefined);
      expect(component.el.nativeElement.hasAttribute('inner-offset')).toBe(false);
    });

    it('should update if assigned a new value', async () => {
      component.innerOffset = 4;
      renderFixture(fixture);
      vi.spyOn(component, 'updateInnerOffset');
      component.innerOffset = 8;
      renderFixture(fixture);
      expect(component.updateInnerOffset).toHaveBeenCalled();
    });

    it('should not run an update if assigned the value it already has', async () => {
      component.innerOffset = 4;
      renderFixture(fixture);
      vi.spyOn(component, 'updateInnerOffset');
      component.innerOffset = 4;
      renderFixture(fixture);
      expect(component.updateInnerOffset).not.toHaveBeenCalled();
    });

    it('should set the --inner-offset custom property when given a positive value', async () => {
      component.innerOffset = 4;
      renderFixture(fixture);
      expect(component.el.nativeElement.style.getPropertyValue('--inner-offset')).toBe(
        'calc((4 / var(--cds-global-base)) * 1rem)'
      );
    });

    it('should not set the --inner-offset custom property when given a non-positive value', async () => {
      component.innerOffset = 0;
      renderFixture(fixture);
      expect(component.el.nativeElement.style.getPropertyValue('--inner-offset')).toBe('');
    });

    it('should remove the inner-offset attribute if set to undefined', async () => {
      component.innerOffset = 4; // Set a value first
      renderFixture(fixture);
      expect(component.el.nativeElement.hasAttribute('inner-offset')).toBe(true);

      component.innerOffset = undefined!;
      renderFixture(fixture);
      expect(component.el.nativeElement.hasAttribute('inner-offset')).toBe(false);
      expect(component.el.nativeElement.style.getPropertyValue('--inner-offset')).toBe('');
    });
  });

  describe('registry access performance: ', () => {
    it('updateIcon should not copy the whole icon registry via the registry getter', () => {
      const registrySpy = vi.spyOn(ClarityIcons, 'registry', 'get');

      component.shape = 'testing';
      renderFixture(fixture);

      expect(registrySpy).not.toHaveBeenCalled();
    });
  });
});
