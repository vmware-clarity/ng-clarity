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
import { ClrDatagridModule } from '@clr/angular/data/datagrid';
import { ClrSelectModule } from '@clr/angular/forms/select';
import { ClrMainContainerModule } from '@clr/angular/layout/main-container';
import { ClrNavigationModule } from '@clr/angular/layout/nav';
import { ClrVerticalNavModule } from '@clr/angular/layout/vertical-nav';
import { ClrDropdownModule } from '@clr/angular/popover/dropdown';

import { AppComponent } from './app.component';
import { ROUTING } from './app.routing';
import { cdsThemePathLocationStrategyProvider } from './cds-theme-path-location-strategy';
import { CdsThemeSelectComponent } from './cds-theme-select.component';
import { AppContentContainerComponent } from './content-container.component';
import { LandingComponent } from './landing.component';

@NgModule({
  declarations: [AppComponent, LandingComponent, AppContentContainerComponent, CdsThemeSelectComponent],
  imports: [
    BrowserModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ClrDatagridModule,
    ClrDropdownModule,
    ClrMainContainerModule,
    ClrNavigationModule,
    ClrSelectModule,
    ClrVerticalNavModule,
    ROUTING,
  ],
  providers: [cdsThemePathLocationStrategyProvider],
  bootstrap: [AppComponent],
})
export class AppModule {}
