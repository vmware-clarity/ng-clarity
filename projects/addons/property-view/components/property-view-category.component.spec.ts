/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, DebugElement, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { renderFixture } from '@clr/angular/utils/testing';

import { PropertyViewSectionComponent } from './property-view-section.component';
import { MockPropertyViewStrings } from '../../testing';
import { PropertyViewSectionsExpandedStateManager } from '../property-view-sections-expanded-state.manager';
import { PropertyViewStrings } from '../property-view-strings.service';
import { PropertyViewCategoryModel, PropertyViewModelType, PropertyViewSectionModel } from '../property-view.model';
import { PropertyViewCategoryComponent } from './property-view-category.component';

@Component({
  selector: '[appfx-property-view-section]',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class PropertyViewSectionMockComponent {
  @Input() componentId: string;

  @Input() data: PropertyViewSectionModel;

  @Input() expanded: boolean;
}

class PropertyViewCategoriesSectionsExpandedStateManagerMock {
  getSectionExpandedState(): boolean {
    return true;
  }

  setSectionExpandedUserState() {
    throw new Error('Not implemented');
  }
}

interface ThisTest {
  fixture: ComponentFixture<PropertyViewCategoryComponent>;
  component: PropertyViewCategoryComponent;
  element: Element;
  expandedStateManager: PropertyViewSectionsExpandedStateManager;
  createData: (overrides: Partial<PropertyViewCategoryModel>) => PropertyViewCategoryModel;
  getTableElement: () => Element | null;
  getSectionsDebugElements: () => Array<DebugElement>;
}

describe('PropertyViewCategoryComponent', () => {
  let testContext: ThisTest;
  beforeEach(() => {
    testContext = {} as ThisTest;
  });

  const sec1Data: PropertyViewSectionModel = {
    type: PropertyViewModelType.Section,
    id: 'sec-1',
    renderAsHtml: false,
    collapseContent: false,
    title: null,
    titleIcon: null,
    actions: [],
    content: [],
  };
  const sec2Data: PropertyViewSectionModel = {
    type: PropertyViewModelType.Section,
    id: 'sec-2',
    renderAsHtml: false,
    collapseContent: false,
    title: null,
    titleIcon: null,
    actions: [],
    content: [],
  };
  const sec3Data: PropertyViewSectionModel = {
    type: PropertyViewModelType.Section,
    id: 'sec-3',
    renderAsHtml: false,
    collapseContent: false,
    title: null,
    titleIcon: null,
    actions: [],
    content: [],
  };

  beforeEach(() => {
    testContext.createData = (overrides: Partial<PropertyViewCategoryModel>) => {
      const defaultData: PropertyViewCategoryModel = {
        id: 'cat',
        type: PropertyViewModelType.Category,
        title: null,
        content: [],
      };
      return Object.assign({}, defaultData, overrides);
    };
    testContext.getTableElement = () => {
      return testContext.element.querySelector('table');
    };
    testContext.getSectionsDebugElements = () => {
      return testContext.fixture.debugElement.queryAll(By.css('tbody[appfx-property-view-section]'));
    };

    testContext.expandedStateManager =
      new PropertyViewCategoriesSectionsExpandedStateManagerMock() as never as PropertyViewSectionsExpandedStateManager;

    TestBed.configureTestingModule({
      imports: [PropertyViewCategoryComponent],
      providers: [
        {
          provide: PropertyViewSectionsExpandedStateManager,
          useValue: testContext.expandedStateManager,
        },
        {
          provide: PropertyViewStrings,
          useClass: MockPropertyViewStrings,
        },
      ],
    }).overrideComponent(PropertyViewCategoryComponent, {
      remove: { imports: [PropertyViewSectionComponent] },
      add: { imports: [PropertyViewSectionMockComponent] },
    });

    testContext.fixture = TestBed.createComponent(PropertyViewCategoryComponent);
    testContext.component = testContext.fixture.componentInstance;
    testContext.element = testContext.fixture.nativeElement;
  });

  afterEach(() => {
    testContext.fixture.destroy();
  });

  it('should not render content when input data content is empty', () => {
    testContext.fixture.componentRef.setInput('data', testContext.createData({}));
    renderFixture(testContext.fixture);
    expect(testContext.getTableElement()).toEqual(null);
    expect(testContext.getSectionsDebugElements()).toEqual([]);
  });

  it(
    'should render a table' +
      ' that contains a section component' +
      ' for each section in input data content' +
      ' when input data content is not empty',
    () => {
      testContext.fixture.componentRef.setInput(
        'data',
        testContext.createData({
          content: [sec1Data, sec2Data, sec3Data],
        })
      );
      renderFixture(testContext.fixture);
      expect(testContext.getTableElement()).not.toEqual(null);
      expect(testContext.getSectionsDebugElements().length).toEqual(3);
      expect(testContext.getSectionsDebugElements()[0].componentInstance).toEqual(
        expect.any(PropertyViewSectionMockComponent)
      );
      expect(testContext.getSectionsDebugElements()[0].componentInstance.data).toBe(sec1Data);
      expect(testContext.getSectionsDebugElements()[1].componentInstance).toEqual(
        expect.any(PropertyViewSectionMockComponent)
      );
      expect(testContext.getSectionsDebugElements()[1].componentInstance.data).toBe(sec2Data);
      expect(testContext.getSectionsDebugElements()[2].componentInstance).toEqual(
        expect.any(PropertyViewSectionMockComponent)
      );
      expect(testContext.getSectionsDebugElements()[2].componentInstance.data).toBe(sec3Data);
    }
  );

  it('should update its content when input data changes', () => {
    testContext.fixture.componentRef.setInput(
      'data',
      testContext.createData({
        content: [sec1Data],
      })
    );
    renderFixture(testContext.fixture);
    expect(testContext.getTableElement()).not.toEqual(null);
    expect(testContext.getSectionsDebugElements().length).toEqual(1);
    expect(testContext.getSectionsDebugElements()[0].componentInstance.data).toBe(sec1Data);

    testContext.fixture.componentRef.setInput(
      'data',
      testContext.createData({
        content: [sec1Data, sec2Data, sec3Data],
      })
    );
    renderFixture(testContext.fixture);
    expect(testContext.getTableElement()).not.toEqual(null);
    expect(testContext.getSectionsDebugElements().length).toEqual(3);
    expect(testContext.getSectionsDebugElements()[0].componentInstance.data).toBe(sec1Data);
    expect(testContext.getSectionsDebugElements()[1].componentInstance.data).toBe(sec2Data);
    expect(testContext.getSectionsDebugElements()[2].componentInstance.data).toBe(sec3Data);

    testContext.fixture.componentRef.setInput(
      'data',
      testContext.createData({
        content: [sec1Data, sec3Data],
      })
    );
    renderFixture(testContext.fixture);
    expect(testContext.getTableElement()).not.toEqual(null);
    expect(testContext.getSectionsDebugElements().length).toEqual(2);
    expect(testContext.getSectionsDebugElements()[0].componentInstance.data).toBe(sec1Data);
    expect(testContext.getSectionsDebugElements()[1].componentInstance.data).toBe(sec3Data);
  });

  it('should set sections expanded input from expanded state manager', () => {
    const sectionsExpandedState = {} as any;
    vi.spyOn(testContext.expandedStateManager, 'getSectionExpandedState').mockImplementation(<any>((
      categoryId: string,
      sectionId: string
    ) => {
      return sectionsExpandedState[categoryId][sectionId];
    }));
    testContext.fixture.componentRef.setInput(
      'data',
      testContext.createData({
        content: [sec1Data, sec2Data, sec3Data],
      })
    );

    sectionsExpandedState['cat'] = {
      'sec-1': false,
      'sec-2': true,
      'sec-3': false,
    };
    renderFixture(testContext.fixture);
    expect(testContext.getTableElement()).not.toEqual(null);
    expect(testContext.getSectionsDebugElements().length).toEqual(3);
    expect(testContext.getSectionsDebugElements()[0].componentInstance.expanded).toBe(false);
    expect(testContext.getSectionsDebugElements()[1].componentInstance.expanded).toBe(true);
    expect(testContext.getSectionsDebugElements()[2].componentInstance.expanded).toBe(false);

    sectionsExpandedState['cat'] = {
      'sec-1': true,
      'sec-2': false,
      'sec-3': true,
    };
    renderFixture(testContext.fixture);
    expect(testContext.getTableElement()).not.toEqual(null);
    expect(testContext.getSectionsDebugElements().length).toEqual(3);
    expect(testContext.getSectionsDebugElements()[0].componentInstance.expanded).toBe(true);
    expect(testContext.getSectionsDebugElements()[1].componentInstance.expanded).toBe(false);
    expect(testContext.getSectionsDebugElements()[2].componentInstance.expanded).toBe(true);
  });

  it('should call expanded state manager setSectionExpandedUserState() method when section expandedChange output is triggered', () => {
    const setSectionExpandedUserStateSpy = vi
      .spyOn(testContext.expandedStateManager, 'setSectionExpandedUserState')
      .mockImplementation(() => undefined);
    testContext.fixture.componentRef.setInput(
      'data',
      testContext.createData({
        content: [sec1Data, sec2Data, sec3Data],
      })
    );

    renderFixture(testContext.fixture);
    expect(testContext.getTableElement()).not.toEqual(null);
    expect(testContext.getSectionsDebugElements().length).toEqual(3);

    testContext.getSectionsDebugElements()[0].triggerEventHandler('expandedChange', false);
    testContext.getSectionsDebugElements()[1].triggerEventHandler('expandedChange', true);
    testContext.getSectionsDebugElements()[2].triggerEventHandler('expandedChange', true);
    testContext.getSectionsDebugElements()[2].triggerEventHandler('expandedChange', false);
    expect(vi.mocked(setSectionExpandedUserStateSpy).mock.calls.length).toEqual(4);
    expect(vi.mocked(setSectionExpandedUserStateSpy).mock.calls[0]).toEqual(['cat', 'sec-1', false]);
    expect(vi.mocked(setSectionExpandedUserStateSpy).mock.calls[1]).toEqual(['cat', 'sec-2', true]);
    expect(vi.mocked(setSectionExpandedUserStateSpy).mock.calls[2]).toEqual(['cat', 'sec-3', true]);
    expect(vi.mocked(setSectionExpandedUserStateSpy).mock.calls[3]).toEqual(['cat', 'sec-3', false]);
  });
});
