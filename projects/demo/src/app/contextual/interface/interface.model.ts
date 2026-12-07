/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

export type InterfaceKind =
  'service' | 'directive' | 'module' | 'class' | 'interface' | 'type' | 'function' | 'const' | 'other';

export interface InterfaceTag {
  name: string;
  text: string;
}

export interface InterfaceMember {
  name: string;
  signature: string;
  doc: string;
  tags: InterfaceTag[];
}

/** One export, as generate-interface.mjs reads it from the sources. */
export interface InterfaceExport {
  name: string;
  kind: InterfaceKind;
  file: string;
  doc: string;
  tags: InterfaceTag[];
  signature: string;
  selector?: string;
  members?: InterfaceMember[];
  packages: string[];
}

export interface InterfaceArea {
  id: string;
  title: string;
  summary: string;
  names: string[];
}

/** The areas the page groups exports into, in the order a consumer meets them. An export no area names lands in the last. */
export const INTERFACE_AREAS: InterfaceArea[] = [
  {
    id: 'read',
    title: 'Read the page',
    summary: 'The entry point: configure the engine once, then take a snapshot whenever an agent needs one.',
    names: [
      'ClrContextService',
      'ClrContextConfig',
      'ClrApplicationContext',
      'ClrContextSnapshotOptions',
      'ClrContextDomExtractor',
    ],
  },
  {
    id: 'snapshot',
    title: 'The snapshot',
    summary: 'What an agent receives: plain JSON, described by a versioned JSON Schema.',
    names: ['ClrPageContext', 'ClrComponentContext', 'ClrRouteContext', 'ClrAvailableRoute', 'CLR_PAGE_CONTEXT_SCHEMA'],
  },
  {
    id: 'annotate',
    title: 'Annotate from templates',
    summary: 'Directives that add meaning the DOM cannot show, hide UI from agents, or withhold what users type.',
    names: [
      'ClrContext',
      'ClrContextAnnotation',
      'ClrContextIgnore',
      'ClrContextRedact',
      'ClrContextModule',
      'CLR_CONTEXT_IGNORE_ATTRIBUTE',
      'CLR_CONTEXT_REDACT_ATTRIBUTE',
    ],
  },
  {
    id: 'publish',
    title: 'Publish from code',
    summary: 'Context no element shows, such as server state, registered by providers and reported in provided.',
    names: ['ClrContextProvider', 'ClrPublishedContext'],
  },
  {
    id: 'changes',
    title: 'Track changes',
    summary: 'Compare two snapshots, to send an agent only what moved.',
    names: ['clrDiffContext', 'clrIsEmptyContextChange', 'ClrContextChange', 'ClrComponentContextChange'],
  },
  {
    id: 'frames',
    title: 'Embedded frames',
    summary: 'A chat or assistant in an iframe asks the host page for its context over postMessage.',
    names: [
      'clrRequestHostContext',
      'ClrContextFrameHostOptions',
      'ClrContextFrameRequestOptions',
      'ClrContextFrameRequest',
      'ClrContextFrameResponse',
      'CLR_CONTEXT_PROTOCOL',
    ],
  },
  {
    id: 'mutate',
    title: 'Apply what an agent proposes',
    summary: 'Operations an agent returns, addressed by the refs in the snapshot, and the result of each.',
    names: [
      'ClrMutationService',
      'ClrMutationOperation',
      'ClrSetValueOperation',
      'ClrNavigateOperation',
      'ClrMutationResult',
      'ClrElementMutationResult',
      'ClrNavigationMutationResult',
      'ClrMutationRefusal',
      'CLR_MUTATION_OPERATIONS_SCHEMA',
    ],
  },
  {
    id: 'authoring',
    title: 'Component authoring',
    summary: 'Helpers in @clr/angular/utils that Clarity components use to describe and write themselves.',
    names: [],
  },
];
