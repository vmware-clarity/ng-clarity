/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';

import { ClrContextSnapshotOptions } from '../interfaces/context.interface';

/**
 * What every snapshot reads, as `provideClrContext()` gives it; read once, when the context service is created.
 * Default: the whole page.
 *
 * @internal
 */
export const CLR_CONTEXT_SCOPE = new InjectionToken<ClrContextSnapshotOptions>('CLR_CONTEXT_SCOPE', {
  providedIn: 'root',
  factory: () => ({}),
});

/**
 * Sets what every snapshot reads. Add it to the application's providers, next to `provideRouter()`;
 * without it, snapshots read the whole page with the defaults. The configuration is fixed once the context service
 * is created; a snapshot can still narrow it with its own `scope`.
 */
export function provideClrContext(scope: ClrContextSnapshotOptions): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: CLR_CONTEXT_SCOPE, useValue: scope }]);
}
