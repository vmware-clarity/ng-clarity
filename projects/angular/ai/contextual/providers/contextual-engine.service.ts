/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, inject, Injectable, isDevMode, PLATFORM_ID } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

import { ContextRegistryService } from './context-registry.service';
import { ContextScopeService } from './context-scope.service';
import { usableTimeout } from '../attempt';
import { annotate } from '../dom/annotations';
import { ClrContextDomExtractor } from '../dom/dom-context-collector';
import { collectContextTreeWithin } from '../dom/walk';
import {
  ClrComponentContext,
  ClrContextProvider,
  ClrContextSnapshotOptions,
  ClrPageContext,
  ClrPublishedContext,
  ClrRouteContext,
} from '../interfaces/context.interface';
import { jsonSafe, ROUTE_DATA_DEPTH } from '../json-safe';
import { availableRoutes } from '../routes';
import {
  ResolvedSnapshotOptions,
  warnIfExclusionsAreNotLists,
} from '../snapshot-options';

/** How long a snapshot waits for each asynchronous provider by default. */
const DEFAULT_SOURCE_TIMEOUT_MS = 2000;

/** How the application wants its context read; set once with `ClrContextService.configure`. */
export interface ClrContextConfig {
  /** What every snapshot reads. Default: the whole page. */
  scope?: ClrContextSnapshotOptions;
  /** List the router's routes in `availableRoutes`. Default `false`. */
  routes?: boolean;
  /** Describe markup with neither a role nor an accessible name, such as other libraries' components. */
  extractors?: ClrContextDomExtractor[];
  /** How long `snapshot()` waits for each provider that answers with a promise. Default `2000`. */
  timeoutMs?: number;
}

/** Reads the current page for an AI agent: route, rendered components and registered context. */
@Injectable({ providedIn: 'root' })
export class ClrContextService {
  private config: ClrContextConfig = {};
  private configured = false;
  private snapshotTaken = false;
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly contextRegistry = inject(ContextRegistryService);
  private readonly contextScope = inject(ContextScopeService);
  private readonly router = inject(Router, { optional: true });

  /**
   * Sets how the application wants its context read. Call it once, at startup: a snapshot taken before uses the
   * defaults, and a second call replaces the whole configuration.
   */
  configure(config: ClrContextConfig): void {
    if (isDevMode() && (this.configured || this.snapshotTaken)) {
      console.warn(
        this.configured
          ? 'ClrContextService.configure: called again; the new configuration replaces the previous one.'
          : 'ClrContextService.configure: called after a snapshot was taken; that snapshot used the defaults.'
      );
    }
    this.config = { ...config };
    warnIfExclusionsAreNotLists(config.scope);
    this.contextScope.set(config.scope);
    this.configured = true;
  }

  /**
   * Says what the DOM cannot show about `element`: the code form of `[clrContext]`, sharing its slot, so use one
   * or the other on an element. `read` is called on every snapshot and merged over what the DOM says; what a
   * Clarity component publishes about its own host wins over it. Returns the teardown.
   */
  publish(element: Element, read: () => Partial<ClrPublishedContext> | null | undefined): () => void {
    return annotate(element, () => read() ?? null);
  }

  /**
   * Registers context that no element shows, such as the signed-in user's role; it is asked on every snapshot and
   * reported in `provided`. Context about an element goes on it with `[clrContext]` or `publish()`. Returns the
   * teardown, typically called from `ngOnDestroy`.
   */
  register(provider: ClrContextProvider): () => void {
    return this.contextRegistry.register(provider);
  }

  /** A fresh snapshot of the page, with `scope` applied over the configured one. */
  snapshot(scope?: ClrContextSnapshotOptions): Promise<ClrPageContext> {
    return this.readAsync(scope);
  }

  /** The route, with nothing about the page yet. */
  private emptySnapshot(): ClrPageContext {
    const snapshot: ClrPageContext = {
      title: '',
      provided: [],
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
    this.snapshotTaken = true;
    const snapshot = this.emptySnapshot();
    const resolved = this.contextScope.resolve(options);
    const provided = this.contextRegistry.collect(resolved.maxTextLength);
    return this.describePage(snapshot, resolved, provided);
  }

  /** Like `read`, awaiting asynchronous providers for up to `timeoutMs` each. */
  private async readAsync(options: ClrContextSnapshotOptions | undefined): Promise<ClrPageContext> {
    this.snapshotTaken = true;
    const resolved = this.contextScope.resolve(options);
    const provided = await this.contextRegistry.collectAsync(
      resolved.maxTextLength,
      usableTimeout(this.config.timeoutMs, DEFAULT_SOURCE_TIMEOUT_MS)
    );
    // The page is read once providers have answered, so a region redacted meanwhile is read as it is now.
    return this.describePage(this.emptySnapshot(), resolved, provided);
  }

  private describePage(
    snapshot: ClrPageContext,
    resolved: ResolvedSnapshotOptions,
    provided: ClrComponentContext[]
  ): ClrPageContext {
    snapshot.title = this.document.title;
    snapshot.url = this.currentUrl();
    snapshot.provided = provided;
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
