/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, DebugElement, signal, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { renderFixture } from '@clr/angular/utils/testing';

import { ButtonHubService } from './providers/button-hub.service';
import { PageCollectionService } from './providers/page-collection.service';
import { PageCollectionMock } from './providers/page-collection.service.mock';
import { WizardNavigationService } from './providers/wizard-navigation.service';
import { MockPage } from './wizard-page.mock';
import { ClrWizardStepnav } from './wizard-stepnav';
import { ClrWizardModule } from './wizard.module';

class StepnavPageCollection extends PageCollectionMock {
  readonly pageList = signal([new MockPage(0), new MockPage(1), new MockPage(2)]);

  get pagesAsArray(): MockPage[] {
    return this.pageList();
  }
}

@Component({
  template: `<clr-wizard-stepnav></clr-wizard-stepnav>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {
  @ViewChild(ClrWizardStepnav, { static: true }) stepNav!: ClrWizardStepnav;
}

describe('New Wizard Tests', () => {
  describe('New Wizard Stepnav', () => {
    let fixture: ComponentFixture<any>;
    let debugEl: DebugElement;
    let myStepnavEl: HTMLElement;
    let pageCollection: StepnavPageCollection;

    beforeEach(() => {
      pageCollection = new StepnavPageCollection();
    });

    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [ClrWizardModule],
        declarations: [TestComponent],
        providers: [
          WizardNavigationService,
          ButtonHubService,
          { provide: PageCollectionService, useValue: pageCollection },
        ],
      });
      fixture = TestBed.createComponent(TestComponent);
      renderFixture(fixture);
      debugEl = fixture.debugElement.query(By.directive(ClrWizardStepnav));
      myStepnavEl = debugEl.nativeElement;
    });

    afterEach(() => {
      fixture.destroy();
    });

    // Inputs, Outputs, and initialization of component based on content-children
    describe('Template API', () => {
      describe('Stepnav items', () => {
        it('should list out collection of pages', () => {
          expect(myStepnavEl.querySelectorAll('.clr-wizard-stepnav-item').length).toBe(3);
        });

        it('should keep up with deletions to collection of pages', () => {
          pageCollection.pageList.update(pages => pages.filter((_page, index) => index !== 1));
          renderFixture(fixture);
          expect(myStepnavEl.querySelectorAll('.clr-wizard-stepnav-item').length).toBe(2);
        });

        it('should keep up with additions to collection of pages', () => {
          pageCollection.pageList.update(pages => [...pages, new MockPage(3)]);
          renderFixture(fixture);
          expect(pageCollection.pagesAsArray.length).toBe(4);
          expect(myStepnavEl.querySelectorAll('.clr-wizard-stepnav-item').length).toBe(4);
        });
      });
    });

    describe('View and Behavior', () => {
      describe('Renders as expected', () => {
        it('should have .clr-wizard-stepnav class', () => {
          expect(myStepnavEl.classList.contains('clr-wizard-stepnav')).toBe(true);
        });
      });
    });
  });
});
