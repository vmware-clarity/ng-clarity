/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule, Type } from '@angular/core';
import { ClrIcon } from '@clr/angular/icon';

import { ClrModal } from './modal';
import { ClrModalBody } from './modal-body';
import { ClrModalHostComponent } from './modal-host.component';

export const CLR_MODAL_DIRECTIVES: Type<any>[] = [ClrModal, ClrModalBody, ClrModalHostComponent];

@NgModule({
  imports: [CLR_MODAL_DIRECTIVES, ClrIcon],
  exports: [CLR_MODAL_DIRECTIVES, ClrIcon],
})
export class ClrModalModule {}
