/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Injectable } from '@angular/core';

import { attempt } from '../attempt';
import { ClrComponentContext, ClrContextProvider, ClrPublishedContext } from '../interfaces/context.interface';
import { jsonSafe, REGION_DEPTH } from '../json-safe';

/**
 * Registry of live context providers for what no element shows, such as the signed-in user's role; they are
 * polled at snapshot time, so nothing goes stale. Context about an element goes on it with `[clrContext]`.
 */
@Injectable({ providedIn: 'root' })
export class ClrContextRegistryService {
  private readonly providers: ClrContextProvider[] = [];

  /** Registers a provider and returns its teardown. */
  register(provider: ClrContextProvider): () => void {
    if (!this.providers.includes(provider)) {
      this.providers.push(provider);
    }
    return () => this.unregister(provider);
  }

  /** Removes a provider, typically from `ngOnDestroy`. */
  unregister(provider: ClrContextProvider): void {
    const index = this.providers.indexOf(provider);
    if (index > -1) {
      this.providers.splice(index, 1);
    }
  }

  /**
   * Polls live providers, skipping ones that return `null` or throw; text longer than `maxTextLength` is cut.
   * @internal The engine calls it while taking a snapshot.
   */
  collect(maxTextLength?: number): ClrComponentContext[] {
    const collected: ClrComponentContext[] = [];
    for (const provider of this.providers) {
      try {
        const context = attempt(() => copied(provider.getClrContext(), maxTextLength), null);
        if (context) {
          collected.push(context);
        }
      } catch {
        // A faulty provider must not break the whole snapshot.
      }
    }
    return collected;
  }
}

function copied(context: ClrPublishedContext | null, maxTextLength: number | undefined): ClrComponentContext | null {
  const limits = maxTextLength === undefined ? undefined : { maxTextLength };
  return componentNode(jsonSafe(context, REGION_DEPTH, true, limits));
}

/** The fields a component context has, recursively; anything else would fall outside the published schema. */
function componentNode(value: unknown): ClrComponentContext | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return null;
  }
  const source = value as Record<string, unknown>;
  if (typeof source['type'] !== 'string') {
    return null;
  }
  const node: ClrComponentContext = { type: source['type'] };
  if (typeof source['element'] === 'string') {
    node.element = source['element'];
  }
  if (typeof source['label'] === 'string') {
    node.label = source['label'];
  }
  const published = source['state'];
  if (published && typeof published === 'object' && !Array.isArray(published)) {
    if (Object.keys(published).length) {
      node.state = published as Record<string, unknown>;
    }
  }
  if (Array.isArray(source['children'])) {
    node.children = source['children']
      .map(child => componentNode(child))
      .filter((child): child is ClrComponentContext => !!child);
  }
  return node;
}
