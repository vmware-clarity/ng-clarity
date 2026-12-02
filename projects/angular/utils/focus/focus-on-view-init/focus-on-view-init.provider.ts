/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { InjectionToken } from '@angular/core';

// Default for the clrFocusOnViewInit directive's isEnabled property. Provide FOCUS_ON_VIEW_INIT to change it.
export const FOCUS_ON_VIEW_INIT = new InjectionToken<boolean>('FOCUS_ON_VIEW_INIT', {
  providedIn: 'root',
  factory: () => true,
});
