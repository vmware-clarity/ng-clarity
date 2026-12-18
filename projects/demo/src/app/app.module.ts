/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { ClarityModule } from '@clr/angular';
import { ClrContextIgnore } from '@clr/angular/experimental/ai';

import { AppComponent } from './app.component';
import { ROUTING } from './app.routing';
import { cdsThemePathLocationStrategyProvider } from './cds-theme-path-location-strategy';
import { CdsThemeSelectComponent } from './cds-theme-select.component';
import { AppContentContainerComponent } from './content-container.component';
import { ContextInspectorComponent } from './context-inspector/context-inspector.component';
import { LandingComponent } from './landing.component';
import { SnapshotViewComponent } from './snapshot-view/snapshot-view.component';

@NgModule({
  declarations: [
    AppComponent,
    LandingComponent,
    AppContentContainerComponent,
    CdsThemeSelectComponent,
    ContextInspectorComponent,
  ],
  imports: [
    BrowserModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ClarityModule,
    ClrContextIgnore,
    SnapshotViewComponent,
    ROUTING,
  ],
  providers: [cdsThemePathLocationStrategyProvider],
  bootstrap: [AppComponent],
})
export class AppModule {}
