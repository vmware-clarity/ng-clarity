/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';

import { migrateApi } from './api-migration';
import { migrateIcons } from './icon-migration';
import { migrateResources } from './resource-migration';
import { hasRootReference, migrateRootImports } from './root-imports';
import { visitFiles } from '../ng-update/utils/file-visitor';
import { wordBoundaryRegex } from '../ng-update/utils/regexp-utils';

export const CLARITY_MODULE_TODO =
  "// TODO(@clr/angular v19): ClarityModule is deprecated. Import the modules you use from their entry points instead, e.g. ClrDatagridModule from '@clr/angular/data/datagrid'.";

const SYMBOL_RENAMES: readonly { old: string; new: string; regex: RegExp }[] = [
  { old: 'ClrPopoverModuleNext', new: 'ClrPopoverCommonModule' },
].map(r => ({ ...r, regex: wordBoundaryRegex(r.old) }));

// ClarityModule is only exported from the '@clr/angular' root, so a file that uses it imports it from there:
// named (`import { ClarityModule } ...`), through a namespace (`import * as clr ...`) or as a re-export.
const CLARITY_MODULE_USAGE_REGEX = /\bClarityModule\b/;

// The first import or re-export from exactly '@clr/angular', on one or more lines. Quotes are excluded before
// `from` so that the match cannot start at an earlier import that has no semicolon.
const ROOT_IMPORT_REGEX = /^([ \t]*)(?:import|export)\b[^;'"]*?\bfrom\s*(['"])@clr\/angular\2/m;

const CANDIDATES = ['ClarityModule', ...SYMBOL_RENAMES.map(r => r.old)];

/** Applies the v19 changes to the text of one TypeScript file. */
export function transformV19(text: string): string {
  if (!text.includes('@clr/angular') && !CANDIDATES.some(c => text.includes(c))) {
    return text;
  }

  for (const rename of SYMBOL_RENAMES) {
    rename.regex.lastIndex = 0;
    text = text.replace(rename.regex, rename.new);
  }

  // After the renames, so that renamed symbols are looked up by their new names.
  text = migrateRootImports(text);

  if (!text.includes(CLARITY_MODULE_TODO) && CLARITY_MODULE_USAGE_REGEX.test(text)) {
    text = text.replace(ROOT_IMPORT_REGEX, (match, indent: string) => `${indent}${CLARITY_MODULE_TODO}\n${match}`);
  }

  return text;
}

/**
 * Migrates @clr/angular v18 to v19:
 * - renames `ClrPopoverModuleNext` to `ClrPopoverCommonModule`,
 * - moves imports from the deprecated '@clr/angular' root to the entry points that own the symbols,
 * - adds a TODO above imports of the deprecated `ClarityModule`,
 * - updates the removed and changed TypeScript APIs (see `migrateApi`),
 * - updates templates and styles for the removed inputs, classes and tokens (see `migrateResources`),
 * - renames `cds-icon` to `clr-icon` and replaces the removed icon symbols with `ClrIcon`,
 * - warns about files that still import from the root, e.g. through `export * from '@clr/angular'`.
 */
export function migrate(): Rule {
  return (tree: Tree, context: SchematicContext) => {
    context.logger.info('Running @clr/angular v19 migration...');

    // The rules are synchronous, so the tree is up to date for the next rule when one returns.
    // - migrateIcons first, so that the ClrIcon it puts in place of the removed icon symbols is then moved off the
    //   root.
    // - migrateApi before the root imports, so that the removed helpers it deletes from root imports are not
    //   reported as root imports left to update by hand.
    for (const rule of [migrateIcons(), migrateApi(), migrateRootAndRenames(), migrateResources()]) {
      rule(tree, context);
    }
  };
}

/** Renames `ClrPopoverModuleNext`, moves root imports, adds the `ClarityModule` TODO and warns about root imports left. */
function migrateRootAndRenames(): Rule {
  return (tree: Tree, context: SchematicContext) => {
    context.logger.info('  Migrating root imports, ClrPopoverModuleNext and ClarityModule');

    let updateCount = 0;
    visitFiles(tree, '**/*.ts', filePath => {
      const original = tree.read(filePath)?.toString('utf-8');
      if (!original) {
        return;
      }

      const updated = transformV19(original);
      if (updated !== original) {
        tree.overwrite(filePath, updated);
        updateCount++;
        context.logger.info(`    UPDATE ${filePath}`);
      }

      if (hasRootReference(updated)) {
        context.logger.warn(
          `    ${filePath} still imports from the deprecated '@clr/angular' root. Update it by hand.`
        );
      }
    });

    context.logger.info(`  ${updateCount} file(s) updated.`);
  };
}
