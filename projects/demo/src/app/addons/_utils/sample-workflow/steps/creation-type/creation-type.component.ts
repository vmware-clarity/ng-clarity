/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StepModelHolder } from '@clr/addons/var';
import { ClrRadioModule } from '@clr/angular/forms/radio';

import { CreationType, CreationTypeModel } from './creation-type.model';

@Component({
  selector: 'clr-demo-creation-type',
  standalone: true,
  imports: [ClrRadioModule, FormsModule],
  templateUrl: 'creation-type.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class CreationTypeComponent implements StepModelHolder {
  readonly CreationType = CreationType;
  model!: CreationTypeModel;
}
