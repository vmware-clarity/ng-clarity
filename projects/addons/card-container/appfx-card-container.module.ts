/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';

import { AppfxCardComponent } from './card/appfx-card.component';
import { AppfxCardContainerComponent } from './container/appfx-card-container.component';
import { AppfxCardContainerSettingsComponent } from './settings/appfx-card-container-settings.component';

/**
 * AppFx Card Container module
 * declaration and exports of needed components
 */
@NgModule({
  imports: [AppfxCardComponent, AppfxCardContainerComponent, AppfxCardContainerSettingsComponent],
  exports: [AppfxCardComponent, AppfxCardContainerComponent, AppfxCardContainerSettingsComponent],
})
export class AppfxCardContainerModule {}
