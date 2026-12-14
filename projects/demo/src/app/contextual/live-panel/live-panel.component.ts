/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { ClrSelectModule } from '@clr/angular/forms/select';
import {
  ClrContextIgnore,
  ClrContextService,
  ClrContextSnapshotOptions,
  ClrPageContext,
} from '@clr/angular/experimental/ai';

import { SnapshotViewComponent } from '../../snapshot-view/snapshot-view.component';

const LEAN: ClrContextSnapshotOptions = {
  excludeTypes: ['banner', 'navigation', 'contentinfo', 'complementary', 'paragraph', 'text'],
};

/** The same page collected three ways, to compare the size. */
const PROFILES = {
  full: {},
  lean: LEAN,
  grid: { ...LEAN, root: 'clr-datagrid' },
  annotated: { annotatedOnly: true },
} satisfies Record<string, ClrContextSnapshotOptions>;

type Profile = keyof typeof PROFILES;

/** A snapshot of the page, read again on Refresh; `clrContextIgnore` keeps it out of the context. */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'clr-context-live-panel',
  standalone: true,
  imports: [FormsModule, ClrCommonFormsModule, ClrSelectModule, ClrContextIgnore, SnapshotViewComponent],
  templateUrl: './live-panel.component.html',
  styleUrls: ['./live-panel.component.scss'],
})
export class ContextLivePanelComponent implements OnInit {
  snapshot: ClrPageContext | undefined;
  snapshotBytes = 0;
  snapshotCount = 0;
  snapshotTruncated = false;
  profile: Profile = 'full';

  constructor(private readonly context: ClrContextService) {}

  ngOnInit(): void {
    this.refreshNow();
  }

  setProfile(profile: Profile): void {
    this.profile = profile;
    this.refreshNow();
  }

  refreshNow(): void {
    this.render(this.context.snapshot(this.options()));
  }

  private render(snapshot: ClrPageContext): void {
    this.snapshotCount++;
    this.snapshotTruncated = snapshot.truncated === true;
    this.snapshotBytes = JSON.stringify(snapshot).length;
    this.snapshot = snapshot;
  }

  private options(): ClrContextSnapshotOptions {
    return PROFILES[this.profile];
  }
}
