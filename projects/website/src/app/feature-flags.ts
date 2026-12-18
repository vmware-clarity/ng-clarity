/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

export function getFeatureFlags() {
  const queryParams = new URLSearchParams(window.location.search);

  return {
    accessibility: queryParams.get('accessibility') === 'true',
    ai: queryParams.get('ai') === 'true',
    themeBuilderOnly: queryParams.get('themeBuilderOnly') === 'true',
  };
}
