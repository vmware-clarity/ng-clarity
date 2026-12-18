"use strict";
/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProgram = createProgram;
const ts = __importStar(require("typescript"));
const DEFAULT_OPTIONS = {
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
function createProgram(tree, rootNames) {
    const libDirectory = normalize(ts.getDefaultLibFilePath({})).replace(/\/[^/]*$/, '/');
    const isLibPath = (path) => normalize(path).startsWith(libDirectory);
    const inTree = (path) => path.startsWith('/') && !isLibPath(path);
    const readFile = (path) => {
        const text = isLibPath(path)
            ? ts.sys.readFile(path)
            : inTree(path)
                ? tree.read(path)?.toString('utf-8')
                : undefined;
        return text?.replace(/^\uFEFF/, '');
    };
    const options = {
        ...readCompilerOptions(tree, readFile),
        noEmit: true,
        skipLibCheck: true,
        types: [],
    };
    const host = {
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
function readCompilerOptions(tree, readFile) {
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
    const { options } = ts.parseJsonConfigFileContent(config, {
        useCaseSensitiveFileNames: true,
        readDirectory: () => [],
        fileExists: path => readFile(path) !== undefined,
        readFile,
    }, '/', undefined, configPath);
    if (options.moduleResolution === undefined) {
        options.moduleResolution = ts.ModuleResolutionKind.Bundler;
        options.module ?? (options.module = ts.ModuleKind.ESNext);
    }
    return options;
}
function normalize(path) {
    return path.replace(/\\/g, '/').toLowerCase();
}
//# sourceMappingURL=program.js.map