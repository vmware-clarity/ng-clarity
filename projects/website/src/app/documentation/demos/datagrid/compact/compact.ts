/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrDatagridModule } from '@clr/angular/data/datagrid';
import { ClrCheckboxModule } from '@clr/angular/forms/checkbox';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { ClrRadioModule } from '@clr/angular/forms/radio';
import { ClrIcon, ClrIconModule } from '@clr/angular/icon';
import {
  ClrPopoverContent,
  ClrPopoverHostDirective,
  ClrStopEscapePropagationDirective,
} from '@clr/angular/popover/common';
import { ClrTooltipModule } from '@clr/angular/popover/tooltip';
import { ClrIfExpanded } from '@clr/angular/utils/conditional';

import { StackblitzExampleComponent } from '../../../../shared/stackblitz-example/stackblitz-example.component';
import { Inventory } from '../inventory/inventory';
import { User } from '../inventory/user';
import { CommonFiles } from '../utils/stackblitz-common-data';

const COMPACT_EXAMPLE = `
<clr-datagrid class="datagrid-compact">
  <clr-dg-column>User ID</clr-dg-column>
  <clr-dg-column>Name</clr-dg-column>
  <clr-dg-column>Pokemon</clr-dg-column>
  @for (user of users; track user.id) {
    <clr-dg-row>
      <clr-dg-cell>{{ user.id }}</clr-dg-cell>
      <clr-dg-cell>
        <clr-icon shape="user"></clr-icon>
        {{ user.name }}
      </clr-dg-cell>
      <clr-dg-cell>{{ user.pokemon.name }}</clr-dg-cell>
    </clr-dg-row>
  }

  <clr-dg-footer>{{ users.length }} users</clr-dg-footer>
</clr-datagrid>
`;

const ELLIPSIS_EXAMPLE = `
<clr-datagrid class="datagrid-overflow-ellipsis">
  <clr-dg-column>User ID</clr-dg-column>
  <clr-dg-column>Name</clr-dg-column>
  <clr-dg-column [style.width.px]="300">Long Text Static Width 300px</clr-dg-column>
  <clr-dg-column>Pokemon</clr-dg-column>
  <clr-dg-column>Creation date</clr-dg-column>
  @for (user of users; track user.id) {
    <clr-dg-row>
      <clr-dg-cell>{{ user.id }}</clr-dg-cell>
      <clr-dg-cell>
        <clr-icon shape="user"></clr-icon>
        {{ user.name }}
      </clr-dg-cell>
      <clr-dg-cell>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Proin in neque ins id sed quam.
      </clr-dg-cell>
      <clr-dg-cell>{{ user.pokemon.name }}</clr-dg-cell>
      <clr-dg-cell>{{ user.creation | date }}</clr-dg-cell>
    </clr-dg-row>
  }

  <clr-dg-footer>{{ users.length }} users</clr-dg-footer>
</clr-datagrid>
`;

const FULL_EXAMPLE_HTML = `
<form clrForm>
  <clr-radio-container>
    <label>Overflow examples</label>
    <clr-radio-wrapper>
      <input type="radio" clrRadio name="detail" value="tooltip" [(ngModel)]="detail" />
      <label>Tooltip</label>
    </clr-radio-wrapper>
    <clr-radio-wrapper>
      <input type="radio" clrRadio name="detail" value="rowDetails" [(ngModel)]="detail" />
      <label>Row details</label>
    </clr-radio-wrapper>
    <clr-radio-wrapper>
      <input type="radio" clrRadio name="detail" value="title" [(ngModel)]="detail" />
      <label>Title (is A11Y contrast limited)</label>
    </clr-radio-wrapper>
  </clr-radio-container>
  <clr-toggle-container>
    <label>Compact</label>
    <clr-toggle-wrapper>
      <input type="checkbox" clrToggle name="compact" [(ngModel)]="compact" />
      <label>{{ compact ? 'ON' : 'OFF' }}</label>
    </clr-toggle-wrapper>
  </clr-toggle-container>
</form>

<clr-datagrid [class.datagrid-compact]="compact" class="datagrid-overflow-ellipsis">
  <clr-dg-column>User ID</clr-dg-column>
  <clr-dg-column>Name</clr-dg-column>
  <clr-dg-column [style.width.px]="300">Long Text Static Width 300px</clr-dg-column>
  <clr-dg-column>Pokemon</clr-dg-column>
  <clr-dg-column>Creation date</clr-dg-column>
  @for (user of users; track user.id) {
    <clr-dg-row>
      <clr-dg-cell>{{ user.id }}</clr-dg-cell>
      <clr-dg-cell>
        <clr-icon shape="user"></clr-icon>
        {{ user.name }}
      </clr-dg-cell>
      <clr-dg-cell [attr.title]="detail === 'title' ? longString : null">
        @if (detail === 'tooltip') {
          <clr-tooltip>
            <clr-icon clrTooltipTrigger shape="info-circle" solid></clr-icon>
            <clr-tooltip-content clrPosition="bottom-right" clrSize="lg">
              {{ longString }}
            </clr-tooltip-content>
          </clr-tooltip>
        }
        {{ longString }}
      </clr-dg-cell>
      <clr-dg-cell>{{ user.pokemon.name }}</clr-dg-cell>
      <clr-dg-cell>{{ user.creation | date }}</clr-dg-cell>

      @if (detail === 'rowDetails') {
        <ng-container ngProjectAs="clr-dg-row-detail">
          <clr-dg-row-detail *clrIfExpanded [clrDgReplace]="true">
            <clr-dg-cell>{{ user.id }}</clr-dg-cell>
            <clr-dg-cell>
              <clr-icon shape="user"></clr-icon>
              {{ user.name }}
            </clr-dg-cell>
            <clr-dg-cell>{{ longString }}</clr-dg-cell>
            <clr-dg-cell>{{ user.pokemon.name }}</clr-dg-cell>
            <clr-dg-cell>{{ user.creation | date }}</clr-dg-cell>
          </clr-dg-row-detail>
        </ng-container>
      }
    </clr-dg-row>
  }

  <clr-dg-footer>{{ users.length }} users</clr-dg-footer>
</clr-datagrid>
`;
const FULL_EXAMPLE_TS = `
import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrDatagridModule } from '@clr/angular/data/datagrid';
import { ClrCheckboxModule } from '@clr/angular/forms/checkbox';
import { ClrRadioModule } from '@clr/angular/forms/radio';
import { ClrIcon } from '@clr/angular/icon';
import { ClrTooltipModule } from '@clr/angular/popover/tooltip';
import { Inventory } from './inventory/inventory';
import { User } from './inventory/user';

@Component({
  selector: 'app-example',
  templateUrl: './example.component.html',
  styleUrl: './example.component.scss',

  providers: [Inventory],
  imports: [
    DatePipe,
    FormsModule,
    ClrCheckboxModule,
    ClrDatagridModule,
    ClrIcon,
    ClrRadioModule,
    ClrTooltipModule,
  ],
})
export class ExampleComponent {
  users: User[];
  compact = true;
  detail = 'tooltip';
  longString =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Proin in neque pellentesque eget id sed quam.';

  constructor(public inventory: Inventory) {
    this.inventory.size = 10;
    this.inventory.reset();
    this.users = this.inventory.all;
  }
}
`;

@Component({
  selector: 'clr-datagrid-compact-demo',
  templateUrl: './compact.html',
  providers: [Inventory],
  styleUrl: '../datagrid.demo.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ClrDatagridModule,
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    ClrIcon,
    ClrIconModule,
    StackblitzExampleComponent,
    FormsModule,
    ClrCommonFormsModule,
    ClrRadioModule,
    ClrCheckboxModule,
    ClrTooltipModule,
    ClrPopoverContent,
    ClrIfExpanded,
    DatePipe,
  ],
})
export class DatagridCompactDemo {
  compactExample = COMPACT_EXAMPLE;
  ellipsisExample = ELLIPSIS_EXAMPLE;
  fullExampleHtml = FULL_EXAMPLE_HTML;
  fullExampleTs = FULL_EXAMPLE_TS;
  commonFiles = CommonFiles;

  users: User[];
  compact = true;
  detail = 'tooltip';
  longString = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Proin in neque pellentesque eget id sed quam.';

  constructor(inventory: Inventory) {
    inventory.size = 10;
    inventory.reset();
    this.users = inventory.all;
  }
}
