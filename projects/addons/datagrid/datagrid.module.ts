/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ModuleWithProviders, NgModule, Type } from '@angular/core';

import { DatagridActionBarComponent } from './addons/action-bar/datagrid-action-bar.component';
import { DatagridPageDirective } from './addons/datagrid-page/datagrid-page.directive';
import { DatagridPersistSettingsDirective } from './addons/persist-settings/datagrid-persist-settings.directive';
import { DatagridContentNoWrapDirective } from './addons/user-preferences/datagrid-content-no-wrap.directive';
import { DatagridComponent } from './datagrid.component';
import { DatagridFilterComponent } from './filters/datagrid-filter.component';
import { appfxDatagridErrorNotifiableToken, ErrorNotifiable } from './interfaces/tokens';
import { DatagridPreserveSelectionDirective } from './preserve-selection/datagrid-preserve-selection.directive';

const exportedComponents: Array<Type<any>> = [DatagridComponent, DatagridActionBarComponent, DatagridFilterComponent];

const exportedDirectives: Array<Type<any>> = [
  DatagridPageDirective,
  DatagridPersistSettingsDirective,
  DatagridPreserveSelectionDirective,
  DatagridContentNoWrapDirective,
];

@NgModule({
  imports: [...exportedComponents, ...exportedDirectives],
  exports: [...exportedComponents, ...exportedDirectives],
})
export class AppfxDatagridModule {
  static forRoot(errorNotifiableService: Type<ErrorNotifiable>): ModuleWithProviders<AppfxDatagridModule> {
    return {
      ngModule: AppfxDatagridModule,
      providers: [{ provide: appfxDatagridErrorNotifiableToken, useClass: errorNotifiableService }],
    };
  }
}
