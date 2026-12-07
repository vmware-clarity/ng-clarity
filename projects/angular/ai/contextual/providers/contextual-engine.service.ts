/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, inject, Injectable, isDevMode, PLATFORM_ID } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { CLR_CONTEXT_IGNORE_ATTRIBUTE, CLR_CONTEXT_REDACT_ATTRIBUTE, usableSelectors } from '@clr/angular/utils';

import { ContextScopeService } from './context-scope.service';
import { CLR_CONTEXT_CONFIG, ClrContextConfig } from './provide-context';
import { conformingSnapshot } from '../conform';
import { annotate, annotationContext, viewAnnotationHosts } from '../dom/annotations';
import { closestAcrossShadow } from '../dom/shadow';
import { collectContextTreeWithin, engineScope } from '../dom/walk';
import {
  ClrApplicationContext,
  ClrContextSnapshotOptions,
  ClrPageContext,
  ClrPublishedContext,
  ClrRouteContext,
} from '../interfaces/context.interface';
import { jsonSafe, REGION_DEPTH, ROUTE_DATA_DEPTH } from '../json-safe';
import { availableRoutes } from '../routes';
import { CLR_PAGE_CONTEXT_SCHEMA_VERSION } from '../schema';
import { ResolvedSnapshotOptions } from '../snapshot-options';

/** Reads the current page for an AI agent: the application, the view, the route and the rendered components. */
@Injectable({ providedIn: 'root' })
export class ClrContextService {
  private readonly config: ClrContextConfig = inject(CLR_CONTEXT_CONFIG, { optional: true }) ?? {};
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly contextScope = inject(ContextScopeService);
  private readonly router = inject(Router, { optional: true });

  constructor() {
    const views = this.config.views;
    if (isDevMode() && views !== undefined && views !== 'all' && views !== 'enabled') {
      console.warn(`provideClrContext: views "${views}" is neither 'all' nor 'enabled'; only enabled views are read.`);
    }
  }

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
    // What leaves the page always matches the schema a backend validates with.
    return Promise.resolve(conformingSnapshot(this.read(scope)));
  }

  /**
   * The application and view, with nothing about the page yet. The `[clrContext]` on the view root describes the
   * view; with `views: 'enabled'`, a view without one is reported as not enabled and nothing else is read.
   */
  private viewSnapshot(options: ResolvedSnapshotOptions): ClrPageContext {
    const route = this.routeContext();
    const snapshot: ClrPageContext = {
      schemaVersion: CLR_PAGE_CONTEXT_SCHEMA_VERSION,
      application: this.applicationContext(),
      enabled: true,
      title: '',
      components: [],
      collectedAt: new Date().toISOString(),
    };
    const metadata = this.viewMetadata(options);
    // A disabled view says nothing about itself.
    if (!metadata && readsEnabledViewsOnly(this.config.views)) {
      snapshot.enabled = false;
      return snapshot;
    }
    if (metadata) {
      snapshot.metadata = metadata;
    }
    if (route) {
      snapshot.route = route;
    }
    return snapshot;
  }

  /**
   * What the annotations on the view's roots and their ancestors say, inner winning: their state, with `label`
   * when one is given. A copy, so a consumer cannot change the application's value, and a cycle cannot break it.
   */
  private viewMetadata(options: ResolvedSnapshotOptions): Record<string, unknown> | undefined {
    const hosts = this.viewAnnotationHosts(options);
    if (!hosts.length) {
      return undefined;
    }
    const metadata: Record<string, unknown> = {};
    for (const host of hosts) {
      const annotation = annotationContext(host);
      Object.assign(metadata, annotation?.label ? { label: annotation.label } : null, annotation?.state);
    }
    const safe = jsonSafe(metadata, REGION_DEPTH, true);
    return safe && typeof safe === 'object' && !Array.isArray(safe) ? (safe as Record<string, unknown>) : {};
  }

  private viewAnnotationHosts(options: ResolvedSnapshotOptions): Element[] {
    if (!isPlatformBrowser(this.platformId)) {
      return [];
    }
    const roots = engineScope(this.document, options).roots ?? [this.document.body ?? this.document.documentElement];
    const excludeSelector = usableSelectors(this.document, options.excludeSelectors);
    // An annotation in a region kept from agents is kept with it.
    return viewAnnotationHosts(roots.filter(Boolean)).filter(
      host =>
        !closestAcrossShadow(host, `[${CLR_CONTEXT_IGNORE_ATTRIBUTE}]`) &&
        !closestAcrossShadow(host, `[${CLR_CONTEXT_REDACT_ATTRIBUTE}]`) &&
        !(excludeSelector && closestAcrossShadow(host, excludeSelector))
    );
  }

  private read(options: ClrContextSnapshotOptions | undefined): ClrPageContext {
    const resolved = this.contextScope.resolve(options);
    const snapshot = this.viewSnapshot(resolved);
    return snapshot.enabled ? this.describePage(snapshot, resolved) : snapshot;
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

  private applicationContext(): ClrApplicationContext {
    const application = this.config.application;
    if (!application) {
      return { id: this.document.location?.hostname ?? '' };
    }
    const { id, version } = application;
    return version ? { id, version } : { id };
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

/** Whether only enabled views are read; an unrecognised `views` value reads only those, failing closed. */
function readsEnabledViewsOnly(views: string | undefined): boolean {
  return views !== undefined && views !== 'all';
}
