/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrDatagridModule } from '@clr/angular/data/datagrid';
import { ClrPopoverHostDirective, ClrStopEscapePropagationDirective } from '@clr/angular/popover/common';

import { EXAMPLES } from './examples';
import { CodeSnippetComponent } from '../../../../shared/code-snippet/code-snippet.component';
import { StackblitzExampleComponent } from '../../../../shared/stackblitz-example/stackblitz-example.component';
import { Inventory } from '../inventory/inventory';
import { User } from '../inventory/user';
import { ColorFilter } from '../utils/color-filter';
import { PokemonFilter } from '../utils/pokemon-filter';
import { CommonFiles } from '../utils/stackblitz-common-data';

@Component({
  selector: 'clr-datagrid-filtering-demo',
  providers: [Inventory],
  templateUrl: './filtering.html',
  styleUrl: '../datagrid.demo.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CodeSnippetComponent,
    StackblitzExampleComponent,
    ClrDatagridModule,
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    ColorFilter,
    DatePipe,
  ],
})
export class DatagridFilteringDemo {
  examples = EXAMPLES;
  users: User[];
  myFilterValue = 'A';
  pokemonFilter = new PokemonFilter();
  commonFiles = CommonFiles;

  colorFilters = {
    ...this.commonFiles.additionalFiles,
    'utils/color-filter.ts': require('!raw-loader!../utils/color-filter-default.ts').default,
  };

  colorFiltersTemplateVariable = {
    ...this.commonFiles.additionalFiles,
    'utils/color-filter.ts': require('!raw-loader!../utils/color-filter.ts').default,
  };
  pokemonFilters = {
    ...this.commonFiles.additionalFiles,
    'utils/pokemon-filter.ts': require('!raw-loader!../utils/pokemon-filter.ts').default,
  };

  constructor(inventory: Inventory) {
    inventory.size = 10;
    inventory.reset();
    this.users = inventory.all;
  }
}
