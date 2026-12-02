/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { checkboxListIcon, ClarityIcons, cogIcon, helpInfoIcon, homeIcon, libraryIcon } from '@clr/angular/icon';

import { SiteNavComponent } from '../shared/site-nav/site-nav.component';

@Component({
  selector: 'documentation',
  templateUrl: 'documentation.component.html',
  host: {
    '[class.content-container]': 'true',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterModule, SiteNavComponent],
})
export class DocumentationComponent {
  constructor() {
    ClarityIcons.addIcons(homeIcon, helpInfoIcon, checkboxListIcon, libraryIcon, cogIcon);
  }
}
