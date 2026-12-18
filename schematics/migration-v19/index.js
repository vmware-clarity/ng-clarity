"use strict";
/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CLARITY_MODULE_TODO = void 0;
exports.transformV19 = transformV19;
exports.migrate = migrate;
const icon_migration_1 = require("./icon-migration");
const file_visitor_1 = require("../ng-update/utils/file-visitor");
const regexp_utils_1 = require("../ng-update/utils/regexp-utils");
exports.CLARITY_MODULE_TODO = "// TODO(@clr/angular v19): ClarityModule is deprecated. Import the modules you use from their entry points instead, e.g. ClrDatagridModule from '@clr/angular/data/datagrid'.";
const SYMBOL_RENAMES = [
    { old: 'ClrPopoverModuleNext', new: 'ClrPopoverCommonModule' },
].map(r => ({ ...r, regex: (0, regexp_utils_1.wordBoundaryRegex)(r.old) }));
// ClarityModule is only exported from the '@clr/angular' root, so a file that uses it imports it from there:
// named (`import { ClarityModule } ...`), through a namespace (`import * as clr ...`) or as a re-export.
const CLARITY_MODULE_USAGE_REGEX = /\bClarityModule\b/;
// The first import or re-export from exactly '@clr/angular', on one or more lines. Quotes are excluded before
// `from` so that the match cannot start at an earlier import that has no semicolon.
const ROOT_IMPORT_REGEX = /^([ \t]*)(?:import|export)\b[^;'"]*?\bfrom\s*(['"])@clr\/angular\2/m;
const CANDIDATES = ['ClarityModule', ...SYMBOL_RENAMES.map(r => r.old)];
/** Applies the v19 changes to the text of one TypeScript file. */
function transformV19(text) {
    if (!CANDIDATES.some(c => text.includes(c))) {
        return text;
    }
    for (const rename of SYMBOL_RENAMES) {
        rename.regex.lastIndex = 0;
        text = text.replace(rename.regex, rename.new);
    }
    if (!text.includes(exports.CLARITY_MODULE_TODO) && CLARITY_MODULE_USAGE_REGEX.test(text)) {
        text = text.replace(ROOT_IMPORT_REGEX, (match, indent) => `${indent}${exports.CLARITY_MODULE_TODO}\n${match}`);
    }
    return text;
}
/**
 * Migrates @clr/angular v18 to v19:
 * - renames `ClrPopoverModuleNext` to `ClrPopoverCommonModule`,
 * - adds a TODO above imports of the deprecated `ClarityModule`,
 * - renames `cds-icon` to `clr-icon` and replaces the removed icon symbols with `ClrIcon`.
 */
function migrate() {
    return (tree, context) => {
        context.logger.info('Running @clr/angular v19 migration...');
        let updateCount = 0;
        (0, file_visitor_1.visitFiles)(tree, '**/*.ts', filePath => {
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
        });
        context.logger.info(`  ${updateCount} file(s) updated.`);
        return (0, icon_migration_1.migrateIcons)()(tree, context);
    };
}
//# sourceMappingURL=index.js.map