/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

/**
 * Version of the {@link ClrPageContext} format. A released version's schema never changes: any change to the
 * schema comes as a new version.
 */
export const CLR_PAGE_CONTEXT_SCHEMA_VERSION = '1';

/**
 * JSON Schema (2020-12) of {@link ClrPageContext} at the current `schemaVersion`, for consumers that validate
 * snapshots outside TypeScript. Component `state` is application-specific and left open.
 *
 * @experimental
 * @beta
 */
export const CLR_PAGE_CONTEXT_SCHEMA: Readonly<Record<string, unknown>> = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://clarity.design/schemas/page-context-1.schema.json',
  title: 'ClrPageContext',
  type: 'object',
  required: ['schemaVersion', 'title', 'components', 'collectedAt'],
  properties: {
    schemaVersion: { const: CLR_PAGE_CONTEXT_SCHEMA_VERSION },
    title: { type: 'string' },
    url: { type: 'string' },
    route: {
      type: 'object',
      required: ['url', 'path'],
      properties: {
        url: { type: 'string' },
        path: { type: 'string' },
        params: { $ref: '#/$defs/strings' },
      },
    },
    components: { type: 'array', items: { $ref: '#/$defs/component' } },
    truncated: { type: 'boolean' },
    collectedAt: { type: 'string' },
  },
  $defs: {
    strings: { type: 'object', additionalProperties: { type: 'string' } },
    component: {
      type: 'object',
      required: ['type'],
      properties: {
        type: { type: 'string' },
        element: { type: 'string' },
        label: { type: 'string' },
        state: { type: 'object' },
        children: { type: 'array', items: { $ref: '#/$defs/component' } },
      },
    },
  },
};
