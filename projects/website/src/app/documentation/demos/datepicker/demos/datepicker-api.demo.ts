/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrAlertModule } from '@clr/angular/emphasis/alert';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { ClrDatepickerModule, ClrWeekday } from '@clr/angular/forms/datepicker';
import { ClrSelectModule } from '@clr/angular/forms/select';
import { ClrPopoverHostDirective, ClrStopEscapePropagationDirective } from '@clr/angular/popover/common';

import { StackblitzExampleComponent } from '../../../../shared/stackblitz-example/stackblitz-example.component';

const BASIC_EXAMPLE = `
<form clrForm>
  <clr-date-container>
    <label>Date</label>
    <input type="date" autocomplete="off" clrDate name="demo" [(ngModel)]="value" />
  </clr-date-container>
</form>
`;

const MIN_EXAMPLE = `
<form clrForm>
  <clr-date-container>
    <label>Min date: 2019-11-17</label>
    <input type="date" autocomplete="off" clrDate name="minDemo" [(ngModel)]="value" min="2019-11-17" />
    <clr-control-error *clrIfError="'min'">Error message about min date</clr-control-error>
  </clr-date-container>
</form>
`;

const MAX_EXAMPLE = `
<form clrForm>
  <clr-date-container>
    <label>Max date: 2019-11-19</label>
    <input type="date" autocomplete="off" clrDate name="maxDemo" [(ngModel)]="value" max="2019-11-19" />
    <clr-control-error *clrIfError="'max'">Error message about max date</clr-control-error>
  </clr-date-container>
</form>
`;

const MIN_MAX_EXAMPLE = `
<form clrForm>
  <clr-date-container>
    <label>Min date: 2019-11-17 AND Max date: 2019-11-19</label>
    <input
      type="date"
      autocomplete="off"
      clrDate
      name="minMaxDemo"
      [(ngModel)]="value"
      min="2019-11-17"
      max="2019-11-19"
    />
    <clr-control-error *clrIfError="'min'">Error message about min date</clr-control-error>
    <clr-control-error *clrIfError="'max'">Error message about max date</clr-control-error>
  </clr-date-container>
</form>
`;

const WITH_ACTION_BUTTONS_EXAMPLE = `
<form clrForm>
  <clr-date-container [showActionButtons]="true">
    <label>Date</label>
    <input type="date" autocomplete="off" clrDate name="withActionButtons" [(ngModel)]="value" />
  </clr-date-container>
</form>
`;

const FIRST_DAY_OF_WEEK_EXAMPLE = `
<form clrForm>
  <clr-date-container [clrFirstDayOfWeek]="firstDayOfWeek">
    <label>Pick a date</label>
    <input type="date" autocomplete="off" clrDate name="firstDayDemo" [(ngModel)]="value" />
  </clr-date-container>
</form>
`;

const FIRST_DAY_OF_WEEK_EXAMPLE_TS = `
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrFormsModule } from '@clr/angular/forms';
import { ClrWeekday } from '@clr/angular/forms/datepicker';

@Component({
  selector: 'app-example',
  templateUrl: './example.component.html',
  styleUrl: './example.component.scss',

  imports: [FormsModule, ClrFormsModule],
})
export class ExampleComponent {
  value: string | undefined;

  // Force Monday to be the first day of the week regardless of locale.
  firstDayOfWeek: ClrWeekday = ClrWeekday.Monday;
}
`;

const COMMON_EXAMPLE_TS = `
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrFormsModule } from '@clr/angular/forms';

@Component({
  selector: 'app-example',
  templateUrl: './example.component.html',
  styleUrl: './example.component.scss',

  imports: [FormsModule, ClrFormsModule],
})
export class ExampleComponent {
  value: string | undefined;
}
`;

@Component({
  selector: 'clr-datepicker-api-demo',
  templateUrl: './datepicker-api.demo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    FormsModule,
    ClrCommonFormsModule,
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    ClrDatepickerModule,
    ClrSelectModule,
    StackblitzExampleComponent,
    ClrAlertModule,
  ],
})
export class DatepickerAPIDemo {
  basicExample = BASIC_EXAMPLE;
  basicExampleTs = COMMON_EXAMPLE_TS;

  minExample = MIN_EXAMPLE;
  minExampleTs = COMMON_EXAMPLE_TS;

  maxExample = MAX_EXAMPLE;
  maxExampleTs = COMMON_EXAMPLE_TS;

  minMaxExample = MIN_MAX_EXAMPLE;
  minMaxExampleTs = COMMON_EXAMPLE_TS;

  withActionButtonsExample = WITH_ACTION_BUTTONS_EXAMPLE;
  withActionButtonsExampleTs = COMMON_EXAMPLE_TS;

  firstDayOfWeekExample = FIRST_DAY_OF_WEEK_EXAMPLE;
  firstDayOfWeekExampleTs = FIRST_DAY_OF_WEEK_EXAMPLE_TS;

  weekdayOptions: { label: string; value: ClrWeekday | null }[] = [
    { label: 'Locale Default', value: null },
    { label: ClrWeekday[0], value: ClrWeekday.Sunday },
    { label: ClrWeekday[1], value: ClrWeekday.Monday },
    { label: ClrWeekday[2], value: ClrWeekday.Tuesday },
    { label: ClrWeekday[3], value: ClrWeekday.Wednesday },
    { label: ClrWeekday[4], value: ClrWeekday.Thursday },
    { label: ClrWeekday[5], value: ClrWeekday.Friday },
    { label: ClrWeekday[6], value: ClrWeekday.Saturday },
  ];

  demo: string | undefined;
  minDemo: string | undefined;
  maxDemo: string | undefined;
  minMaxDemo: string | undefined;
  actionButtonsDemo: string | undefined;
  firstDayDemo: string | undefined;

  firstDayOfWeek: ClrWeekday | null = null;
}
