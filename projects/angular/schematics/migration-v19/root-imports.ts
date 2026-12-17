/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ROOT_IMPORT_MAP } from './root-import-map.generated';

export const NAMESPACE_IMPORT_TODO =
  '// TODO(@clr/angular v19): importing from the @clr/angular root is deprecated. Import each symbol from its entry point.';

const ROOT = '@clr/angular';

// `import { ... } from '@clr/angular'`, `import type { ... }` and `export { ... } from '@clr/angular'`, on one or
// more lines. The list can't contain `}`, so it ends at the first closing brace.
const NAMED_ROOT_IMPORT_REGEX =
  /^([ \t]*)(import|export)(\s+type)?\s*\{([^}]*)\}\s*from\s*(['"])@clr\/angular\5[ \t]*;?/gm;
// The same for the entry points, e.g. '@clr/angular/modal'.
const NAMED_ENTRY_POINT_IMPORT_REGEX =
  /^([ \t]*)(import|export)(\s+type)?(\s*\{)([^}]*)(\}\s*from\s*(['"])(@clr\/angular\/[^'"]+)\7)/gm;
const NAMESPACE_ROOT_IMPORT_REGEX = /^([ \t]*)import\s+\*\s+as\s+\w+\s+from\s*(['"])@clr\/angular\2/m;
const ROOT_SPECIFIER_REGEX = /(['"])@clr\/angular\1/;

// Replaces a root import whose names all moved into other imports, so that its line can be removed.
const REMOVED = '\u0000clr-removed-import\u0000';
const REMOVED_LINE_REGEX = new RegExp(`^[ \\t]*${REMOVED}(\\r?\\n)?`, 'gm');

function parseSpecifiers(list: string): string[] {
  return list
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
}

// `type Foo as Bar` -> `Foo`.
function nameOf(specifier: string): string {
  return specifier.replace(/^type\s+/, '').split(/\s+as\s+/)[0];
}

// Imports and re-exports only merge with the same keyword and the same `type` form.
function importKey(keyword: string, typeOnly: string | undefined, target: string): string {
  return `${keyword}${typeOnly ? ' type' : ''} ${target}`;
}

/**
 * Moves named imports and re-exports from the '@clr/angular' root to the entry points that own them.
 * Names the map doesn't know (`ClarityModule`) stay on the root. Names whose entry point the file already imports
 * from are added to that import.
 */
export function migrateRootImports(text: string, map: Readonly<Record<string, string>> = ROOT_IMPORT_MAP): string {
  if (!text.includes(ROOT)) {
    return text;
  }

  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const existing = new Set(
    [...text.matchAll(NAMED_ENTRY_POINT_IMPORT_REGEX)].map(([, , keyword, typeOnly, , , , , target]) =>
      importKey(keyword, typeOnly, target)
    )
  );
  const emitted = new Set<string>();
  // Names to add to the first import of the key, which is an existing import or one emitted below.
  const pending = new Map<string, string[]>();

  text = text.replace(
    NAMED_ROOT_IMPORT_REGEX,
    (match, indent: string, keyword: string, typeOnly: string | undefined, list: string, quote: string) => {
      const specifiers = parseSpecifiers(list);
      if (!specifiers.length) {
        return match;
      }

      const groups = new Map<string, string[]>();
      for (const specifier of specifiers) {
        const name = nameOf(specifier);
        const target = Object.prototype.hasOwnProperty.call(map, name) ? map[name] : ROOT;
        groups.set(target, [...(groups.get(target) ?? []), specifier]);
      }

      if (groups.size === 1 && groups.has(ROOT)) {
        return match;
      }

      const lines: string[] = [];
      for (const [target, names] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
        const key = importKey(keyword, typeOnly, target);
        if (target !== ROOT && (existing.has(key) || emitted.has(key))) {
          pending.set(key, [...(pending.get(key) ?? []), ...names]);
          continue;
        }
        emitted.add(key);
        lines.push(`${indent}${keyword}${typeOnly ?? ''} { ${names.join(', ')} } from ${quote}${target}${quote};`);
      }

      return lines.length ? lines.join(eol) : REMOVED;
    }
  );

  if (pending.size) {
    text = text.replace(
      NAMED_ENTRY_POINT_IMPORT_REGEX,
      (
        match,
        indent: string,
        keyword: string,
        typeOnly: string | undefined,
        open: string,
        list: string,
        rest: string,
        _quote: string,
        target: string
      ) => {
        const key = importKey(keyword, typeOnly, target);
        const present = new Set(parseSpecifiers(list));
        const names = [...new Set(pending.get(key))].filter(name => !present.has(name));
        pending.delete(key);
        if (!names.length) {
          return match;
        }

        // Added at the start of the list, so that a trailing comment or comma in the list stays as it is.
        const multiLine = /\r?\n/.test(list);
        const itemIndent = /\n([ \t]*)\S/.exec(list)?.[1] ?? '';
        const added = multiLine
          ? names.map(name => `${eol}${itemIndent}${name},`).join('')
          : ` ${names.join(', ')}${list.trim() ? ',' : ' '}`;

        return `${indent}${keyword}${typeOnly ?? ''}${open}${added}${list}${rest}`;
      }
    );
  }
  text = text.replace(REMOVED_LINE_REGEX, '');

  if (!text.includes(NAMESPACE_IMPORT_TODO)) {
    text = text.replace(
      NAMESPACE_ROOT_IMPORT_REGEX,
      (match, indent: string) => `${indent}${NAMESPACE_IMPORT_TODO}${eol}${match}`
    );
  }

  return text;
}

/**
 * Whether the text still references the '@clr/angular' root outside imports that hold only `ClarityModule`, which
 * get their own TODO. This covers what `migrateRootImports` can't rewrite: `export * from '@clr/angular'`,
 * `import('@clr/angular')`, namespace imports, lists with a `}` in a comment, and names that stay on the root.
 */
export function hasRootReference(text: string): boolean {
  if (!text.includes(ROOT)) {
    return false;
  }

  const rest = text.replace(NAMED_ROOT_IMPORT_REGEX, (match, _indent, _keyword, _typeOnly, list: string) => {
    const names = parseSpecifiers(list).map(nameOf);
    return names.length && names.every(name => name === 'ClarityModule') ? '' : match;
  });

  return ROOT_SPECIFIER_REGEX.test(rest);
}
