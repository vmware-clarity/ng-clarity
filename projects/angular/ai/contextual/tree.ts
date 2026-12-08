/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ClrComponentContext } from './interfaces/context.interface';

/**
 * `nodes` with `reshape` applied to every node, top down, on an explicit stack, so a tree of any depth fits.
 * `reshape` returns the node to keep, whose children are then reshaped in turn, or `null` to drop it with them.
 */
export function mapTree(
  nodes: readonly ClrComponentContext[],
  reshape: (node: ClrComponentContext) => ClrComponentContext | null
): ClrComponentContext[] {
  const result: ClrComponentContext[] = [];
  const pending: [readonly ClrComponentContext[], ClrComponentContext[]][] = [[nodes, result]];
  for (let next = pending.pop(); next; next = pending.pop()) {
    const [from, into] = next;
    for (const node of from) {
      const kept = reshape(node);
      if (kept?.children?.length) {
        const children: ClrComponentContext[] = [];
        pending.push([kept.children, children]);
        into.push({ ...kept, children });
      } else if (kept) {
        into.push(kept);
      }
    }
  }
  return result;
}

/** `nodes` without those of an `excluded` type, which go with their children. For trees that are not walked: annotated children. */
export function withoutTypes(nodes: ClrComponentContext[], excluded: ReadonlySet<string>): ClrComponentContext[] {
  return mapTree(nodes, node => (excluded.has(node.type) ? null : node));
}
