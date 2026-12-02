/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrLayout } from './layout';
import { ClrFormLayout, LayoutService } from './providers/layout.service';

function customTestComponentFactory(
  layout: ClrFormLayout = ClrFormLayout.VERTICAL,
  hasLabelSize = false,
  labelSize: any = 2
) {
  @Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `<div clrForm clrLayout="${layout}" ${hasLabelSize ? `clrLabelSize="${labelSize}"` : ''}></div>`,
    providers: [LayoutService],
    standalone: false,
  })
  class TestComponent {}
  return TestComponent;
}

describe('Forms common utilities', () => {
  describe('ClrLayout', () => {
    it('sets the layout selection in LayoutService on init if provided', function () {
      const testClass = customTestComponentFactory();
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.layout).toEqual(ClrFormLayout.VERTICAL);
    });

    it('accepts layout option through layout input binding', function () {
      const testClass = customTestComponentFactory();
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const component = fixture.debugElement.query(By.directive(ClrLayout));
      const directive = component.injector.get(ClrLayout);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(directive.layout).toEqual(ClrFormLayout.VERTICAL);
      expect(service.layout).toEqual(ClrFormLayout.VERTICAL);
    });

    it('ignores invalid layout types', function () {
      const testClass = customTestComponentFactory('invalid' as ClrFormLayout);
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.layout).toEqual(ClrFormLayout.HORIZONTAL);
    });

    it('label should have a default size of 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.HORIZONTAL);
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.labelSize).toEqual(2);
    });

    it('layout service should properly validate label sizes', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.HORIZONTAL);
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.labelSizeIsValid(service.minLabelSize)).toBe(true);
      expect(service.labelSizeIsValid(Math.ceil((service.minLabelSize + service.maxLabelSize) / 2))).toBe(true);
      expect(service.labelSizeIsValid(service.maxLabelSize)).toBe(true);

      // out of range integer
      expect(service.labelSizeIsValid(0)).toBe(false);
      expect(service.labelSizeIsValid(13)).toBe(false);

      // out of range float number
      expect(service.labelSizeIsValid(0.5)).toBe(false);

      // out of range float number
      expect(service.labelSizeIsValid(1.5)).toBe(false);
    });

    it('horizontal layout label that are out of (1, 12) range should default to size of 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.HORIZONTAL, true, -1);
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.labelSize).toEqual(2);
    });

    it('compact layout label that are out of (1, 12) range should default to size of 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.COMPACT, true, -1);
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.labelSize).toEqual(2);
    });

    it("vertical layout label shouldn't be able to set label size", () => {
      const testClass = customTestComponentFactory(ClrFormLayout.VERTICAL, true, 3);
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.labelSize).toEqual(2);
    });

    it('ignores string label sizes for horizontal layout and defaults to 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.HORIZONTAL, true, '2');
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.layout).toEqual(ClrFormLayout.HORIZONTAL);
      expect(service.labelSize).toEqual(2);
    });

    it('ignores boolean label sizes for horizontal layout and defaults to 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.HORIZONTAL, true, true);
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.layout).toEqual(ClrFormLayout.HORIZONTAL);
      expect(service.labelSize).toEqual(2);
    });

    it('ignores object label sizes for horizontal layout and defaults to 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.HORIZONTAL, true, new Object());
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.layout).toEqual(ClrFormLayout.HORIZONTAL);
      expect(service.labelSize).toEqual(2);
    });

    it('ignores null label sizes for horizontal layout and defaults to 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.HORIZONTAL, true, null);
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.layout).toEqual(ClrFormLayout.HORIZONTAL);
      expect(service.labelSize).toEqual(2);
    });

    it('ignores undefined label sizes for horizontal layout and defaults to 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.HORIZONTAL, true);
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.layout).toEqual(ClrFormLayout.HORIZONTAL);
      expect(service.labelSize).toEqual(2);
    });
    //

    it('ignores string label sizes for compact layout and defaults to 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.COMPACT, true, '2');
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.layout).toEqual(ClrFormLayout.COMPACT);
      expect(service.labelSize).toEqual(2);
    });

    it('ignores boolean label sizes for compact layout and defaults to 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.COMPACT, true, true);
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.layout).toEqual(ClrFormLayout.COMPACT);
      expect(service.labelSize).toEqual(2);
    });

    it('ignores object label sizes for compact layout and defaults to 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.COMPACT, true, new Object());
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.layout).toEqual(ClrFormLayout.COMPACT);
      expect(service.labelSize).toEqual(2);
    });

    it('ignores null label sizes for compact layout and defaults to 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.COMPACT, true, null);
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.layout).toEqual(ClrFormLayout.COMPACT);
      expect(service.labelSize).toEqual(2);
    });

    it('ignores undefined label sizes for compact layout and defaults to 2', () => {
      const testClass = customTestComponentFactory(ClrFormLayout.COMPACT, true, undefined);
      TestBed.configureTestingModule({ imports: [ClrLayout], declarations: [testClass] });
      const fixture = TestBed.createComponent(testClass);
      const service = fixture.debugElement.injector.get(LayoutService);
      renderFixture(fixture);

      expect(service.layout).toEqual(ClrFormLayout.COMPACT);
      expect(service.labelSize).toEqual(2);
    });
  });
});
