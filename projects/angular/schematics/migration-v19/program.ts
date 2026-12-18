/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Tree } from '@angular-devkit/schematics';
import * as ts from 'typescript';

const DEFAULT_OPTIONS: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  experimentalDecorators: true,
};

/**
 * Creates a TypeScript program over files of the schematic tree, with the compiler options of the workspace
 * `tsconfig.json`. Files, including `node_modules`, are read from the tree; only the TypeScript default library is
 * read from disk.
 */
export function createProgram(tree: Tree, rootNames: readonly string[]): ts.Program {
  const libDirectory = normalize(ts.getDefaultLibFilePath({})).replace(/\/[^/]*$/, '/');
  const isLibPath = (path: string) => normalize(path).startsWith(libDirectory);
  const inTree = (path: string) => path.startsWith('/') && !isLibPath(path);

  const readFile = (path: string): string | undefined => {
    const text = isLibPath(path)
      ? ts.sys.readFile(path)
      : inTree(path)
        ? tree.read(path)?.toString('utf-8')
        : undefined;
    return text?.replace(/^\uFEFF/, '');
  };

  const options: ts.CompilerOptions = {
    ...readCompilerOptions(tree, readFile),
    noEmit: true,
    skipLibCheck: true,
    types: [],
  };

  const host: ts.CompilerHost = {
    getSourceFile: (fileName, languageVersion) => {
      const text = readFile(fileName);
      return text === undefined ? undefined : ts.createSourceFile(fileName, text, languageVersion, true);
    },
    getDefaultLibFileName: compilerOptions => ts.getDefaultLibFilePath(compilerOptions),
    writeFile: () => undefined,
    getCurrentDirectory: () => '/',
    getCanonicalFileName: fileName => fileName,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
    fileExists: path => (isLibPath(path) ? ts.sys.fileExists(path) : inTree(path) && tree.exists(path)),
    readFile,
    directoryExists: path => {
      if (isLibPath(path)) {
        return ts.sys.directoryExists(path);
      }
      const directory = inTree(path) ? tree.getDir(path) : undefined;
      return !!directory && (directory.subfiles.length > 0 || directory.subdirs.length > 0);
    },
    getDirectories: path => (inTree(path) ? tree.getDir(path).subdirs.map(String) : []),
    realpath: path => path,
  };

  return ts.createProgram({ rootNames, options, host });
}

function readCompilerOptions(tree: Tree, readFile: (path: string) => string | undefined): ts.CompilerOptions {
  // Nx workspaces keep the options, including the paths aliases, in tsconfig.base.json.
  const configPath = ['/tsconfig.json', '/tsconfig.base.json'].find(path => tree.exists(path));
  if (!configPath) {
    return { ...DEFAULT_OPTIONS };
  }

  const { config, error } = ts.readConfigFile(configPath, readFile);
  if (error || !config) {
    return { ...DEFAULT_OPTIONS };
  }

  // Only the options are needed: the files to check are passed to the program.
  const { options } = ts.parseJsonConfigFileContent(
    config,
    {
      useCaseSensitiveFileNames: true,
      readDirectory: () => [],
      fileExists: path => readFile(path) !== undefined,
      readFile,
    },
    '/',
    undefined,
    configPath
  );
  if (options.moduleResolution === undefined) {
    options.moduleResolution = ts.ModuleResolutionKind.Bundler;
    options.module ??= ts.ModuleKind.ESNext;
  }
  return options;
}

function normalize(path: string): string {
  return path.replace(/\\/g, '/').toLowerCase();
}
