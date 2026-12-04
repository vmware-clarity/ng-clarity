/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { ClrDatepickerModule } from '@clr/angular/forms/datepicker';
import { ClrPopoverHostDirective, ClrStopEscapePropagationDirective } from '@clr/angular/popover/common';

@Component({
  selector: 'clr-date-range-picker-en-us-demo',
  template: `
    <h4 cds-text="subsection" class="clr-mt-32px">Locale Identifier: en-US</h4>
    <form clrForm clrLayout="vertical">
      <clr-date-range-container>
        <label>US locale</label>
        <input type="date" autocomplete="off" clrStartDate />
        <input type="date" autocomplete="off" clrEndDate />
      </clr-date-range-container>
    </form>
    <table class="table" cds-text="body">
      <thead>
        <tr>
          <th class="left">Key</th>
          <th class="left">Value</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="left">Language</td>
          <td class="left">English</td>
        </tr>
        <tr>
          <td class="left">Territory</td>
          <td class="left">US</td>
        </tr>
        <tr>
          <td class="left">First Day of the Week (Retrieved from Angular)</td>
          <td class="left">Sunday (S)</td>
        </tr>
        <tr>
          <td class="left">Date Format (Retrieved from Angular)</td>
          <td class="left">M/d/yy</td>
        </tr>
        <tr>
          <td class="left">Placeholder Generated</td>
          <td class="left">MM/DD/YYYY</td>
        </tr>
      </tbody>
    </table>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    FormsModule,
    ClrCommonFormsModule,
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    ClrDatepickerModule,
  ],
})
export class DateRangePickerENUSDemo {}
