/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ClrMainContainerModule } from '@clr/angular/layout/main-container';
import { ClrNavigationModule } from '@clr/angular/layout/nav';

import { getFeatureFlags } from './feature-flags';
import { highlightStaticCode } from './shared/code-snippet/highlight-static-code';
import { DensityToggleComponent } from './shared/density-toggle/density-toggle.component';
import { SkipLinkComponent } from './shared/skip-link/skip-link.component';
import { ThemeToggleComponent } from './shared/theme-toggle/theme-toggle.component';
import { VersionSelectComponent } from './shared/version-select/version-select.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styles: [
    `
      .header {
        /* CDE-1484: Remove after CDE-1482 and CDE-1483 are completed. */
        background-color: #0b1622;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    RouterModule,
    ClrMainContainerModule,
    ClrNavigationModule,
    SkipLinkComponent,
    ThemeToggleComponent,
    DensityToggleComponent,
    VersionSelectComponent,
  ],
})
export class AppComponent {
  protected readonly themeBuilderOnly = getFeatureFlags().themeBuilderOnly;

  constructor() {
    highlightStaticCode();
  }
}
