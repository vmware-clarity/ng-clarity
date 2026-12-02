/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClarityModule } from '@clr/angular';
import {
  ClrContextChange,
  ClrContextIgnore,
  ClrContextService,
  ClrContextSnapshotOptions,
  clrDiffContext,
  ClrPageContext,
} from '@clr/angular/ai';

/** Live playground for the snapshot options; marked `clrContextIgnore` so it never describes itself. */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'clr-context-playground',
  standalone: true,
  imports: [FormsModule, ClarityModule],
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

  snapshotJson = '';
  bytes = 0;
  nodes = 0;
  truncated = false;
  modal = false;
  change: ClrContextChange | null = null;
  optionsJson = '{}';

  private previous: ClrPageContext | null = null;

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

  async run(): Promise<void> {
    const options = this.currentOptions();
    const snapshot = await this.contextEngine.snapshot(options);
    this.optionsJson = JSON.stringify(options, null, 2);
    this.snapshotJson = JSON.stringify(snapshot, null, 2);
    this.bytes = JSON.stringify(snapshot).length;
    this.nodes = snapshot.components.reduce((total, node) => total + countNodes(node), 0);
    this.truncated = snapshot.truncated === true;
    this.modal = !!snapshot.modal;
    this.change = this.previous ? clrDiffContext(this.previous, snapshot) : null;
    this.previous = snapshot;
  }

  labelsOf(nodes: { type: string; label?: string }[]): string {
    return nodes
      .slice(0, 5)
      .map(node => `${node.type}${node.label ? ` "${node.label}"` : ''}`)
      .join(', ');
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
