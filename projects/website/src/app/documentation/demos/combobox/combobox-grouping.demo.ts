/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrComboboxModule } from '@clr/angular/forms/combobox';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { ClrPopoverHostDirective, ClrStopEscapePropagationDirective } from '@clr/angular/popover/common';

import { GroupedStates, groupedStates } from './states';
import { StackblitzExampleComponent } from '../../../shared/stackblitz-example/stackblitz-example.component';

const basicHTML = `
<clr-combobox-container>
  <label>My State</label>
  <clr-combobox [(ngModel)]="selection" name="myState">
    <clr-options>
      @for (group of groupedStates; track group.name) {
        <clr-option-group [clrOptionGroupLabel]="group.name">
          <clr-option *clrOptionItems="let state of group.states; field: 'name'" [clrValue]="state">
            {{ state.name }}
          </clr-option>
        </clr-option-group>
      }
    </clr-options>
  </clr-combobox>
  <clr-control-helper>Which state do you live in?</clr-control-helper>
  <clr-control-error>There was an error</clr-control-error>
</clr-combobox-container>
`;

const basicComponent = `
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { groupedStates, GroupedStates } from './states';
import { ClrFormsModule } from '@clr/angular/forms';
import { ClrComboboxModule } from '@clr/angular/forms/combobox';
import { ClrIcon } from '@clr/angular/icon';

@Component({
  selector: 'app-example',
  templateUrl: './example.component.html',

  imports: [FormsModule, ClrIcon, ClrFormsModule, ClrComboboxModule],
})
export class ExampleComponent {
  groupedStates = groupedStates;
  selection: GroupedStates[] = [];
}
`;

const additionalFiles = {
  'states.ts': require('!raw-loader!./states.ts').default,
};

@Component({
  selector: 'clr-combobox-grouping-demo',
  templateUrl: './combobox-grouping.demo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ClrComboboxModule,
    ClrCommonFormsModule,
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    FormsModule,
    StackblitzExampleComponent,
  ],
})
export class ComboboxGroupingDemo {
  basicHTML = basicHTML;
  basicComponent = basicComponent;
  additionalFiles = additionalFiles;

  groupedStates = groupedStates;
  selection: GroupedStates[] = [];
}
