/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrIcon } from '@clr/angular/icon';
import { ClrDropdownModule } from '@clr/angular/popover/dropdown';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

interface Version {
  version: string;
  url: string;
  latest?: boolean;
}

@Component({
  selector: 'app-version-select',
  template: `
    <clr-dropdown class="version-select">
      <button class="btn btn-sm btn-primary" clrDropdownTrigger>
        Version {{ currentVersion }}
        <clr-icon shape="angle" direction="down"></clr-icon>
      </button>
      <clr-dropdown-menu clrPosition="bottom-left">
        <div class="prevent-indent"><div class="dropdown-header">Switch to:</div></div>
        @for (version of versions | async; track version.url) {
          <a clrDropdownItem [href]="version.url" [class.active]="version.version === currentVersion">
            {{ version.version === 'next' ? '' : 'v' }}{{ version.version }} Documentation
            @if (version.latest) {
              <span class="badge badge-success">
                New
                <span class="clr-sr-only">Latest version</span>
              </span>
            }
          </a>
        }
      </clr-dropdown-menu>
    </clr-dropdown>
  `,
  styles: [
    `
      :host {
        align-self: center;
        margin-left: var(--cds-global-space-7);
        @media screen and (max-width: 576px) {
          display: none;
        }
      }
      .badge {
        margin-right: 0;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, ClrDropdownModule, ClrIcon],
})
export class VersionSelectComponent {
  currentVersion = environment.version;
  versions: Observable<Version[]>;

  constructor(httpClient: HttpClient) {
    this.versions = httpClient.get<Version[]>(environment.versions_url);
  }
}
