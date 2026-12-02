/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { InjectionToken, NgModule } from '@angular/core';

import { WorkflowModelMonitorComponent } from './debug/workflow-model-monitor.component';
import { ErrorComponent } from './error/error.component';
import { SpinnerComponent } from './spinner/spinner.component';
import { StepContainerComponent } from './step-container/step-container.component';
import {
  ValidationBannerComponent,
  ValidationBannerInternalComponent,
} from './step-container/validation-banner/validation-banner.component';

/**
 * This token is used to determine if the Wizard/Dialog is opened through ModalService.
 * If it is not injected (value is null), this means the the component is used directly,
 * without ModalService.
 * If the value is true, this means that the component is opened using
 * ModalService.openModalComponent API.
 * If the value is false, this means that the component is opened using
 * ModalService.openModal API (which is not correct).
 */
export const modalServiceToken = new InjectionToken('ModalService#openModalComponent');

const components = [
  ValidationBannerComponent,
  ValidationBannerInternalComponent,
  StepContainerComponent,
  WorkflowModelMonitorComponent,
  ErrorComponent,
  SpinnerComponent,
];

@NgModule({
  imports: [...components],
  exports: [...components],
})
export class AppfxWorkflowCoreModule {}
