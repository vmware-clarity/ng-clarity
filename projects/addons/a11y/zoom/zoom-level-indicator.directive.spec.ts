/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ZoomLevelServiceMock } from '@clr/addons/testing';
import { renderFixture } from '@clr/angular/utils/testing';

import { ZoomLevelIndicatorDirective } from './zoom-level-indicator.directive';
import { ZoomLevel } from './zoom-level.model';
import { ZoomLevelService } from './zoom-level.service';

interface ThisTest {
  component: DummyComponent;
  fixture: ComponentFixture<DummyComponent>;
  service: ZoomLevelService;
}

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<div zoomLevelIndicator></div>',
})
class DummyComponent {}
describe('ZoomLevelIndicatorDirective', () => {
  let testContext: ThisTest;
  beforeEach(() => {
    testContext = {} as ThisTest;
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: ZoomLevelService,
          useClass: ZoomLevelServiceMock,
        },
      ],
      imports: [ZoomLevelIndicatorDirective],
      declarations: [DummyComponent],
    });

    testContext.fixture = TestBed.createComponent(DummyComponent);
    testContext.service = TestBed.inject(ZoomLevelService);
  });

  afterEach(() => {
    testContext.fixture.destroy();
  });

  describe('When applied on element', () => {
    beforeEach(() => {
      (testContext.service as any).resizeSubject.next(ZoomLevel.none);
      renderFixture(testContext.fixture);
    });

    it('Then emitted class is applied on the DOM element', () => {
      expect(testContext.fixture.debugElement.query(By.css('.no-zoom'))).toBeTruthy();
    });
  });
});
