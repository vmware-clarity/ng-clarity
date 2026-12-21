/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ClrSelectedState } from '@clr/angular/data/tree-view';

export interface File {
  name: string;
  disabled?: boolean;
  expanded?: boolean;
  selected?: ClrSelectedState;
  files?: File[];
}

export const filesRoot: File[] = [
  {
    name: 'src',
    expanded: true,
    files: [
      {
        name: 'app',
        disabled: true,
        files: [
          {
            name: 'app.component.html',
          },
          {
            name: 'app.component.ts',
          },
          {
            name: 'app.module.ts',
          },
          {
            name: 'app.routing.ts',
          },
        ],
      },
      {
        name: 'environments',
        disabled: true,
        expanded: true,
        selected: ClrSelectedState.INDETERMINATE,
        files: [
          {
            selected: ClrSelectedState.SELECTED,
            name: 'environments.prod.ts',
          },
          {
            selected: ClrSelectedState.UNSELECTED,
            name: 'environment.ts',
          },
        ],
      },
      {
        name: 'styles',
        files: [
          {
            name: 'main.scss',
          },
        ],
      },
      {
        name: 'index.html',
      },
      {
        name: 'main.ts',
      },
    ],
  },
  {
    disabled: true,
    name: 'package.json',
  },
  {
    name: 'tsconfig.json',
  },
];

/** A file as a row of a tree datagrid: folders have children, files have none. */
export interface FileRow {
  name: string;
  type: 'Folder' | 'File';
  /** How many files a folder holds; none for a file. */
  items?: number;
  children: FileRow[];
}

function toFileRows(files: File[]): FileRow[] {
  return files.map(file => {
    const children = toFileRows(file.files ?? []);
    return file.files
      ? { name: file.name, type: 'Folder', items: children.length, children }
      : { name: file.name, type: 'File', children };
  });
}

export const fileRows: FileRow[] = toFileRows(filesRoot);

export function getFileTreeNodeMarkup(
  files: File[] = filesRoot,
  args: { asLink?: boolean; clrSelected?: boolean; hasIcon?: boolean } = {}
): string {
  return files
    .map(file => {
      const data = args.hasIcon
        ? `<clr-icon [shape]="'${file.files ? 'folder' : 'file'}'"></clr-icon> ${file.name}`
        : file.name;

      return `
        <clr-tree-node
          [clrDisabled]="${file.disabled}"
          [clrExpanded]="${file.expanded}"
          ${args.clrSelected !== undefined && file.selected !== undefined ? `[clrSelected]="${file.selected}"` : ''}
        >
          ${args.asLink ? `<a href="javascript:;" class="clr-treenode-link">${data}</a>` : data}
          ${file.files ? getFileTreeNodeMarkup(file.files, args) : ''}
        </clr-tree-node>`;
    })
    .join('');
}
