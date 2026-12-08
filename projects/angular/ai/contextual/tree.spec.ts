/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ClrComponentContext } from './interfaces/context.interface';
import { mapTree } from './tree';

describe('mapTree', () => {
  const tree: ClrComponentContext[] = [
    {
      type: 'form',
      children: [
        { type: 'textbox', label: 'Name' },
        { type: 'group', children: [{ type: 'button', label: 'Save' }] },
        { type: 'button', label: 'Cancel' },
      ],
    },
    { type: 'link', label: 'Help' },
  ];

  it('reshapes every node and keeps the order', () => {
    const labelled = mapTree(tree, node => ({ ...node, label: node.label?.toUpperCase() ?? node.type }));

    expect(labelled).toEqual([
      {
        type: 'form',
        label: 'form',
        children: [
          { type: 'textbox', label: 'NAME' },
          { type: 'group', label: 'group', children: [{ type: 'button', label: 'SAVE' }] },
          { type: 'button', label: 'CANCEL' },
        ],
      },
      { type: 'link', label: 'HELP' },
    ]);
  });

  it('drops a node with its children, and leaves the tree it was given alone', () => {
    const before = JSON.stringify(tree);

    const kept = mapTree(tree, node => (node.type === 'group' ? null : node));

    expect(kept[0].children?.map(node => node.label)).toEqual(['Name', 'Cancel']);
    expect(JSON.stringify(tree)).toBe(before);
  });

  it('reshapes a tree nested deeper than the stack holds', () => {
    let deep: ClrComponentContext = { type: 'button', label: 'Deep' };
    for (let level = 0; level < 100000; level++) {
      deep = { type: 'group', children: [deep] };
    }

    let node = mapTree([deep], each => ({ ...each, label: each.label ?? 'level' }))[0];
    let levels = 1;
    for (; node.children; node = node.children[0]) {
      levels++;
    }

    expect(levels).toBe(100001);
    expect(node.label).toBe('Deep');
  });
});
