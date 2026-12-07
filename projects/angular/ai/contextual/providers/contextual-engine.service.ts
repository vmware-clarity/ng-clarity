/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, inject, Injectable, PLATFORM_ID } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

import { ContextScopeService } from './context-scope.service';
import { CLR_CONTEXT_CONFIG, ClrContextConfig } from './provide-context';
import { annotate } from '../dom/annotations';
import { collectContextTreeWithin } from '../dom/walk';
import {
  ClrContextSnapshotOptions,
  ClrPageContext,
  ClrPublishedContext,
  ClrRouteContext,
} from '../interfaces/context.interface';
import { jsonSafe, ROUTE_DATA_DEPTH } from '../json-safe';
import { availableRoutes } from '../routes';
import { ResolvedSnapshotOptions } from '../snapshot-options';

/** Reads the current page for an AI agent: the route and the rendered components. Configure it with `provideClrContext()`. */
@Injectable({ providedIn: 'root' })
export class ClrContextService {
  private readonly config: ClrContextConfig = inject(CLR_CONTEXT_CONFIG, { optional: true }) ?? {};
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly contextScope = inject(ContextScopeService);
  private readonly router = inject(Router, { optional: true });

  /**
   * Says what the DOM cannot show about `element`: the code form of `[clrContext]`, sharing its slot, so use one
   * or the other on an element. `read` is called on every snapshot and merged over what the DOM says; what a
   * Clarity component publishes about its own host wins over it. Returns the teardown.
   */
  publish(element: Element, read: () => Partial<ClrPublishedContext> | null | undefined): () => void {
    return annotate(element, () => read() ?? null);
  }

  /** A fresh snapshot of the page, with `scope` applied over the configured one. */
  snapshot(scope?: ClrContextSnapshotOptions): Promise<ClrPageContext> {
    return Promise.resolve(this.read(scope));
  }

  /** The route, with nothing about the page yet. */
  private emptySnapshot(): ClrPageContext {
    const snapshot: ClrPageContext = {
      title: '',
      components: [],
      collectedAt: new Date().toISOString(),
    };
    const route = this.routeContext();
    if (route) {
      snapshot.route = route;
    }
    return snapshot;
  }

  private read(options: ClrContextSnapshotOptions | undefined): ClrPageContext {
    return this.describePage(this.emptySnapshot(), this.contextScope.resolve(options));
  }

  private describePage(snapshot: ClrPageContext, resolved: ResolvedSnapshotOptions): ClrPageContext {
    snapshot.title = this.document.title;
    snapshot.url = this.currentUrl();
    if (this.config.routes && this.router?.config.length) {
      snapshot.availableRoutes = availableRoutes(this.router.config);
    }
    if (isPlatformBrowser(this.platformId)) {
      const tree = collectContextTreeWithin(this.document, resolved, this.config.extractors ?? []);
      snapshot.components = tree.components;
      if (tree.truncated) {
        snapshot.truncated = true;
      }
      if (tree.modal) {
        snapshot.modal = true;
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
    const data: Record<string, unknown> = {};
    let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    while (route) {
      if (route.routeConfig?.path) {
        pathSegments.push(route.routeConfig.path);
      } else if (route.routeConfig?.matcher) {
        // A custom matcher has no pattern; report its segments as `*`, never their values.
        pathSegments.push(...route.url.map(() => '*'));
      }
      Object.assign(params, route.params);
      // `route.data` on the snapshot also carries resolver results, which are application data.
      for (const [key, value] of Object.entries(route.routeConfig?.data ?? {})) {
        const serializable = jsonSafe(value, ROUTE_DATA_DEPTH);
        if (serializable !== undefined) {
          data[key] = serializable;
        }
      }
      route = route.firstChild;
    }
    const context: ClrRouteContext = { url: this.router.url, path: pathSegments.join('/') };
    if (Object.keys(params).length) {
      context.params = params;
    }
    const queryParams = this.router.routerState.snapshot.root.queryParams;
    if (Object.keys(queryParams).length) {
      context.queryParams = { ...queryParams };
    }
    if (Object.keys(data).length) {
      context.data = data;
    }
    return context;
  }
}
