/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

export * from './combobox.module';
export * from './combobox-container';
export * from './combobox';
export * from './options';
export * from './option';
export * from './option-group';
export * from './option-items.directive';
export * from './option-selected.directive';
export { ClrComboboxIdentityFunction, ClrComboboxResolverFunction } from './model/combobox.model';
// Re-exported so that apps can import the template context type of *clrOptionItems from this entry point.
export { ClrIterableContext } from '@clr/angular/utils';
