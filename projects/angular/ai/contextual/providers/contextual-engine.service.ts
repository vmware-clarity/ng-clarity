/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, inject, Injectable, PLATFORM_ID } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

import { CLR_CONTEXT_CONFIG, ClrContextConfig } from './provide-context';
import { ClrAnnotationReader } from '../dom/element-context';
import { collectContextTreeWithin } from '../dom/walk';
import {
  ClrContextSnapshotOptions,
  ClrPageContext,
  ClrPublishedContext,
  ClrRouteContext,
} from '../interfaces/context.interface';
import { CLR_PAGE_CONTEXT_SCHEMA_VERSION } from '../schema';
import {
  ResolvedSnapshotOptions,
  resolveSnapshotOptions,
  warnIfExclusionsAreNotLists,
  withCallOptions,
} from '../snapshot-options';

/** Reads the current page for an AI agent: the title, the URL, the route and the rendered components. */
@Injectable({ providedIn: 'root' })
export class ClrContextService {
  private readonly config: ClrContextConfig = inject(CLR_CONTEXT_CONFIG, { optional: true }) ?? {};
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router, { optional: true });
  /** What `[clrContext]` and `publish()` say, by element. Kept off the elements, so other scripts cannot read it. */
  private readonly annotations = new Map<Element, ClrAnnotationReader>();

  constructor() {
    warnIfExclusionsAreNotLists(this.config.scope);
  }

  /**
   * Says what the DOM cannot show about `element`: the code form of `[clrContext]`, sharing its slot, so use one
   * or the other on an element. `read` is called on every snapshot and merged over what the DOM says; what a
   * Clarity component publishes about its own host wins over it. Returns the teardown.
   */
  publish(element: Element, read: () => Partial<ClrPublishedContext> | null | undefined): () => void {
    const reader: ClrAnnotationReader = () => read() ?? null;
    this.annotations.set(element, reader);
    return () => {
      if (this.annotations.get(element) === reader) {
        this.annotations.delete(element);
      }
    };
  }

  /** A fresh snapshot of the page, with `scope` applied over the configured one. */
  snapshot(scope?: ClrContextSnapshotOptions): Promise<ClrPageContext> {
    // What leaves the page always matches the schema a backend validates with.
    return Promise.resolve(this.read(scope));
  }

  /** The route, with nothing about the page yet. */
  private viewSnapshot(): ClrPageContext {
    const route = this.routeContext();
    const snapshot: ClrPageContext = {
      schemaVersion: CLR_PAGE_CONTEXT_SCHEMA_VERSION,
      title: '',
      components: [],
      collectedAt: new Date().toISOString(),
    };
    if (route) {
      snapshot.route = route;
    }
    return snapshot;
  }

  private read(options: ClrContextSnapshotOptions | undefined): ClrPageContext {
    const resolved = resolveSnapshotOptions(withCallOptions(this.config.scope, options));
    const snapshot = this.viewSnapshot();
    return this.describePage(snapshot, resolved);
  }

  private describePage(snapshot: ClrPageContext, resolved: ResolvedSnapshotOptions): ClrPageContext {
    snapshot.title = this.document.title;
    snapshot.url = this.currentUrl();
    if (isPlatformBrowser(this.platformId)) {
      const tree = collectContextTreeWithin(this.document, resolved, this.annotations);
      snapshot.components = tree.components;
      if (tree.truncated) {
        snapshot.truncated = true;
      }
    }
    return snapshot;
  }

  private currentUrl(): string | undefined {
    if (isPlatformBrowser(this.platformId) && this.document.location) {
      return this.document.location.href;
    }
    return this.router?.url;
  }

  private routeContext(): ClrRouteContext | undefined {
    // The router is root-provided even without routing; an empty config would only add a misleading `/`.
    if (!this.router || this.router.config.length === 0) {
      return undefined;
    }
    const pathSegments: string[] = [];
    const params: Record<string, string> = {};
    let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    while (route) {
      if (route.routeConfig?.path) {
        pathSegments.push(route.routeConfig.path);
      } else if (route.routeConfig?.matcher) {
        // A custom matcher has no pattern; report its segments as `*`, never their values.
        pathSegments.push(...route.url.map(() => '*'));
      }
      Object.assign(params, route.params);
      route = route.firstChild;
    }
    const context: ClrRouteContext = { url: this.router.url, path: pathSegments.join('/') };
    if (Object.keys(params).length) {
      context.params = params;
    }
    return context;
  }
}
