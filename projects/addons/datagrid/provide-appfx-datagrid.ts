/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  EnvironmentProviders,
  InjectionToken,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
  Provider,
  Type,
} from '@angular/core';
import { angleDoubleIcon, angleIcon, banIcon, ClarityIcons, dragHandleIcon, plusIcon } from '@clr/angular/icon';

import { DatagridStrings } from './i18n/datagrid-strings.service';
import { appfxDatagridErrorNotifiableToken, ErrorNotifiable } from './interfaces/tokens';

/** App-level options of `appfx-datagrid`, for `provideAppfxDatagrid()`. */
export interface AppfxDatagridOptions {
  /** Shows the errors the datagrid can't recover from. */
  errorNotifiable?: Type<ErrorNotifiable>;
  /** Replaces the default strings, for example with a subclass of `DatagridStrings` that translates them. */
  strings?: Type<DatagridStrings>;
}

/**
 * The strings given to `provideAppfxDatagrid()`. `AppfxDatagridModule` provides `DatagridStrings` itself, so the
 * override goes through its own token: it applies whether the module is imported in the same injector or below it.
 */
export const APPFX_DATAGRID_STRINGS = new InjectionToken<DatagridStrings>('APPFX_DATAGRID_STRINGS');

export function registerDatagridIcons(): void {
  ClarityIcons.addIcons(angleDoubleIcon, angleIcon, banIcon, dragHandleIcon, plusIcon);
}

/**
 * Sets up `appfx-datagrid` for the application. Add it to the application providers:
 *
 * ```ts
 * bootstrapApplication(App, {
 *   providers: [provideAppfxDatagrid({ errorNotifiable: MyErrorNotifier, strings: MyDatagridStrings })],
 * });
 * ```
 */
export function provideAppfxDatagrid(options: AppfxDatagridOptions = {}): EnvironmentProviders {
  const providers: Array<Provider | EnvironmentProviders> = [provideEnvironmentInitializer(registerDatagridIcons)];
  if (options.errorNotifiable) {
    providers.push({ provide: appfxDatagridErrorNotifiableToken, useClass: options.errorNotifiable });
  }
  if (options.strings) {
    providers.push({ provide: APPFX_DATAGRID_STRINGS, useClass: options.strings });
  }
  return makeEnvironmentProviders(providers);
}
