/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';
import { AppfxMultiPageDialogModule } from '@clr/addons/dialog';
import { AppfxStepperModule } from '@clr/addons/stepper';
import { AppfxTabsModule } from '@clr/addons/tabs';
import { AppfxWizardModule } from '@clr/addons/wizard';

@NgModule({
  exports: [AppfxMultiPageDialogModule, AppfxStepperModule, AppfxTabsModule, AppfxWizardModule],
})
export class AppfxWorkflowsModule {}
