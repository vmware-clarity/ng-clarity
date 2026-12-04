/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppfxDatagridModule, ColumnDefinition } from '@clr/addons/datagrid';
import { SelectionType } from '@clr/angular/data/datagrid';
import { ClrAlertModule } from '@clr/angular/emphasis/alert';

import { Inventory, VmItem } from '../inventory/inventory';

@Component({
  selector: 'persistence-grid-demo',
  imports: [AppfxDatagridModule, ClrAlertModule],
  standalone: true,
  templateUrl: 'persistence-grid-demo.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [Inventory],
})
export class PersistenceGridDemoComponent {
  SelectionType = SelectionType;
  protected readonly allItems: VmItem[];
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

  constructor(private inventory: Inventory) {
    inventory.reset();
    this.allItems = inventory.allItems;
  }
}
