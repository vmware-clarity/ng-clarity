/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ElementRef, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SelectionType } from '@clr/angular/data/datagrid';
import { createTestHelpers, delay, TestContext } from '@clr/angular/testing';
import { renderFixture } from '@clr/angular/utils/testing';
import type { Mock } from 'vitest';

import { DatagridHeaderRenderer } from './header-renderer';
import { DatagridMainRenderer } from './main-renderer';
import { DatagridRenderOrganizer } from './render-organizer';
import { MockDatagridRenderOrganizer } from './render-organizer.mock';
import { DatagridRowRenderer } from './row-renderer';
import { ClrDatagridColumn } from '../datagrid-column';
import { ClrDatagridModule } from '../datagrid.module';
import { DatagridRenderStep } from '../enums/render-step.enum';
import { DATAGRID_SPEC_PROVIDERS } from '../helpers.mock';
import { ColumnsService } from '../providers/columns.service';

describe('Datagrid', () => {
  describe('Render', () => {
    describe('DatagridMainRenderer directive', () => {
      const helpers = createTestHelpers();

      describe('static loading', () => {
        let context: TestContext<DatagridMainRenderer, StaticTest>;
        let organizer: MockDatagridRenderOrganizer;
        let resizeSpy: Mock;
        let computeStateSpy: Mock;
        let columnsService: ColumnsService;

        beforeEach(async () => {
          resizeSpy = vi.spyOn(DatagridRenderOrganizer.prototype, 'resize').mockImplementation(() => undefined);
          context = helpers.createWithOverrideDirective(
            DatagridMainRenderer,
            StaticTest,
            DATAGRID_SPEC_PROVIDERS,
            [],
            [{ provide: DatagridRenderOrganizer, useClass: MockDatagridRenderOrganizer }]
          );
          organizer = context.getClarityProvider(DatagridRenderOrganizer) as MockDatagridRenderOrganizer;
          computeStateSpy = vi
            .spyOn(DatagridHeaderRenderer.prototype, 'getColumnWidthState')
            .mockImplementation(() => undefined!);
          columnsService = context.getClarityProvider(ColumnsService);

          context.detectChanges();
          await delay();
        });
        it('triggers the render process on initialization', () => {
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(1);
        });

        it('pushes its header states to the column service', () => {
          expect(columnsService.columns().length).toBe(2);
          context.testComponent.secondColumn = false;
          context.detectChanges();
          expect(columnsService.columns().length).toBe(1);
          context.testComponent.secondColumn = true;
          context.detectChanges();
          expect(columnsService.columns().length).toBe(2);
        });

        it('re-triggers the render process whenever the columns change', () => {
          resizeSpy.mockClear();
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(0);
          context.testComponent.secondColumn = false;
          context.detectChanges();
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(1);
          context.testComponent.secondColumn = true;
          context.detectChanges();
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(2);
        });

        it('does not re-triggers the render process when the rows change', () => {
          resizeSpy.mockClear();
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(0);
          context.testComponent.firstRow = false;
          context.detectChanges();
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(0);
          context.testComponent.firstRow = true;
          context.detectChanges();
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(0);
        });

        it('computes the widths of the columns when notified', () => {
          expect(vi.mocked(computeStateSpy).mock.calls.length).toBe(0);
          // Too lazy to do something other than casting right now.
          organizer.updateRenderStep.next(DatagridRenderStep.COMPUTE_COLUMN_WIDTHS);
          expect(vi.mocked(computeStateSpy).mock.calls.length).toBe(
            context.fixture.debugElement.queryAll(By.directive(ClrDatagridColumn)).length
          );
        });

        it('sets the widths of the columns for the other components', () => {
          const spy = vi.spyOn(columnsService, 'emitStateChange').mockImplementation(() => undefined);
          organizer.updateRenderStep.next(DatagridRenderStep.COMPUTE_COLUMN_WIDTHS);
          expect(spy).toHaveBeenCalled();
        });
      });

      describe('dynamic loading', () => {
        let context: TestContext<DatagridMainRenderer, DynamicTest>;
        let resizeSpy: Mock;
        let rowsSpy: Mock;

        beforeEach(async () => {
          resizeSpy = vi.spyOn(DatagridRenderOrganizer.prototype, 'resize').mockImplementation(() => undefined);
          rowsSpy = vi.spyOn(DatagridRowRenderer.prototype, 'setCellsState').mockImplementation(() => undefined);
          context = helpers.create(DatagridMainRenderer, DynamicTest);

          context.detectChanges();
          await delay();
        });
        it('does not trigger the render process until the rows are loaded', async () => {
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(0);
          context.testComponent.projected = true;
          context.detectChanges();
          await delay();
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(1);
        });
        it('ignores columns changes until the rows are loaded', async () => {
          context.testComponent.secondColumn = false;
          context.detectChanges();
          await delay();
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(0);
          context.testComponent.projected = true;
          context.detectChanges();
          await delay();
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(1);
          context.testComponent.secondColumn = true;
          context.detectChanges();
          await delay();
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(2);
        });
        it('triggers the render process if the rows are given through *clrDgItems', async () => {
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(0);
          context.testComponent.clrDgItems = [1];
          context.detectChanges();
          await delay();
          expect(vi.mocked(resizeSpy).mock.calls.length).toBe(1);
        });
        it('tracks changes of cells', () => {
          context.testComponent.clrDgItems = [0, 1, 2];
          context.detectChanges();
          expect(vi.mocked(rowsSpy).mock.calls.length).toBe(3); // Number of rows
          rowsSpy.mockClear();
          context.testComponent.clrDgItems = [3, 4, 5, 6];
          context.detectChanges();
          expect(vi.mocked(rowsSpy).mock.calls.length).toBe(4);
        });
      });

      describe('smart datagrid width', () => {
        let context: ComponentFixture<RenderWidthTest>;
        let containerWidth: number;

        beforeEach(() => {
          TestBed.configureTestingModule({
            imports: [ClrDatagridModule],
            declarations: [RenderWidthTest],
            providers: DATAGRID_SPEC_PROVIDERS,
          });
          context = TestBed.createComponent(RenderWidthTest);
          renderFixture(context);
          containerWidth = context.componentInstance.container.nativeElement.clientWidth;
        });

        it('calculates the correct width with no row options', () => {
          context.componentInstance.currentTest = 'defaultDatagridTest';
          renderFixture(context);
          const datagridWidth = context.componentInstance.datagridDefault.nativeElement.clientWidth;
          expect(containerWidth).toEqual(datagridWidth);
        });

        it('calculates the correct width when single select is enabled', () => {
          context.componentInstance.currentTest = 'singleSelectTest';
          renderFixture(context);
          const datagridWidth = context.componentInstance.datagridSingleSelect.nativeElement.clientWidth;
          expect(containerWidth).toEqual(datagridWidth);
        });

        it('calculates correct width when multi select is enabled', () => {
          context.componentInstance.currentTest = 'multiSelectTest';
          renderFixture(context);
          const datagridWidth = context.componentInstance.datagridMultiSelect.nativeElement.clientWidth;
          expect(containerWidth).toEqual(datagridWidth);
        });

        it('calculates correct width when row is expandable', () => {
          context.componentInstance.currentTest = 'defaultDatagridTest';
          context.componentInstance.expandable = true;
          renderFixture(context);
          const datagridWidth = context.componentInstance.datagridDefault.nativeElement.clientWidth;
          expect(containerWidth).toEqual(datagridWidth);
        });

        it('calculates correct width when row has actions', () => {
          context.componentInstance.currentTest = 'defaultDatagridTest';
          context.componentInstance.hasActions = true;
          renderFixture(context);
          const datagridWidth = context.componentInstance.datagridDefault.nativeElement.clientWidth;
          expect(containerWidth).toEqual(datagridWidth);
        });
      });

      describe('smart datagrid height', () => {
        let context: ComponentFixture<DatagridHeightTest>;

        beforeEach(() => {
          TestBed.configureTestingModule({
            imports: [ClrDatagridModule],
            declarations: [DatagridHeightTest],
          });
          context = TestBed.createComponent(DatagridHeightTest);
          renderFixture(context);
        });

        it('sets an initial datagrid height', () => {
          expect(context.nativeElement.clientHeight).toBeGreaterThan(0);
        });

        it('adjusts datagrid height when items are added or removed', () => {
          // Tests fix for issue #1084
          const initHeight = context.nativeElement.clientHeight;
          const changeBtn = context.nativeElement.querySelector('.btn.btn-sm.btn-outline-primary');
          changeBtn.click(); // Adds items to the list
          renderFixture(context);
          const height2 = context.nativeElement.clientHeight;
          expect(initHeight).toBeLessThan(height2);
          changeBtn.click(); // toggle back to initial height
          renderFixture(context);
          const finalHeight = context.nativeElement.clientHeight;
          expect(finalHeight).toEqual(initHeight);
        });
      });

      describe('smart columns width', () => {
        let context: TestContext<DatagridMainRenderer, ColumnsWidthTest>;
        let organizer: DatagridRenderOrganizer;
        let columnsService: ColumnsService;

        beforeEach(() => {
          context = helpers.create(DatagridMainRenderer, ColumnsWidthTest);
          organizer = context.getClarityProvider(DatagridRenderOrganizer);
          columnsService = context.getClarityProvider(ColumnsService);
        });

        it('gives identical columns the same width', () => {
          expect(columnsService.columns()[0].value.width).toBe(columnsService.columns()[1].value.width);
        });

        it('uses headers content to compute columns width', () => {
          context.testComponent.firstHeader = 'ZZZZZZ ZZZZZZ ZZZZZZ ZZZZZZ';
          context.detectChanges();
          organizer.resize();
          expect(columnsService.columns()[0].value.width).toBeGreaterThan(columnsService.columns()[1].value.width!);
          context.testComponent.firstHeader = 'AAA';
          context.testComponent.secondHeader = 'ZZZZZZ ZZZZZZ ZZZZZZ ZZZZZZ';
          context.detectChanges();
          organizer.resize();
          expect(columnsService.columns()[0].value.width).toBeLessThan(columnsService.columns()[1].value.width!);
        });

        it('uses cells content to compute columns width', () => {
          context.testComponent.firstCell = 'ZZZZZZ ZZZZZZ ZZZZZZ ZZZZZZ';
          context.detectChanges();
          organizer.resize();
          expect(columnsService.columns()[0].value.width).toBeGreaterThan(columnsService.columns()[1].value.width!);
          context.testComponent.firstCell = 'AAA';
          context.testComponent.secondCell = 'ZZZZZZ ZZZZZZ ZZZZZZ ZZZZZZ';
          context.detectChanges();
          organizer.resize();
          expect(columnsService.columns()[0].value.width).toBeLessThan(columnsService.columns()[1].value.width!);
        });

        it('correctly sets strict widths', () => {
          context.testComponent.fixedWidth = true;
          context.detectChanges();
          expect(columnsService.columns()[0].value.strictWidth).toBe(42);
          expect(columnsService.columns()[1].value.strictWidth).toBe(0);
          context.testComponent.fixedWidth = false;
          context.detectChanges();
          expect(columnsService.columns()[0].value.strictWidth).toBe(0);
          expect(columnsService.columns()[1].value.strictWidth).toBe(0);
        });
      });

      describe('detail pane', () => {
        let context: TestContext<DatagridMainRenderer, DatagridDetailPaneTest>;
        let columnsService: ColumnsService;

        beforeEach(() => {
          context = helpers.create(DatagridMainRenderer, DatagridDetailPaneTest);
          columnsService = context.getClarityProvider(ColumnsService);
          columnsService.resetToLastCache();
          vi.spyOn(columnsService, 'resetToLastCache').mockImplementation(() => undefined);
          vi.spyOn(columnsService, 'emitStateChangeAt').mockImplementation(() => undefined);
          context.detectChanges();
        });

        it('toggles the detail pane open and emits state changes for each column', () => {
          context.clarityDirective.toggleDetailPane(true);
          context.detectChanges();
          expect(columnsService.resetToLastCache).not.toHaveBeenCalled();
          expect(columnsService.emitStateChangeAt).toHaveBeenCalledTimes(1);
        });

        it('toggles the detail pane open and keeps the first visible column visible', () => {
          context.fixture.componentInstance.firstColumnHidden = true;
          context.detectChanges();

          context.clarityDirective.toggleDetailPane(true);
          const visibleColumnsLength = columnsService.visibleColumns.length;
          expect(columnsService.resetToLastCache).not.toHaveBeenCalled();
          expect(columnsService.emitStateChangeAt).toHaveBeenCalledTimes(visibleColumnsLength - 1);
        });

        it('toggles the detail pane closed and resets to cache', () => {
          context.clarityDirective.toggleDetailPane(false);
          expect(columnsService.resetToLastCache).toHaveBeenCalledTimes(1);
          expect(columnsService.emitStateChangeAt).not.toHaveBeenCalled();
        });

        it('toggles the currently active detail item without clearing cache or closing', () => {
          context.clarityDirective.toggleDetailPane(true);
          expect(columnsService.resetToLastCache).not.toHaveBeenCalled();
          expect(columnsService.emitStateChangeAt).toHaveBeenCalledTimes(1);
          context.clarityDirective.toggleDetailPane(true);
          expect(columnsService.resetToLastCache).not.toHaveBeenCalled();
          expect(columnsService.emitStateChangeAt).toHaveBeenCalledTimes(1);
        });
      });
    });
  });
});

@Component({
  template: `
    <div #dgContainer style="width: 232px">
      <!--
      Datagrid side borders = 2px,
      action columns are 38px wide,
      Columns at min width = 2*96px
      Total calculated datagrid width should be 232px and not be wider than the div container.
      -->
      @if (currentTest === 'defaultDatagridTest') {
        <ng-template [ngTemplateOutlet]="default"></ng-template>
      }
      @if (currentTest === 'singleSelectTest') {
        <ng-template [ngTemplateOutlet]="single"></ng-template>
      }
      @if (currentTest === 'multiSelectTest') {
        <ng-template [ngTemplateOutlet]="multi"></ng-template>
      }
    </div>
    <ng-template #default>
      <clr-datagrid #datagridDefault>
        <clr-dg-column>Column</clr-dg-column>
        <clr-dg-column>Column</clr-dg-column>
        <clr-dg-row>
          @if (hasActions) {
            <clr-dg-action-overflow>
              <button class="action-item" (click)="(return)">Edit</button>
            </clr-dg-action-overflow>
          }
          <clr-dg-cell>
            Value
            @if (expandable) {
              <clr-dg-row-detail *clrIfExpanded>Detail</clr-dg-row-detail>
            }
          </clr-dg-cell>
          <clr-dg-cell>
            Value
            @if (expandable) {
              <clr-dg-row-detail *clrIfExpanded>Detail</clr-dg-row-detail>
            }
          </clr-dg-cell>
        </clr-dg-row>
      </clr-datagrid>
    </ng-template>
    <ng-template #single>
      <clr-datagrid #datagridSingleSelect [(clrDgSelected)]="selected" [clrDgSelectionType]="'single'">
        <clr-dg-column>Column</clr-dg-column>
        <clr-dg-column>Column</clr-dg-column>
        <clr-dg-row>
          <clr-dg-cell>Value</clr-dg-cell>
          <clr-dg-cell>Value</clr-dg-cell>
        </clr-dg-row>
      </clr-datagrid>
    </ng-template>
    <ng-template #multi>
      <clr-datagrid #datagridMultiSelect [(clrDgSelected)]="selected" [clrDgSelectionType]="'multi'">
        <clr-dg-column>Column</clr-dg-column>
        <clr-dg-column>Column</clr-dg-column>
        <clr-dg-row>
          <clr-dg-cell>Value</clr-dg-cell>
          <clr-dg-cell>Value</clr-dg-cell>
        </clr-dg-row>
      </clr-datagrid>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class RenderWidthTest {
  currentTest!: string;
  expandable = false;
  hasActions = false;
  selected: any[] = [];
  @ViewChild('dgContainer', { read: ElementRef }) container!: ElementRef<HTMLElement>;
  @ViewChild('datagridDefault', { read: ElementRef }) datagridDefault!: ElementRef<HTMLElement>;
  @ViewChild('datagridSingleSelect', { read: ElementRef }) datagridSingleSelect!: ElementRef<HTMLElement>;
  @ViewChild('datagridMultiSelect', { read: ElementRef }) datagridMultiSelect!: ElementRef<HTMLElement>;
  protected readonly SelectionType = SelectionType;
}

@Component({
  template: `
    <clr-datagrid>
      <clr-dg-column>AAA</clr-dg-column>
      @if (secondColumn) {
        <clr-dg-column>AAA</clr-dg-column>
      }
      @if (firstRow) {
        <clr-dg-row>
          <clr-dg-cell>BBB</clr-dg-cell>
          @if (secondColumn) {
            <clr-dg-cell>BBB</clr-dg-cell>
          }
        </clr-dg-row>
      }
      @if (!firstRow) {
        <clr-dg-row>
          <clr-dg-cell>CCC</clr-dg-cell>
          @if (secondColumn) {
            <clr-dg-cell>CCC</clr-dg-cell>
          }
        </clr-dg-row>
      }
    </clr-datagrid>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class StaticTest {
  secondColumn = true;
  firstRow = true;
}

@Component({
  template: `
    <clr-datagrid>
      <clr-dg-column>AAA</clr-dg-column>
      @if (secondColumn) {
        <clr-dg-column>AAA</clr-dg-column>
      }
      @if (projected) {
        <clr-dg-row>
          <clr-dg-cell>BBB</clr-dg-cell>
          <clr-dg-cell>BBB</clr-dg-cell>
        </clr-dg-row>
      }
      @if (clrDgItems.length > 0) {
        <clr-dg-row *clrDgItems="let n of clrDgItems">
          <clr-dg-cell>BBB</clr-dg-cell>
          <clr-dg-cell>BBB</clr-dg-cell>
        </clr-dg-row>
      }
    </clr-datagrid>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class DynamicTest {
  secondColumn = true;
  projected = false;
  clrDgItems: number[] = [];
}

@Component({
  template: `
    <clr-datagrid>
      @if (fixedWidth) {
        <clr-dg-column [style.width.px]="42">Fixed width</clr-dg-column>
      }
      <clr-dg-column>{{ firstHeader }}</clr-dg-column>
      <clr-dg-column>{{ secondHeader }}</clr-dg-column>
      <clr-dg-row>
        @if (fixedWidth) {
          <clr-dg-cell>Fixed width</clr-dg-cell>
        }
        <clr-dg-cell>{{ firstCell }}</clr-dg-cell>
        <clr-dg-cell>{{ secondCell }}</clr-dg-cell>
      </clr-dg-row>
    </clr-datagrid>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class ColumnsWidthTest {
  firstHeader = 'AAA';
  secondHeader = 'AAA';
  firstCell = 'BBB';
  secondCell = 'BBB';

  fixedWidth = false;
}

@Component({
  template: `
    <clr-datagrid>
      <clr-dg-column>Number</clr-dg-column>
      <clr-dg-row *clrDgItems="let number of numbers">
        <clr-dg-cell>{{ number }}</clr-dg-cell>
      </clr-dg-row>

      <clr-dg-footer>
        <button class="btn btn-sm btn-outline-primary" (click)="changeList()">Change</button>
        <clr-dg-pagination [clrDgPageSize]="pageSize"></clr-dg-pagination>
      </clr-dg-footer>
    </clr-datagrid>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class DatagridHeightTest {
  numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  pageSize = 5;

  changeList() {
    if (this.pageSize === 5) {
      this.pageSize = this.numbers.length; // after 1st click
    } else {
      this.pageSize = 5; // after 3rd click
    }
  }
}

@Component({
  template: `
    <clr-datagrid>
      <clr-dg-column>
        <ng-template *clrDgHideableColumn="{ hidden: firstColumnHidden }">Number</ng-template>
      </clr-dg-column>
      <clr-dg-column>
        <ng-template *clrDgHideableColumn="{ hidden: false }">Number</ng-template>
      </clr-dg-column>
      <clr-dg-row *clrDgItems="let number of numbers">
        <clr-dg-cell>{{ number }}</clr-dg-cell>
        <clr-dg-cell>{{ number }}</clr-dg-cell>
      </clr-dg-row>

      <clr-dg-detail *clrIfDetail="let detail">
        {{ detail }}
      </clr-dg-detail>

      <clr-dg-footer>
        <button class="btn btn-sm btn-outline-primary" (click)="changeList()">Change</button>
        <clr-dg-pagination [clrDgPageSize]="pageSize"></clr-dg-pagination>
      </clr-dg-footer>
    </clr-datagrid>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class DatagridDetailPaneTest {
  numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  pageSize = 5;
  firstColumnHidden = false;

  changeList() {
    if (this.pageSize === 5) {
      this.pageSize = this.numbers.length; // after 1st click
    } else {
      this.pageSize = 5; // after 3rd click
    }
  }
}
