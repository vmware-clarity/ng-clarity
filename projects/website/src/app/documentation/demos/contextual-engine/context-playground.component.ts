/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';
import { ClrInputModule } from '@clr/angular/forms/input';
import { ClrNumberInputModule } from '@clr/angular/forms/number-input';
import {
  ClrContextIgnore,
  ClrContextService,
  ClrContextSnapshotOptions,
  ClrPageContext,
} from '@clr/angular/experimental/ai';

import { SnapshotViewComponent } from './snapshot-view.component';

/** Live playground for the snapshot options; marked `clrContextIgnore` so it never describes itself. */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'clr-context-playground',
  standalone: true,
  imports: [FormsModule, ClrCommonFormsModule, ClrInputModule, ClrNumberInputModule, SnapshotViewComponent],
  hostDirectives: [ClrContextIgnore],
  host: { class: 'clr-context-playground' },
  templateUrl: './context-playground.component.html',
  styleUrls: ['./context-playground.component.scss'],
})
export class ContextPlaygroundComponent implements OnInit {
  /** Empty describes every level. */
  depth: number | null = null;
  root = '';
  excludeTypes = '';
  excludeSelectors = '';

  snapshot: ClrPageContext | undefined;
  bytes = 0;
  nodes = 0;
  truncated = false;
  optionsJson = '{}';

  constructor(private readonly contextEngine: ClrContextService) {}

  ngOnInit(): void {
    this.run();
  }

  currentOptions(): ClrContextSnapshotOptions {
    const options: ClrContextSnapshotOptions = {};
    if (this.depth) {
      options.depth = this.depth;
    }
    if (this.root.trim()) {
      options.root = this.root.trim();
    }
    const types = list(this.excludeTypes);
    if (types.length) {
      options.excludeTypes = types;
    }
    const selectors = list(this.excludeSelectors);
    if (selectors.length) {
      options.excludeSelectors = selectors;
    }
    return options;
  }

  run(): void {
    const options = this.currentOptions();
    const snapshot = this.contextEngine.snapshot(options);
    this.optionsJson = JSON.stringify(options, null, 2);
    this.snapshot = snapshot;
    this.bytes = JSON.stringify(snapshot).length;
    this.nodes = snapshot.components.reduce((total, node) => total + countNodes(node), 0);
    this.truncated = snapshot.truncated === true;
  }
}

function list(value: string): string[] {
  return value
    .split(',')
    .map(entry => entry.trim())
    .filter(Boolean);
}

function countNodes(node: { children?: unknown[] }): number {
  return (
    1 + ((node.children ?? []) as { children?: unknown[] }[]).reduce((total, child) => total + countNodes(child), 0)
  );
}
