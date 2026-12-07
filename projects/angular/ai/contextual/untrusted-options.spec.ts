/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { withoutFormValues, withoutUrlDetails } from './untrusted-options';

const ENVELOPE = { schemaVersion: '2', application: { id: 'inventory' }, enabled: true };

describe('withoutUrlDetails', () => {
  it('drops the page title and a frame’s document title with the address', () => {
    const shared = withoutUrlDetails({
      ...ENVELOPE,
      title: 'Statement for ACC-1',
      url: 'https://app.example/statements/1',
      provided: [],
      components: [
        { type: 'frame', element: 'iframe', state: { title: 'Statement for ACC-2', url: 'https://plugin.example/x' } },
      ],
      collectedAt: '',
    });

    expect(shared.title).toBe('');
    expect(JSON.stringify(shared)).not.toContain('ACC-');
    expect(shared.components[0].state).toEqual({ url: 'https://plugin.example/' });
  });

  it('drops the document title of a frame that is an editing host and reads as a textbox', () => {
    const shared = withoutUrlDetails({
      ...ENVELOPE,
      title: '',
      url: 'https://app.example/',
      provided: [],
      components: [
        {
          type: 'textbox',
          element: 'iframe',
          state: { title: 'Draft to ACC-4711', url: 'https://app.example/editor' },
        },
      ],
      collectedAt: '',
    });

    expect(JSON.stringify(shared)).not.toContain('ACC-');
    expect(shared.components[0].state).toEqual({ url: 'https://app.example/' });
  });

  it('reduces the addresses in provided context as well', () => {
    const shared = withoutUrlDetails({
      ...ENVELOPE,
      title: '',
      url: 'https://app.example/',
      provided: [{ type: 'link', state: { href: 'https://app.example/accounts/ACC-1?token=x' } }],
      components: [],
      collectedAt: '',
    });

    expect(JSON.stringify(shared.provided)).not.toContain('ACC-');
  });
});

describe('withoutFormValues', () => {
  it('withholds what the user entered in provided context as well', () => {
    const shared = withoutFormValues({
      ...ENVELOPE,
      title: '',
      provided: [{ type: 'region', children: [{ type: 'textbox', label: 'Name', state: { value: 's3cr3t' } }] }],
      components: [],
      collectedAt: '',
    });

    expect(JSON.stringify(shared.provided)).not.toContain('s3cr3t');
  });

  it('says a node lost what it published, rather than leaving it looking empty', () => {
    const shared = withoutFormValues({
      ...ENVELOPE,
      title: '',
      provided: [],
      components: [{ type: 'grid', element: 'app-picker', state: { rows: ['Alice'] } }],
      collectedAt: '',
    });

    expect(shared.components[0].state).toEqual({ withheld: true });
  });

  it('withholds the rows a selectable grid lists along with its selection', () => {
    const shared = withoutFormValues({
      ...ENVELOPE,
      title: '',
      provided: [],
      components: [
        {
          type: 'grid',
          element: 'clr-datagrid',
          state: { rowCount: 2, rows: ['Alice | CONFIDENTIAL-1', 'Bob'], selection: ['Bob'], selectionMode: 'multi' },
        },
      ],
      collectedAt: '',
    });

    expect(shared.components[0].state).toEqual({ rowCount: 2, selectionMode: 'multi', withheld: true });
  });

  it('withholds how many rows are selected, and keeps what a progress bar or meter shows', () => {
    const shared = withoutFormValues({
      ...ENVELOPE,
      title: '',
      provided: [],
      components: [
        { type: 'grid', state: { rowCount: 2, selectedRows: 1 } },
        { type: 'progressbar', label: 'Upload', state: { value: 40, max: 100 } },
        { type: 'meter', label: 'Disk', state: { value: 0.7 } },
        { type: 'slider', label: 'Volume', state: { value: 4, max: 10 } },
      ],
      collectedAt: '',
    });

    expect(shared.components.map(node => node.state)).toEqual([
      { rowCount: 2, withheld: true },
      { value: 40, max: 100 },
      { value: 0.7 },
      { max: 10, withheld: true },
    ]);
  });

  it('withholds which columns of a grid the user filtered or hid', () => {
    const shared = withoutFormValues({
      ...ENVELOPE,
      title: '',
      provided: [],
      components: [
        {
          type: 'grid',
          element: 'clr-datagrid',
          state: { totalRows: 40, filteredColumns: ['Name'], hiddenColumns: ['Status'] },
        },
      ],
      collectedAt: '',
    });

    expect(shared.components[0].state).toEqual({ totalRows: 40, withheld: true });
  });

  it('withholds how many files a file input holds', () => {
    const shared = withoutFormValues({
      ...ENVELOPE,
      title: '',
      provided: [],
      components: [
        {
          type: 'group',
          element: 'clr-file-input-container',
          label: 'Statement',
          state: { fileCount: 2, redacted: true },
        },
      ],
      collectedAt: '',
    });

    expect(shared.components[0].state).toEqual({ redacted: true, withheld: true });
  });

  it('leaves an empty field unmarked, so an agent can tell a filled field from an empty one', () => {
    const shared = withoutFormValues({
      ...ENVELOPE,
      title: '',
      provided: [],
      components: [
        { type: 'textbox', label: 'Empty', state: { value: '', required: true } },
        { type: 'spinbutton', label: 'Count', state: { value: null } },
        { type: 'grid', state: { rowCount: 2, selection: [] } },
        { type: 'spinbutton', label: 'Zero', state: { value: 0 } },
        { type: 'checkbox', label: 'Unticked', state: { checked: false } },
      ],
      collectedAt: '',
    });

    expect(shared.components.map(node => node.state)).toEqual([
      { required: true },
      undefined,
      { rowCount: 2 },
      { withheld: true },
      { withheld: true },
    ]);
  });

  it('marks where a value was withheld, so a withheld field does not read as an empty one', () => {
    const shared = withoutFormValues({
      ...ENVELOPE,
      title: '',
      provided: [],
      components: [
        {
          type: 'form',
          children: [
            { type: 'textbox', label: 'Typed', state: { value: 'secret-typed', required: true } },
            { type: 'textbox', label: 'Never asked', state: { required: true } },
          ],
        },
      ],
      collectedAt: '',
    });

    expect(shared.components[0].state).toBeUndefined();
    expect(shared.components[0].children?.map(node => node.state)).toEqual([
      { required: true, withheld: true },
      { required: true },
    ]);
  });
});
