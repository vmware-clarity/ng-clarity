/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import {
  ActionDefinition,
  AppfxDatagridModule,
  ClientSideExportConfig,
  ColumnDefinition,
  ExportProviderService,
} from '@clr/addons/datagrid';
import { SelectionType } from '@clr/angular/data/datagrid';

import { GridConfigDemoOptions, GridConfigFormComponent } from '../grid-config/grid-config-form.component';
import { Inventory, VmItem } from '../inventory/inventory';

@Component({
  imports: [AppfxDatagridModule, GridConfigFormComponent],
  standalone: true,
  templateUrl: 'client-side-grid-demo.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [ExportProviderService, Inventory],
})
export class ClientSideDatagridDemoComponent {
  resetting = false;
  allVms!: VmItem[];
  selectedVms: VmItem[] = [];
  filteredVms!: VmItem[];
  SelectionType = SelectionType;

  actions = [
    {
      id: 'com.domain.a1',
      label: 'Action 1',
      enabled: true,
      isVisible: true,
    },
    {
      id: 'com.domain.a2',
      label: 'Action 2',
      enabled: true,
      isVisible: true,
    },
    {
      id: 'com.domain.a3',
      label: 'Action 3',
      enabled: true,
      isVisible: true,
    },
    {
      id: 'com.domain.a4',
      label: 'Action 4',
      enabled: true,
      isVisible: true,
    },
    {
      id: 'com.domain.a5',
      label: 'Action 5',
      enabled: true,
      isVisible: true,
    },
    {
      id: 'com.domain.a6',
      label: 'Action 6',
      enabled: true,
      isVisible: true,
    },
    {
      id: 'com.domain.a7',
      label: 'Action 7',
      enabled: true,
      isVisible: true,
    },
    {
      id: 'com.domain.a8',
      label: 'Action 8',
      enabled: true,
      isVisible: true,
    },
  ];

  protected readonly footerActions: ActionDefinition[] = [
    {
      id: 'export-pdf',
      label: 'Export to PDF',
      enabled: false,
      tooltipWhenDisabled: 'PDF export is unavailable in this demo.',
    },
  ];

  protected options: GridConfigDemoOptions = {
    totalItems: 100,
    selectionType: SelectionType.Multi,
    pageSize: 10,
    pageSizeOptions: [5, 10, 25, 50, 100],
    enableExport: true,
    simulateExportFailure: false,
    showFooter: true,
    showColumnToggle: true,
    enableRowSelection: true,
    compactDatagrid: true,
    disabled: false,
    loading: false,
  };

  protected readonly columns: ColumnDefinition<VmItem>[] = [
    {
      displayName: 'Virtual Machine ID',
      field: 'id',
      hidden: true,
    },
    {
      displayName: 'VM Name',
      field: 'name',
    },
    {
      displayName: 'State',
      field: 'state',
    },
    {
      displayName: 'Status',
      field: 'status',
    },
    {
      displayName: 'Used space',
      field: 'usedSpace',
    },
    {
      displayName: 'CPUs',
      field: 'cpus',
      width: '40px',
    },
    {
      displayName: 'Creation date',
      field: 'creation',
    },
  ];

  protected exportConfig: ClientSideExportConfig;
  /** An export that always fails, so the error notifier given to provideAppfxDatagrid() shows the error. */
  protected failingExportConfig: ClientSideExportConfig;
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  constructor(private inventory: Inventory) {
    this.reset();
    this.exportConfig = this.getExportProperties();
    this.failingExportConfig = {
      ...this.exportConfig,
      // Every export reads the column names for the CSV header, so this fails whatever is exported.
      columnDefinitions: [
        {
          field: 'name',
          get displayName(): string {
            throw new Error('Simulated export failure');
          },
        },
      ],
    };
  }

  onActionClick(action: ActionDefinition): void {
    console.log(action);
  }

  onSearchTermChange(searchTerm: string): void {
    if (!searchTerm || searchTerm === '') {
      this.filteredVms = this.allVms || [];
    }

    searchTerm = searchTerm.toLowerCase();

    this.filteredVms = this.allVms.filter(
      (item: VmItem) =>
        item.id.toString().indexOf(searchTerm) !== -1 ||
        item.color.toLowerCase().indexOf(searchTerm) !== -1 ||
        item.name.toLowerCase().indexOf(searchTerm) !== -1 ||
        item.creation.toString().toLowerCase().indexOf(searchTerm) !== -1 ||
        item.pokemon.toString().toLowerCase().indexOf(searchTerm) !== -1
    );
  }

  onSelectedItemsChange(selectedItems: VmItem[]) {
    this.selectedVms = [...selectedItems];
  }

  reset(): void {
    this.resetting = true;

    // Timeout to make sure we completely reset the datagrid.
    setTimeout(() => {
      this.inventory.size = this.options.totalItems;
      this.inventory.reset();
      this.allVms = this.inventory.allItems;
      this.filteredVms = this.allVms;
      this.selectedVms = [];
      this.resetting = false;
      this.changeDetectorRef.markForCheck();
    });
  }

  refresh(): void {
    this.options.loading = true;
    setTimeout(() => {
      this.options.loading = false;
      this.filteredVms = [...this.inventory.allItems];
      this.changeDetectorRef.markForCheck();
    }, 1000);
  }

  private getExportProperties(): ClientSideExportConfig {
    return {
      exportedFileName: 'exported-file',
      columnDefinitions: [...this.columns],
    };
  }
}
