/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ClrDatagridFilter } from '@clr/angular/data/datagrid';
import { renderFixture } from '@clr/angular/utils/testing';
import { Subject } from 'rxjs';

import { DatagridFilterContainerComponent } from './datagrid-filter-container.component';

@Component({
  selector: 'mock-filter',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class MockFilterComponent {
  filterValue: unknown;
  changes = new Subject<unknown>();
}

describe('DatagridFilterContainer', () => {
  let component: DatagridFilterContainerComponent;
  let fixture: ComponentFixture<DatagridFilterContainerComponent>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [DatagridFilterContainerComponent],
      declarations: [MockFilterComponent],
      providers: [
        {
          provide: ClrDatagridFilter,
          useValue: {
            setFilter: () => {},
          },
        },
      ],
    });

    fixture = TestBed.createComponent(DatagridFilterContainerComponent);
    component = fixture.componentInstance;
  });

  it('should create the filter component when filterType is set', () => {
    fixture.componentRef.setInput('filterType', MockFilterComponent);
    fixture.componentRef.setInput('filterValue', 'testValue');
    renderFixture(fixture);

    const filterComponent = fixture.debugElement.query(By.directive(MockFilterComponent));
    expect(filterComponent).toBeTruthy();

    const filterInstance = filterComponent.componentInstance as MockFilterComponent;
    expect(filterInstance.filterValue).toBe('testValue');
  });

  it('should emit filterValueChange when filter value changes', () => {
    fixture.componentRef.setInput('filterType', MockFilterComponent);
    fixture.componentRef.setInput('filterValue', 'testValue');
    renderFixture(fixture);

    const filterComponent = fixture.debugElement.query(By.directive(MockFilterComponent));
    const filterInstance = filterComponent.componentInstance as MockFilterComponent;

    const filterValueChangeSpy = vi.spyOn(component.filterValueChange, 'emit').mockImplementation(() => undefined);
    filterInstance.changes.next('newTestValue');

    expect(filterValueChangeSpy).toHaveBeenCalledWith('newTestValue');
  });

  it('should destroy the filter component when destroyed', () => {
    fixture.componentRef.setInput('filterType', MockFilterComponent);
    fixture.componentRef.setInput('filterValue', 'testValue');
    renderFixture(fixture);

    const filterComponent = fixture.debugElement.query(By.directive(MockFilterComponent));
    expect(filterComponent).toBeTruthy();

    component.ngOnDestroy();
    renderFixture(fixture);

    const destroyedFilterComponent = fixture.debugElement.query(By.directive(MockFilterComponent));
    expect(destroyedFilterComponent).toBeNull();
  });
});
