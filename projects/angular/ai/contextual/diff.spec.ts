/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { clrDiffContext, clrIsEmptyContextChange } from './diff';
import { ClrComponentContext, ClrPageContext } from './interfaces/context.interface';

describe('clrDiffContext', () => {
  function page(components: ClrComponentContext[], overrides: Partial<ClrPageContext> = {}): ClrPageContext {
    return {
      schemaVersion: '1',
      application: { id: 'inventory' },
      enabled: true,
      title: 'Hosts',
      url: '/hosts',
      provided: [],
      components,
      collectedAt: 'now',
      ...overrides,
    };
  }

  const addButton: ClrComponentContext = { type: 'button', label: 'Add' };
  const form: ClrComponentContext = {
    type: 'form',
    children: [{ type: 'textbox', label: 'Host name', state: { value: '' } }, addButton],
  };

  it('lists everything as added for the first snapshot', () => {
    const change = clrDiffContext(null, page([form]));
    expect(change.added).toEqual([form]);
    expect(change.removed).toEqual([]);
    expect(change.routeChanged).toBe(true);
  });

  it('reports nothing when nothing changed', () => {
    const change = clrDiffContext(page([form]), page([form]));
    expect(clrIsEmptyContextChange(change)).toBe(true);
  });

  it('reports a node whose own state changed, without its children', () => {
    const typed: ClrComponentContext = {
      ...form,
      children: [{ type: 'textbox', label: 'Host name', state: { value: 'esx-04' } }, addButton],
    };
    const change = clrDiffContext(page([form]), page([typed]));
    expect(change.changed).toEqual([
      {
        before: { type: 'textbox', label: 'Host name', state: { value: '' } },
        after: { type: 'textbox', label: 'Host name', state: { value: 'esx-04' } },
      },
    ]);
    expect(change.added).toEqual([]);
    expect(change.removed).toEqual([]);
  });

  it('reports an added subtree once, with its children, and a removed one without them', () => {
    const dialog: ClrComponentContext = { type: 'dialog', label: 'Add host', children: [form] };
    const opened = clrDiffContext(page([]), page([dialog]));
    expect(opened.added).toEqual([dialog]);

    const closed = clrDiffContext(page([dialog]), page([]));
    expect(closed.removed).toEqual([{ type: 'dialog', label: 'Add host' }]);
  });

  it('keeps look-alike siblings apart by order', () => {
    const before = page([
      { type: 'button', label: 'Delete', state: { disabled: true } },
      { type: 'button', label: 'Delete' },
    ]);
    const after = page([
      { type: 'button', label: 'Delete' },
      { type: 'button', label: 'Delete' },
    ]);
    const change = clrDiffContext(before, after);
    expect(change.changed.length).toBe(1);
    expect(change.changed[0].before.state).toEqual({ disabled: true });
  });

  it('reports an inserted sibling as one addition, without shifting the others', () => {
    const before = page([
      { type: 'button', label: 'Edit' },
      { type: 'button', label: 'Delete', state: { disabled: true } },
    ]);
    const after = page([
      { type: 'button', label: 'Copy' },
      { type: 'button', label: 'Edit' },
      { type: 'button', label: 'Delete', state: { disabled: true } },
    ]);

    const change = clrDiffContext(before, after);

    expect(change.added.map(node => node.label)).toEqual(['Copy']);
    expect(change.changed).toEqual([]);
    expect(change.removed).toEqual([]);
  });

  it('pairs look-alikes by order, so one inserted in front reads as the last one added', () => {
    const before = page([{ type: 'button', label: 'Delete', state: { disabled: true } }]);
    const after = page([
      { type: 'button', label: 'Delete' },
      { type: 'button', label: 'Delete', state: { disabled: true } },
    ]);

    const change = clrDiffContext(before, after);

    expect(change.added.map(node => node.state)).toEqual([{ disabled: true }]);
    expect(change.changed.map(entry => entry.before.state)).toEqual([{ disabled: true }]);
  });

  it('notices the route, title and annotations moving', () => {
    const change = clrDiffContext(
      page([], { url: '/hosts', title: 'Hosts', provided: [{ type: 'region', label: 'A' }] }),
      page([], { url: '/vms', title: 'VMs', provided: [{ type: 'region', label: 'B' }] })
    );
    expect(change.routeChanged).toBe(true);
    expect(change.titleChanged).toBe(true);
    expect(change.providedChanged).toBe(true);
    expect(change.viewChanged).toBe(false);
  });

  it('notices the view changing apart from the route and the annotations', () => {
    const before = page([], { metadata: { purpose: 'Hosts' } });
    for (const after of [
      page([], { metadata: { purpose: 'One host' } }),
      page([], { metadata: { purpose: 'Hosts' }, enabled: false }),
      page([], { metadata: { purpose: 'Hosts' }, application: { id: 'billing' } }),
    ]) {
      const change = clrDiffContext(before, after);
      expect(change.viewChanged).toBe(true);
      expect(change.routeChanged).toBe(false);
      expect(change.providedChanged).toBe(false);
    }
  });

  it('compares trees nested deeper than the stack holds', () => {
    const nested = (label: string) => {
      let node: ClrComponentContext = { type: 'button', label };
      for (let level = 0; level < 100000; level++) {
        node = { type: 'group', children: [node] };
      }
      return node;
    };

    const change = clrDiffContext(page([nested('Old')]), page([nested('New')]));

    expect(change.added).toEqual([{ type: 'button', label: 'New' }]);
    expect(change.removed).toEqual([{ type: 'button', label: 'Old' }]);
  });
});
