import { Tree } from '@angular-devkit/schematics';
import * as ts from 'typescript';
/**
 * Creates a TypeScript program over files of the schematic tree, with the compiler options of the workspace
 * `tsconfig.json`. Files, including `node_modules`, are read from the tree; only the TypeScript default library is
 * read from disk.
 */
export declare function createProgram(tree: Tree, rootNames: readonly string[]): ts.Program;
