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
const NAMESPACE_ROOT_IMPORT_REGEX = /^([ \t]*)import\s+\*\s+as\s+\w+\s+from\s*(['"])@clr\/angular\2/m;

/**
 * Moves named imports and re-exports from the '@clr/angular' root to the entry points that own them.
 * Names the map doesn't know (`ClarityModule`) stay on the root.
 */
export function migrateRootImports(text: string, map: Readonly<Record<string, string>> = ROOT_IMPORT_MAP): string {
  if (!text.includes(ROOT)) {
    return text;
  }

  text = text.replace(
    NAMED_ROOT_IMPORT_REGEX,
    (match, indent: string, keyword: string, typeOnly: string | undefined, list: string, quote: string) => {
      const specifiers = list
        .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      // `type Foo as Bar` -> `Foo`.
      const groups = new Map<string, string[]>();
      for (const specifier of specifiers) {
        const name = specifier.replace(/^type\s+/, '').split(/\s+as\s+/)[0];
        const target = Object.prototype.hasOwnProperty.call(map, name) ? map[name] : ROOT;
        groups.set(target, [...(groups.get(target) ?? []), specifier]);
      }

      if (groups.size === 1 && groups.has(ROOT)) {
        return match;
      }

      return [...groups]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(
          ([target, names]) =>
            `${indent}${keyword}${typeOnly ?? ''} { ${names.join(', ')} } from ${quote}${target}${quote};`
        )
        .join('\n');
    }
  );

  if (!text.includes(NAMESPACE_IMPORT_TODO)) {
    text = text.replace(
      NAMESPACE_ROOT_IMPORT_REGEX,
      (match, indent: string) => `${indent}${NAMESPACE_IMPORT_TODO}\n${match}`
    );
  }

  return text;
}
