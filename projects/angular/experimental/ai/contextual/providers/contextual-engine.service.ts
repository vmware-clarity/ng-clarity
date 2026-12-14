/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, inject, Injectable, PLATFORM_ID } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

import { CLR_CONTEXT_SCOPE } from './provide-context';
import { ClrAnnotationReader } from '../dom/element-context';
import { withoutQueryAndFragment } from '../dom/text';
import { collectContextTreeWithin } from '../dom/walk';
import {
  ClrComponentContext,
  ClrContextSnapshotOptions,
  ClrPageContext,
  ClrRouteContext,
} from '../interfaces/context.interface';
import { CLR_PAGE_CONTEXT_SCHEMA_VERSION } from '../schema';
import { resolveSnapshotOptions, withCallOptions } from '../snapshot-options';

/**
 * Reads the current page for an AI agent: the title, the URL, the route and the rendered components.
 *
 * @experimental
 * @beta
 */
@Injectable({ providedIn: 'root' })
export class ClrContextService {
  private readonly scope = inject(CLR_CONTEXT_SCOPE);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  /** What `[clrContext]` and `publish()` say, by element. Kept off the elements, so other scripts cannot read it. */
  private readonly annotations = new Map<Element, ClrAnnotationReader>();

  /**
   * Says what the DOM cannot show about `element`: the code form of `[clrContext]`, sharing its slot, so use one
   * or the other on an element. `read` is called on every snapshot and merged over what the DOM says; its values
   * win. Returns the teardown.
   */
  publish(element: Element, read: () => Partial<ClrComponentContext> | null | undefined): () => void {
    const reader: ClrAnnotationReader = () => read() ?? null;
    this.annotations.set(element, reader);
    return () => {
      // Another publisher may have taken the element since; its annotation stays.
      if (this.annotations.get(element) === reader) {
        this.annotations.delete(element);
      }
    };
  }

  /**
   * A fresh snapshot of the page, with `scope` applied over the configured one.
   * Throws the browser's SyntaxError when `root` or an `excludeSelectors` entry is not a valid CSS selector.
   */
  snapshot(scope?: ClrContextSnapshotOptions): ClrPageContext {
    const snapshot: ClrPageContext = {
      schemaVersion: CLR_PAGE_CONTEXT_SCHEMA_VERSION,
      title: this.document.title,
      components: [],
      collectedAt: new Date().toISOString(),
    };
    const route = this.routeContext();
    if (route) {
      snapshot.route = route;
    }
    if (isPlatformBrowser(this.platformId)) {
      snapshot.url = withoutQueryAndFragment(this.document.location.href);
      const resolved = resolveSnapshotOptions(withCallOptions(this.scope, scope));
      const tree = collectContextTreeWithin(this.document, resolved, this.annotations);
      snapshot.components = tree.components;
      if (tree.truncated) {
        snapshot.truncated = true;
      }
    } else {
      snapshot.url = withoutQueryAndFragment(this.router.url);
    }
    return snapshot;
  }

  private routeContext(): ClrRouteContext | undefined {
    // The router is root-provided even without routing; an empty config would only add a misleading `/`.
    if (this.router.config.length === 0) {
      return undefined;
    }
    const pathSegments: string[] = [];
    const params: Record<string, string> = {};
    let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    while (route) {
      if (route.routeConfig?.path) {
        pathSegments.push(route.routeConfig.path);
      } else if (route.routeConfig?.matcher) {
        // A custom matcher has no pattern, so `path` shows its segments as `*`; `params` still carries their values.
        pathSegments.push(...route.url.map(() => '*'));
      }
      Object.assign(params, route.params);
      route = route.firstChild;
    }
    const context: ClrRouteContext = { url: withoutQueryAndFragment(this.router.url), path: pathSegments.join('/') };
    if (Object.keys(params).length) {
      context.params = params;
    }
    return context;
  }
}
