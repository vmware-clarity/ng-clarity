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
    summary: 'The entry point: provide the configuration once, then take a snapshot whenever an agent needs one.',
    names: [
      'provideClrContext',
      'ClrContextConfig',
      'ClrContextService',
      'ClrApplicationContext',
      'ClrContextSnapshotOptions',
      'ClrContextDomExtractor',
    ],
  },
  {
    id: 'snapshot',
    title: 'The snapshot',
    summary: 'What an agent receives: plain JSON, described by a versioned JSON Schema.',
    names: ['ClrPageContext', 'ClrComponentContext', 'ClrRouteContext', 'CLR_PAGE_CONTEXT_SCHEMA'],
  },
  {
    id: 'annotate',
    title: 'Annotate',
    summary:
      'Add meaning the DOM cannot show, from a template or from code, hide UI from agents, or withhold what users type.',
    names: [
      'ClrContext',
      'ClrContextAnnotation',
      'ClrPublishedContext',
      'ClrContextIgnore',
      'ClrContextRedact',
      'ClrContextModule',
      'CLR_CONTEXT_IGNORE_ATTRIBUTE',
      'CLR_CONTEXT_REDACT_ATTRIBUTE',
    ],
  },
  {
    id: 'authoring',
    title: 'Component authoring',
    summary: 'Helpers in @clr/angular/utils that Clarity components use to describe themselves.',
    names: [],
  },
];
