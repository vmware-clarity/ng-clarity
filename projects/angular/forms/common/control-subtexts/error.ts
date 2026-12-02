/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, Optional } from '@angular/core';
import { ClarityIcons, ClrIcon, errorStandardIcon } from '@clr/angular/icon';

import { ClrAbstractControl, CONTROL_SUFFIX } from '../abstract-control';
import { ContainerIdService } from '../providers/container-id.service';
import { ControlIdService } from '../providers/control-id.service';

@Component({
  selector: 'clr-control-error',
  template: `
    <cds-icon class="clr-validate-icon" shape="error-standard" status="danger" aria-hidden="true"></cds-icon>
    <span class="clr-subtext">
      <ng-content></ng-content>
    </span>
  `,
  host: {
    '[class.clr-subtext-wrapper]': 'true',
    '[class.error]': 'true',
    '[attr.id]': 'id',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrIcon],
})
export class ClrControlError extends ClrAbstractControl {
  override controlIdSuffix = CONTROL_SUFFIX.ERROR;

  constructor(
    @Optional() protected override controlIdService: ControlIdService,
    @Optional() protected override containerIdService: ContainerIdService
  ) {
    super(controlIdService, containerIdService);
    ClarityIcons.addIcons(errorStandardIcon);
  }
}
