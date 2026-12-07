/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ClrComponentContext, ClrPageContext } from './interfaces/context.interface';
import { serialize } from './json-safe';

/** A node whose own state changed between two snapshots, without its children. */
export interface ClrComponentContextChange {
  /** The node as it was in the previous snapshot. */
  before: ClrComponentContext;
  /** The node as it is now. */
  after: ClrComponentContext;
}

/** What changed between two snapshots, so a conversation can send the difference instead of the page. */
export interface ClrContextChange {
  /** The previous snapshot, or `null` for the first, where everything is `added`. */
  previous: ClrPageContext | null;
  /** The snapshot the change leads to. */
  current: ClrPageContext;
  /** Nodes that were not there before, with their subtrees. */
  added: ClrComponentContext[];
  /** Nodes that are gone, without their subtrees. */
  removed: ClrComponentContext[];
  /** Nodes present in both whose own state differs. Their children are compared separately. */
  changed: ClrComponentContextChange[];
  /** Whether the route or URL differs. */
  routeChanged: boolean;
  /** Whether the application, the view metadata or whether the view is enabled differs. */
  viewChanged: boolean;
  /** Whether what the registered providers report, `provided`, differs. */
  providedChanged: boolean;
  /** Whether the document title differs. */
  titleChanged: boolean;
}

/** Compares two snapshots, matching nodes level by level by role, element and label, since nodes have no ids. */
export function clrDiffContext(previous: ClrPageContext | null, current: ClrPageContext): ClrContextChange {
  const change: ClrContextChange = {
    previous,
    current,
    added: [],
    removed: [],
    changed: [],
    routeChanged: !previous || serialize(previous.route) !== serialize(current.route) || previous.url !== current.url,
    viewChanged:
      !previous ||
      serialize(previous.application) !== serialize(current.application) ||
      previous.enabled !== current.enabled ||
      serialize(previous.metadata) !== serialize(current.metadata),
    providedChanged: !previous || serialize(previous.provided) !== serialize(current.provided),
    titleChanged: !previous || previous.title !== current.title,
  };
  diffTree(previous?.components ?? [], current.components, change);
  return change;
}

/** Whether a change carries anything at all. */
export function clrIsEmptyContextChange(change: ClrContextChange): boolean {
  return (
    !change.added.length &&
    !change.removed.length &&
    !change.changed.length &&
    !change.routeChanged &&
    !change.viewChanged &&
    !change.providedChanged &&
    !change.titleChanged
  );
}

/** Compares level by level, depth first, on an explicit stack, so a tree of any depth fits. */
function diffTree(before: ClrComponentContext[], after: ClrComponentContext[], change: ClrContextChange): void {
  const levels = [level(before, after)];
  while (levels.length) {
    const { previousByKey, currentByKey, unvisited } = levels[levels.length - 1];
    const next = unvisited.next();
    if (next.done) {
      levels.pop();
      for (const [key, node] of previousByKey) {
        if (!currentByKey.has(key)) {
          change.removed.push(withoutChildren(node));
        }
      }
      continue;
    }
    const [key, node] = next.value;
    const counterpart = previousByKey.get(key);
    if (!counterpart) {
      change.added.push(node);
      continue;
    }
    if (serialize(counterpart.state) !== serialize(node.state)) {
      change.changed.push({ before: withoutChildren(counterpart), after: withoutChildren(node) });
    }
    levels.push(level(counterpart.children ?? [], node.children ?? []));
  }
}

function level(before: ClrComponentContext[], after: ClrComponentContext[]) {
  const currentByKey = keyed(after);
  return { previousByKey: keyed(before), currentByKey, unvisited: currentByKey.entries() };
}

function keyed(nodes: ClrComponentContext[]): Map<string, ClrComponentContext> {
  const seen = new Map<string, number>();
  const result = new Map<string, ClrComponentContext>();
  for (const node of nodes) {
    const identity = `${node.type}|${node.element ?? ''}|${node.label ?? ''}`;
    const occurrence = seen.get(identity) ?? 0;
    seen.set(identity, occurrence + 1);
    result.set(`${identity}#${occurrence}`, node);
  }
  return result;
}

function withoutChildren(node: ClrComponentContext): ClrComponentContext {
  const shallow = { ...node };
  delete shallow.children;
  return shallow;
}
