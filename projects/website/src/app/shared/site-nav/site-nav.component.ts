/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { bookmarkIcon, ClarityIcons, objectsIcon } from '@clr/angular/icon';
import { ClrNavigationModule } from '@clr/angular/layout/nav';
import { ClrVerticalNavModule } from '@clr/angular/layout/vertical-nav';

import { UrlIsExternalPipe } from './url-is-external.pipe';
import NAV from '../../../compiled-content/nav.json';
import COMPONENTS from '../../../settings/componentlist.json';
import { getFeatureFlags } from '../../feature-flags';

@Component({
  selector: 'app-site-nav',
  templateUrl: 'site-nav.component.html',
  host: {
    '[style.display]': "'flex'",
    '[style.width]': "'fit-content'",
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, RouterModule, ClrNavigationModule, ClrVerticalNavModule, UrlIsExternalPipe],
})
export class SiteNavComponent {
  // The AI section is shown only with the `ai` feature flag (`?ai=true`).
  navGroups = NAV['site-nav'].filter(group => group.label !== 'AI' || getFeatureFlags().ai);
  components = COMPONENTS.list;

  navExpandedState: Record<string, boolean> = {};

  constructor() {
    ClarityIcons.addIcons(bookmarkIcon, objectsIcon);
    const cache = localStorage.getItem('navExpandedCache');
    if (cache) {
      try {
        const state = JSON.parse(cache);
        this.navExpandedState = state;
      } catch {
        // Do nothing, defaults are set to open
      }
    }
  }

  cacheNavState(expanded: boolean, group: string) {
    this.navExpandedState[group] = expanded;
    localStorage.setItem('navExpandedCache', JSON.stringify(this.navExpandedState));
  }
}
