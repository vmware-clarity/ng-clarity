/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

export * from './interfaces/context.interface';
export * from './providers/contextual-engine.service';
export type { ClrContextDomExtractor } from './dom/dom-context-collector';
export * from './diff';
export { CLR_PAGE_CONTEXT_SCHEMA } from './schema';
export {
  CLR_CONTEXT_IGNORE_ATTRIBUTE,
  CLR_CONTEXT_REDACT_ATTRIBUTE,
  ClrContextIgnore,
  ClrContextRedact,
} from '@clr/angular/utils';
// The host class stays internal so the application-wide options always apply.
export { CLR_CONTEXT_PROTOCOL, clrRequestHostContext } from './iframe/context-frame-bridge';
export type {
  ClrContextFrameHostOptions,
  ClrContextFrameRequest,
  ClrContextFrameRequestOptions,
  ClrContextFrameResponse,
} from './iframe/context-frame-bridge';
export * from './context';
export * from './contextual.module';
export * from './mutation/mutation.interface';
export * from './mutation/mutation-engine.service';
export { CLR_MUTATION_OPERATIONS_SCHEMA } from './mutation/schema';
