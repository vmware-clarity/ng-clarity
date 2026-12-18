/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { createTestHelpers, TestContext } from '@clr/angular/testing';
import { BehaviorSubject } from 'rxjs';

import { ClrDatagridFooter } from './datagrid-footer';
import { SelectionType } from './enums/selection-type';
import { DATAGRID_SPEC_PROVIDERS } from './helpers.mock';
import { ColumnsService } from './providers/columns.service';
import { MOCK_COLUMN_SERVICE_PROVIDER, MockColumnsService } from './providers/columns.service.mock';
import { DetailService } from './providers/detail.service';

describe('Datagrid', () => {
  describe('Components', () => {
    describe('ClrDatagridFooter component', () => {
      const helpers = createTestHelpers();

      describe('View', () => {
        let context: TestContext<ClrDatagridFooter<number>, SimpleTest>;

        beforeEach(() => {
          context = helpers.create<ClrDatagridFooter<number>, SimpleTest>(
            ClrDatagridFooter,
            SimpleTest,
            DATAGRID_SPEC_PROVIDERS
          );
        });

        afterEach(() => {
          context.fixture.destroy();
          const popoverContent = document.querySelectorAll('.clr-popover-content');
          popoverContent.forEach(content => document.body.removeChild(content));
        });

        it('projects content', () => {
          expect(context.clarityElement.textContent.trim()).toMatch('Hello world');
        });

        it('adds the .datagrid-cell class to the host', () => {
          expect(context.clarityElement.classList.contains('datagrid-footer')).toBeTruthy();
        });

        it('does not show the selection details when selection type is None', () => {
          const clarityDirectiveSelection = context.clarityDirective.selection;
          clarityDirectiveSelection.selectionType = SelectionType.None;

          context.detectChanges();

          expect(context.clarityElement.querySelector('.datagrid-footer-select')).toBeNull();
        });

        it('does not show the selection details when selection type is single', () => {
          const clarityDirectiveSelection = context.clarityDirective.selection;
          clarityDirectiveSelection.selectionType = SelectionType.Single;
          clarityDirectiveSelection.current = [1];

          context.detectChanges();

          expect(context.clarityElement.querySelector('.datagrid-footer-select')).toBeNull();
        });

        it('shows the selection details when more than one item is selected', () => {
          const clarityDirectiveSelection = context.clarityDirective.selection;
          clarityDirectiveSelection.selectionType = SelectionType.Multi;
          // The datagrid picks up changes made to the selection in place on every check.
          clarityDirectiveSelection.current!.push(1);
          clarityDirectiveSelection.checkForChanges();
          context.detectChanges();

          expect(context.clarityElement.querySelector('.datagrid-footer-select')).not.toBeNull();
          expect(context.clarityElement.querySelector('.datagrid-footer-select').textContent).toMatch('1');

          clarityDirectiveSelection.current!.push(1);
          clarityDirectiveSelection.checkForChanges();
          context.detectChanges();

          expect(context.clarityElement.querySelector('.datagrid-footer-select')).not.toBeNull();
          expect(context.clarityElement.querySelector('.datagrid-footer-select').textContent).toMatch('2');

          clarityDirectiveSelection.current = [];
          context.detectChanges();

          expect(context.clarityElement.querySelector('.datagrid-footer-select')).toBeNull();
        });
      });

      describe('View with Detail Pane open', () => {
        let context: TestContext<ClrDatagridFooter<void>, SimpleTest>;

        beforeEach(() => {
          context = helpers.create<ClrDatagridFooter<void>, SimpleTest>(ClrDatagridFooter, SimpleTest, [
            ...DATAGRID_SPEC_PROVIDERS,
            MOCK_COLUMN_SERVICE_PROVIDER,
          ]);

          // mock a hideable column
          const columnsService = context.getClarityProvider(ColumnsService) as MockColumnsService;
          columnsService.setColumnAt(columnsService.columns().length, new BehaviorSubject({} as any));
          columnsService.mockAllHideable();

          context.detectChanges();
        });

        it('shows condensed footer with detail pane', () => {
          expect(context.clarityElement.querySelector('clr-dg-column-toggle')).toBeTruthy();
          context.getClarityProvider(DetailService).open({});
          context.detectChanges();
          expect(context.clarityElement.querySelector('clr-dg-column-toggle')).toBeFalsy();
        });
      });
    });
  });
});

@Component({
  template: `<clr-dg-footer>Hello world</clr-dg-footer>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class SimpleTest {}
