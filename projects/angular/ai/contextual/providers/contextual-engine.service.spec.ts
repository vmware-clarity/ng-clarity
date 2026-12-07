/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { CLR_CONTEXT_IGNORE_ATTRIBUTE, CLR_CONTEXT_REDACT_ATTRIBUTE, ClrPublishedContext } from '@clr/angular/utils';
import { onTestFinished } from 'vitest';

import { ClrContextService } from './contextual-engine.service';
import { ClrContextConfig, provideClrContext } from './provide-context';
import { annotate } from '../dom/annotations';
import { ClrContextSnapshotOptions, ClrPageContext } from '../interfaces/context.interface';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.Eager })
class RoutedComponent {}

describe('ClrContextService', () => {
  describe('without configured routes', () => {
    let engine: ClrContextService;

    beforeEach(() => {
      TestBed.configureTestingModule({});
      engine = TestBed.inject(ClrContextService);
    });

    it('snapshots the document and reports no route for an unconfigured router', async () => {
      const snapshot = await engine.snapshot();

      expect(snapshot.title).toBe(document.title);
      expect(snapshot.url).toBe(document.location.href);
      expect(snapshot.route).toBeUndefined();
      expect(new Date(snapshot.collectedAt).getTime()).not.toBeNaN();
    });

    it('merges what a component publishes on its host into the node of its host, until it unpublishes', async () => {
      const host = document.createElement('app-cluster-picker');
      host.setAttribute('role', 'radiogroup');
      host.setAttribute('aria-label', 'Cluster');
      document.body.appendChild(host);
      onTestFinished(() => host.remove());
      const unpublish = engine.publish(host, () => ({ state: { help: 'Where new hosts go' } }));

      expect((await engine.snapshot()).components).toContainEqual(
        expect.objectContaining({ type: 'radiogroup', label: 'Cluster', state: { help: 'Where new hosts go' } })
      );

      unpublish();
      expect((await engine.snapshot()).components.find(node => node.label === 'Cluster')?.state).toBeUndefined();
    });
  });

  describe('with a router', () => {
    it('describes the active route, dropping non-serializable route data', async () => {
      TestBed.configureTestingModule({
        providers: [
          provideRouter([
            {
              path: 'items/:id',
              component: RoutedComponent,
              data: {
                section: 'items',
                tags: ['inventory', () => 'not serializable'],
                meta: { owner: 'core-team', load: () => 'not serializable' },
                empty: { load: () => 'not serializable' },
                resolver: () => 'not serializable',
              },
            },
          ]),
        ],
      });
      const engine = TestBed.inject(ClrContextService);

      await TestBed.inject(Router).navigateByUrl('/items/42?tab=general');
      const route = (await engine.snapshot()).route;

      expect(route?.url).toBe('/items/42?tab=general');
      expect(route?.path).toBe('items/:id');
      expect(route?.params).toEqual({ id: '42' });
      expect(route?.queryParams).toEqual({ tab: 'general' });
      expect(route?.data).toEqual({ section: 'items', tags: ['inventory'], meta: { owner: 'core-team' } });
    });

    it('reports the route’s static data, never what a resolver fetched', async () => {
      TestBed.configureTestingModule({
        providers: [
          provideRouter([
            {
              path: 'account',
              component: RoutedComponent,
              data: { section: 'account' },
              resolve: { user: () => ({ email: 'someone@example.test', token: 'secret' }) },
            },
          ]),
        ],
      });
      const engine = TestBed.inject(ClrContextService);

      await TestBed.inject(Router).navigateByUrl('/account');
      const snapshot = await engine.snapshot();

      expect(snapshot.route?.data).toEqual({ section: 'account' });
      expect(JSON.stringify(snapshot.route)).not.toContain('secret');
    });
  });
});

describe('ClrContextService, configured once for the application', () => {
  let widgets: HTMLElement;

  beforeEach(() => {
    widgets = document.createElement('div');
    widgets.innerHTML =
      '<nav aria-label="Main"><a href="/a">A</a></nav><main><p>Prose</p><button>Go</button></main>' +
      '<div role="dialog" aria-modal="true" aria-label="Confirm"><button>Yes</button></div>';
    document.body.appendChild(widgets);
  });

  afterEach(() => widgets.remove());

  function engineWith(config: ClrContextConfig): ClrContextService {
    TestBed.configureTestingModule({ providers: [provideClrContext(config)] });
    return TestBed.inject(ClrContextService);
  }

  function types(snapshot: ClrPageContext): string[] {
    return snapshot.components.map(node => node.type);
  }

  it('applies the scope configured for the whole application', async () => {
    const engine = engineWith({ scope: { excludeTypes: ['navigation', 'paragraph', 'text'] } });
    const snapshot = await engine.snapshot({ root: 'main, nav' });
    expect(types(snapshot)).toEqual(['main']);
    expect(snapshot.components[0].children?.map(node => node.type)).toEqual(['button']);
  });

  it('lets a call override the application’s depth', async () => {
    const engine = engineWith({ scope: { root: 'main', depth: 1 } });
    expect((await engine.snapshot()).components[0].children).toBeUndefined();
    expect((await engine.snapshot({ depth: 2 })).components[0].children?.length).toBe(2);
  });

  it('adds a call’s exclusions to the application’s rather than replacing them', async () => {
    const engine = engineWith({
      scope: { excludeTypes: ['paragraph', 'text'], root: 'main, nav', excludeSelectors: ['nav'] },
    });
    expect(types(await engine.snapshot({ excludeTypes: [], excludeSelectors: [] }))).toEqual(['main']);
    expect((await engine.snapshot({ excludeTypes: ['button'] })).components[0].children).toBeUndefined();
  });

  it('narrows to the open modal and says so', async () => {
    const engine = engineWith({ scope: { root: 'modal' } });
    const snapshot = await engine.snapshot();
    expect(snapshot.modal).toBe(true);
    expect(types(snapshot)).toEqual(['dialog']);
  });

  it('leaves out prose by its types', async () => {
    const engine = engineWith({ scope: { root: 'main', excludeTypes: ['paragraph', 'text'] } });
    const snapshot = await engine.snapshot();
    expect(types(snapshot)).toEqual(['main']);
    expect(snapshot.components[0].children?.map(node => node.type)).toEqual(['button']);
  });

  it('lets other UI libraries add their own DOM extractors', async () => {
    widgets.innerHTML = '<div class="chat-widget"></div>';
    const engine = engineWith({
      extractors: [{ selector: '.chat-widget', extract: () => ({ type: 'chat', label: 'Support chat' }) }],
    });

    expect((await engine.snapshot()).components).toContainEqual(expect.objectContaining({ type: 'chat' }));
  });

  it('reads with the defaults when the application provides no configuration', async () => {
    TestBed.configureTestingModule({});
    const snapshot = await TestBed.inject(ClrContextService).snapshot();

    expect(types(snapshot)).toEqual(['navigation', 'main', 'dialog']);
    expect('availableRoutes' in snapshot).toBe(false);
  });

  it('warns when an exclusion is not a list', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    engineWith({ scope: { excludeTypes: 'button' as unknown as string[] } });

    expect(warn).toHaveBeenCalled();
  });
});

describe('ClrContextService, the routes an application can navigate to', () => {
  it('lists configured paths with their titles, leaving wildcards and redirects out', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideClrContext({ routes: true }),
        provideRouter([
          { path: '', redirectTo: 'hosts', pathMatch: 'full' },
          { path: 'hosts', component: RoutedComponent, title: 'Hosts' },
          {
            path: 'clusters/:id',
            component: RoutedComponent,
            data: { title: 'Cluster' },
            children: [{ path: 'hosts', component: RoutedComponent }],
          },
          { path: 'billing', loadChildren: () => Promise.resolve([]) },
          { path: '**', component: RoutedComponent },
        ]),
      ],
    });
    const engine = TestBed.inject(ClrContextService);

    const routes = (await engine.snapshot()).availableRoutes;

    expect(routes).toEqual([
      { path: 'hosts', title: 'Hosts' },
      { path: 'clusters/:id', title: 'Cluster' },
      { path: 'clusters/:id/hosts' },
      { path: 'billing', lazy: true },
    ]);
  });

  it('lists the root path as "/", and every route', async () => {
    const many = Array.from({ length: 70 }, (_, index) => ({ path: `page-${index}`, component: RoutedComponent }));
    TestBed.configureTestingModule({
      providers: [
        provideClrContext({ routes: true }),
        provideRouter([{ path: '', component: RoutedComponent, title: 'Home' }, ...many]),
      ],
    });
    const engine = TestBed.inject(ClrContextService);

    const snapshot = await engine.snapshot();
    expect(snapshot.availableRoutes?.[0]).toEqual({ path: '/', title: 'Home' });
    expect(snapshot.availableRoutes?.length).toBe(71);
  });

  it('leaves out routes matched by a custom matcher, which have no pattern to navigate by, and lists each path once', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideClrContext({ routes: true }),
        provideRouter([
          {
            path: 'docs',
            children: [
              { matcher: segments => (segments.length ? { consumed: segments } : null), component: RoutedComponent },
              { matcher: () => null, loadChildren: () => Promise.resolve([]) },
              { path: 'intro', component: RoutedComponent },
            ],
          },
          { path: 'hosts', component: RoutedComponent },
          { path: 'hosts', component: RoutedComponent, title: 'Duplicate' },
        ]),
      ],
    });
    const engine = TestBed.inject(ClrContextService);

    const routes = (await engine.snapshot()).availableRoutes;

    expect(routes).toEqual([{ path: 'docs/intro' }, { path: 'hosts' }]);
  });

  it('reports the segments a custom matcher consumed as wildcards, never as the values they held', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideClrContext({ routes: true }),
        provideRouter([
          {
            path: 'docs',
            children: [{ matcher: segments => ({ consumed: segments }), component: RoutedComponent }],
          },
        ]),
      ],
    });
    const engine = TestBed.inject(ClrContextService);

    await TestBed.inject(Router).navigateByUrl('/docs/contextual-engine/code');

    expect((await engine.snapshot()).route?.path).toBe('docs/*/*');
  });

  it('lists nothing unless asked', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'hosts', component: RoutedComponent }])] });
    const engine = TestBed.inject(ClrContextService);
    expect('availableRoutes' in (await engine.snapshot())).toBe(false);
  });

  it('lists a lazy route without its children, even once they have loaded', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideClrContext({ routes: true }),
        provideRouter([
          {
            path: 'billing',
            loadChildren: () => Promise.resolve([{ path: 'invoices', component: RoutedComponent, title: 'Invoices' }]),
          },
        ]),
      ],
    });
    const engine = TestBed.inject(ClrContextService);

    await TestBed.inject(Router).navigateByUrl('/billing/invoices');

    expect((await engine.snapshot()).availableRoutes).toEqual([{ path: 'billing', lazy: true }]);
  });
});

/** The service, created with `config` in the application's providers. */
function configuredService(config: ClrContextConfig): ClrContextService {
  TestBed.configureTestingModule({ providers: [provideClrContext(config)] });
  return TestBed.inject(ClrContextService);
}

describe('ClrContextService, identifying the application and view', () => {
  const quiet: ClrContextSnapshotOptions = { depth: 1 };
  const annotations: (() => void)[] = [];
  let page: HTMLElement;

  /** What `[clrContext]` on the element would say. */
  function annotateWith(element: Element, context: () => Partial<ClrPublishedContext> | null): void {
    annotations.push(annotate(element, context));
  }

  beforeEach(() => {
    page = document.createElement('main');
    page.className = 'test-page';
    document.body.appendChild(page);
  });

  afterEach(() => {
    page.remove();
    annotations.splice(0).forEach(remove => remove());
  });

  it('versions every snapshot and names the host when no application is configured', async () => {
    TestBed.configureTestingModule({});
    const snapshot = await TestBed.inject(ClrContextService).snapshot(quiet);

    expect(snapshot.schemaVersion).toBe('1');
    expect(snapshot.application).toEqual({ id: document.location.hostname });
    expect(snapshot.metadata).toBeUndefined();
  });

  it('reports the configured application, and the view from the annotation on the view root', async () => {
    annotateWith(page, () => ({
      label: 'Host list',
      state: { purpose: 'Lists hosts', load: () => 'not serializable' },
    }));
    const snapshot = await configuredService({
      application: { id: 'inventory', version: '2.4.0' },
      scope: { root: '.test-page' },
    }).snapshot(quiet);

    expect(snapshot.application).toEqual({ id: 'inventory', version: '2.4.0' });
    expect(snapshot.metadata).toEqual({ label: 'Host list', purpose: 'Lists hosts' });
  });

  it('merges the view root and its ancestors, inner winning', async () => {
    annotateWith(document.body, () => ({ state: { purpose: 'Page', owner: 'core' } }));
    annotateWith(page, () => ({ state: { purpose: 'Hosts' } }));

    const snapshot = await configuredService({ scope: { root: '.test-page' } }).snapshot(quiet);

    expect(snapshot.metadata).toEqual({ purpose: 'Hosts', owner: 'core' });
  });

  it('reports an annotation inside the view on its node, not as the view metadata', async () => {
    page.innerHTML = '<nav aria-label="Hosts"><a href="#">h1</a></nav>';
    annotateWith(page.querySelector('nav')!, () => ({ state: { purpose: 'Pick a host' } }));

    const snapshot = await configuredService({}).snapshot();

    expect(snapshot.metadata).toBeUndefined();
    expect(JSON.stringify(snapshot.components)).toContain('Pick a host');
  });

  it('leaves out view metadata in an ignored, redacted or excluded region', async () => {
    annotateWith(page, () => ({ state: { accountSecret: 's3cr3t' } }));
    const engine = configuredService({ scope: { root: '.test-page' } });
    for (const attribute of [CLR_CONTEXT_IGNORE_ATTRIBUTE, CLR_CONTEXT_REDACT_ATTRIBUTE]) {
      document.body.setAttribute(attribute, '');
      try {
        expect(JSON.stringify(await engine.snapshot(quiet)), attribute).not.toContain('s3cr3t');
      } finally {
        document.body.removeAttribute(attribute);
      }
    }
    expect(JSON.stringify(await engine.snapshot({ ...quiet, excludeSelectors: ['.test-page'] }))).not.toContain(
      's3cr3t'
    );
  });

  it('gives each snapshot its own copy of the metadata, so a consumer cannot change the next one', async () => {
    const settings: Record<string, unknown> = { allowed: true };
    settings['self'] = settings;
    annotateWith(page, () => ({ state: { settings } }));
    const engine = configuredService({ scope: { root: '.test-page' } });

    const snapshot = await engine.snapshot(quiet);
    (snapshot.metadata?.['settings'] as Record<string, unknown>)['allowed'] = false;

    expect(() => JSON.stringify(snapshot)).not.toThrow();
    expect(settings['allowed']).toBe(true);
    expect(((await engine.snapshot(quiet)).metadata?.['settings'] as Record<string, unknown>)['allowed']).toBe(true);
  });

  it('survives an annotation callback that throws', async () => {
    annotateWith(page, () => {
      throw new Error('broken');
    });

    const snapshot = await configuredService({ scope: { root: '.test-page' } }).snapshot(quiet);

    expect(snapshot.metadata).toBeUndefined();
  });
});

describe('ClrContextService, reading only enabled views', () => {
  let annotation: Partial<ClrPublishedContext> | null;
  let removeAnnotation: () => void;
  let engine: ClrContextService;

  beforeEach(() => {
    annotation = null;
    removeAnnotation = annotate(document.body, () => annotation);
    engine = configuredService({ application: { id: 'inventory' }, views: 'enabled' });
  });

  afterEach(() => removeAnnotation());

  it('reports a view whose root has no annotation as not enabled, with nothing about the page', async () => {
    const snapshot = await engine.snapshot();
    expect(snapshot).toEqual({
      schemaVersion: '1',
      application: { id: 'inventory' },
      enabled: false,
      title: '',
      components: [],
      collectedAt: expect.any(String),
    });
  });

  it('reads a view once its root is annotated', async () => {
    annotation = { state: { purpose: 'Lists hosts' } };

    const snapshot = await engine.snapshot();

    expect(snapshot.enabled).toBe(true);
    expect(snapshot.metadata).toEqual({ purpose: 'Lists hosts' });
    expect(snapshot.title).toBe(document.title);
  });
});

describe('ClrContextService, an unrecognised views setting', () => {
  it('reads only enabled views, with a dev-mode warning', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const engine = configuredService({
      application: { id: 'inventory' },
      views: 'enable' as unknown as ClrContextConfig['views'],
    });

    expect((await engine.snapshot()).enabled).toBe(false);
    expect(console.warn).toHaveBeenCalled();
  });
});

describe('ClrContextService, slotted content', () => {
  let page: HTMLElement;

  beforeEach(() => {
    page = document.createElement('main');
    page.innerHTML = '<card-host><input aria-label="Card number" value="4111111111111111" /></card-host>';
    document.body.appendChild(page);
    const root = (page.querySelector('card-host') as HTMLElement).attachShadow({ mode: 'open' });
    root.innerHTML = '<div><slot></slot></div><button>Pay</button>';
    (root.querySelector('div') as Element).setAttribute(CLR_CONTEXT_REDACT_ATTRIBUTE, '');
  });

  afterEach(() => page.remove());

  it('withholds what a redacted wrapper in a shadow root shows', async () => {
    const snapshot = await TestBed.inject(ClrContextService).snapshot();
    const text = JSON.stringify(snapshot.components);

    expect(text).toContain('Pay');
    expect(text).not.toContain('4111111111111111');
  });
});
