/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';

import { IfTabActiveDirective } from './if-tab-active/if-tab-active.directive';
import { TabLinksComponent } from './tab-links/tab-links.component';
import { TabsComponent } from './tabs.component';

const components = [TabsComponent, TabLinksComponent, IfTabActiveDirective];

@NgModule({
  imports: [...components],
  exports: [...components],
})
export class AppfxTabsModule {}
