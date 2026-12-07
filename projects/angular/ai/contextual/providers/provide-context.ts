/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';

import { ClrContextDomExtractor } from '../dom/dom-context-collector';
import { ClrApplicationContext, ClrContextSnapshotOptions } from '../interfaces/context.interface';

/** How the application wants its context read, given once with `provideClrContext()`. */
export interface ClrContextConfig {
  /** The application every snapshot describes. Default: the page's host name. */
  application?: ClrApplicationContext;
  /**
   * Which views are read: `'all'` (the default) reads every view; `'enabled'` reads only views whose root has a
   * `[clrContext]`, and reports the others as `enabled: false`, with nothing about the page.
   */
  views?: 'all' | 'enabled';
  /** What every snapshot reads. Default: the whole page. */
  scope?: ClrContextSnapshotOptions;
  /** List the router's routes in `availableRoutes`. Default `false`. */
  routes?: boolean;
  /** Describe markup with neither a role nor an accessible name, such as other libraries' components. */
  extractors?: ClrContextDomExtractor[];
}

/**
 * The configuration `provideClrContext()` gives; read once, when the context services are created.
 *
 * @internal
 */
export const CLR_CONTEXT_CONFIG = new InjectionToken<ClrContextConfig>('CLR_CONTEXT_CONFIG');

/**
 * Sets how the application's context is read. Add it to the application's providers, next to `provideRouter()`;
 * without it, snapshots read the whole page with the defaults. The configuration is fixed once the context service
 * is created; a snapshot can still narrow it with its own `scope`.
 */
export function provideClrContext(config: ClrContextConfig = {}): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: CLR_CONTEXT_CONFIG, useValue: config }]);
}
