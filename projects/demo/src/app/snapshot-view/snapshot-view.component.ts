/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ClrTreeViewModule } from '@clr/angular/data/tree-view';

/** One property or array item of the snapshot, as a tree node. */
export interface JsonTreeNode {
  /** Where it sits in the snapshot, such as `components.0.children.1`; keeps it open across reads. */
  readonly path: string;
  /** Empty for a context node in a list, which its summary already names. */
  readonly key: string;
  /** The value of a leaf; for an object or array, a one-line summary of it. */
  readonly preview: string;
  readonly kind: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  readonly children: JsonTreeNode[];
  expanded: boolean;
}

/** Levels open on the first read: the snapshot, its components and the two levels under them. */
const OPEN_DEPTH = 3;

/** What a context node's summary already shows, so its tree node leaves them out. */
const SUMMARIZED_KEYS = new Set(['type', 'label', 'element']);

/** A snapshot as a Clarity tree, collapsible per object and array, with the raw JSON a toggle away. */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-snapshot-view',
  standalone: true,
  imports: [ClrTreeViewModule],
  templateUrl: './snapshot-view.component.html',
  styleUrls: ['./snapshot-view.component.scss'],
})
export class SnapshotViewComponent {
  mode: 'tree' | 'json' = 'tree';
  roots: JsonTreeNode[] = [];
  json = '';

  /** Paths the user has open; `null` until the first read, which opens the first levels instead. */
  private open: Set<string> | null = null;

  @Input()
  set snapshot(value: unknown) {
    this.json = value === undefined ? '' : JSON.stringify(value, null, 2);
    if (!value || typeof value !== 'object') {
      this.roots = [];
      return;
    }
    this.roots = childrenOf(value, '', 0, this.open);
    if (!this.open) {
      this.open = new Set(
        allNodes(this.roots)
          .filter(node => node.expanded)
          .map(node => node.path)
      );
    }
  }

  readonly childrenOf = (node: JsonTreeNode) => node.children;

  setExpanded(node: JsonTreeNode, expanded: boolean): void {
    node.expanded = expanded;
    if (expanded) {
      this.open?.add(node.path);
    } else {
      this.open?.delete(node.path);
    }
  }

  expandAll(expanded: boolean): void {
    for (const node of allNodes(this.roots)) {
      if (node.children.length) {
        this.setExpanded(node, expanded);
      }
    }
  }
}

/**
 * A context node (an object with a `type`) shows its type, label and element in its summary, and its
 * `children` directly under it, so the tree reads like the page; everything else is shown as it is.
 */
function childrenOf(value: object, path: string, depth: number, open: Set<string> | null): JsonTreeNode[] {
  const at = (key: string) => (path ? `${path}.${key}` : key);
  if (!isContextNode(value)) {
    const list = Array.isArray(value);
    return Object.entries(value).map(([key, child]) =>
      nodeOf(list && isContextNode(child) ? '' : key, child, at(key), depth, open)
    );
  }
  const fields = Object.entries(value)
    .filter(([key]) => !SUMMARIZED_KEYS.has(key) && key !== 'children')
    .map(([key, child]) => nodeOf(key, child, at(key), depth, open));
  const children = Array.isArray(value.children) ? value.children : [];
  return [...fields, ...children.map((child, index) => nodeOf('', child, at(`children.${index}`), depth, open))];
}

function isContextNode(value: unknown): value is Record<string, unknown> & { type: string } {
  return !!value && typeof value === 'object' && typeof (value as { type?: unknown }).type === 'string';
}

function nodeOf(key: string, value: unknown, path: string, depth: number, open: Set<string> | null): JsonTreeNode {
  if (value === null || typeof value !== 'object') {
    const kind = value === null ? 'null' : (typeof value as 'string' | 'number' | 'boolean');
    return { path, key, preview: JSON.stringify(value) ?? String(value), kind, children: [], expanded: false };
  }
  const children = childrenOf(value, path, depth + 1, open);
  const expanded = open ? open.has(path) : depth < OPEN_DEPTH;
  if (Array.isArray(value)) {
    return { path, key, preview: `[${value.length}]`, kind: 'array', children, expanded };
  }
  return { path, key, preview: summaryOf(value as Record<string, unknown>), kind: 'object', children, expanded };
}

/** A context node reads as its type, label and element, such as `grid "Hosts" <clr-datagrid>`. */
function summaryOf(value: Record<string, unknown>): string {
  if (!isContextNode(value)) {
    return `{${Object.keys(value).length}}`;
  }
  const label = typeof value['label'] === 'string' ? ` "${value['label']}"` : '';
  const element = typeof value['element'] === 'string' ? ` <${value['element']}>` : '';
  return `${value['type']}${label}${element}`;
}

function allNodes(nodes: JsonTreeNode[]): JsonTreeNode[] {
  return nodes.flatMap(node => [node, ...allNodes(node.children)]);
}
