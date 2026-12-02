/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrTimelineStepDescription } from './timeline-step-description';

describe('Timeline', () => {
  describe('ClrTimelineStepDescription', () => {
    let fixture: ComponentFixture<TestTimelineStepDescription>;
    let nativeElement: HTMLElement;

    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [ClrTimelineStepDescription],
        declarations: [TestTimelineStepDescription],
      });

      fixture = TestBed.createComponent(TestTimelineStepDescription);
      renderFixture(fixture);

      nativeElement = fixture.nativeElement.querySelector('clr-timeline-step-description');
    });

    describe('Template API', () => {
      it('should add host classes', () => {
        expect(nativeElement.className).toContain('clr-timeline-step-description');
      });
    });

    describe('View', () => {
      it('should project content', () => {
        expect(nativeElement.textContent.trim()).toContain('Description Content');
      });
    });
  });
});

@Component({
  template: `<clr-timeline-step-description>Description Content</clr-timeline-step-description>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestTimelineStepDescription {}
