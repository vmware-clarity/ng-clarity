/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ClrIcon } from '@clr/angular/icon';
import { ClrTabsModule } from '@clr/angular/layout/tabs';
import { ClrKeyFocusModule } from '@clr/angular/utils';
import { ClrIfActive } from '@clr/angular/utils/conditional';

import { TabsActionsAngularDemo } from './tabs-actions-angular';
import { TabsAngularDemo } from './tabs-angular';
import { TabsStaticDemo } from './tabs-static';
import { TabsDemo } from './tabs.demo';
import { ROUTING } from './tabs.demo.routing';

@NgModule({
  imports: [CommonModule, ClrIcon, ClrIfActive, ClrTabsModule, ROUTING, ClrKeyFocusModule],
  declarations: [TabsDemo, TabsStaticDemo, TabsAngularDemo, TabsActionsAngularDemo],
  exports: [TabsDemo, TabsStaticDemo, TabsAngularDemo, TabsActionsAngularDemo],
})
export class TabsDemoModule {}
