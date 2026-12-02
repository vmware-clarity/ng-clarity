/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrTimelineStepHeader } from './timeline-step-header';

describe('Timeline', () => {
  describe('ClrTimelineStepHeader', () => {
    let fixture: ComponentFixture<TestTimelineStepHeader>;
    let nativeElement: HTMLElement;

    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [ClrTimelineStepHeader],
        declarations: [TestTimelineStepHeader],
      });

      fixture = TestBed.createComponent(TestTimelineStepHeader);
      renderFixture(fixture);

      nativeElement = fixture.nativeElement.querySelector('clr-timeline-step-header');
    });

    describe('Template API', () => {
      it('should add host classes', () => {
        expect(nativeElement.className).toContain('clr-timeline-step-header');
      });
    });

    describe('View', () => {
      it('should project content', () => {
        expect(nativeElement.textContent.trim()).toContain('Header Content');
      });
    });
  });
});

@Component({
  template: `<clr-timeline-step-header>Header Content</clr-timeline-step-header>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestTimelineStepHeader {}
