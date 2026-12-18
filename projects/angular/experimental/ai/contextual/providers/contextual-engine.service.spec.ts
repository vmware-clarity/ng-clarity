/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { ClrContextService } from './contextual-engine.service';
import { provideClrContext } from './provide-context';
import { ClrComponentContext, ClrContextSnapshotOptions, ClrPageContext } from '../interfaces/context.interface';
import { CLR_CONTEXT_IGNORE_ATTRIBUTE, CLR_CONTEXT_REDACT_ATTRIBUTE } from '../marks';

/** Cleanups registered by a spec, run after it. */
const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach(cleanup => cleanup()));
function onTestFinished(cleanup: () => void): void {
  cleanups.push(cleanup);
}

@Component({ template: '', changeDetection: ChangeDetectionStrategy.Eager })
class RoutedComponent {}

describe('ClrContextService', () => {
  describe('without configured routes', () => {
    let engine: ClrContextService;

    beforeEach(() => {
      TestBed.configureTestingModule({});
      engine = TestBed.inject(ClrContextService);
    });

    it('snapshots the document and reports no route for an unconfigured router', () => {
      const snapshot = engine.snapshot();

      expect(snapshot.title).toBe(document.title);
      expect(snapshot.url).toBe(document.location.href.split(/[?#]/)[0]);
      expect(snapshot.route).toBeUndefined();
      expect(new Date(snapshot.collectedAt).getTime()).not.toBeNaN();
    });

    it('merges what a component publishes on its host into the node of its host, until it unpublishes', () => {
      const host = document.createElement('app-cluster-picker');
      host.setAttribute('role', 'radiogroup');
      host.setAttribute('aria-label', 'Cluster');
      document.body.appendChild(host);
      onTestFinished(() => host.remove());
      const unpublish = engine.publish(host, () => ({ state: { help: 'Where new hosts go' } }));

      expect(engine.snapshot().components).toContain(
        jasmine.objectContaining({ type: 'radiogroup', label: 'Cluster', state: { help: 'Where new hosts go' } })
      );

      unpublish();
      expect(engine.snapshot().components.find(node => node.label === 'Cluster')?.state).toBeUndefined();
    });

    it('keeps the annotation of a later publisher when an earlier one unpublishes', () => {
      const host = document.createElement('section');
      host.setAttribute('aria-label', 'Hosts');
      document.body.appendChild(host);
      onTestFinished(() => host.remove());
      const unpublishFirst = engine.publish(host, () => ({ state: { help: 'first' } }));
      engine.publish(host, () => ({ state: { help: 'second' } }));

      unpublishFirst();

      expect(engine.snapshot().components.find(node => node.label === 'Hosts')?.state).toEqual({ help: 'second' });
    });
  });

  describe('with a router', () => {
    it('describes the active route', async () => {
      TestBed.configureTestingModule({
        providers: [
          provideRouter([
            {
              path: 'items/:id',
              component: RoutedComponent,
            },
          ]),
        ],
      });
      const engine = TestBed.inject(ClrContextService);

      await TestBed.inject(Router).navigateByUrl('/items/42?tab=general');
      const route = engine.snapshot().route;

      expect(route?.url).toBe('/items/42');
      expect(route?.path).toBe('items/:id');
      expect(route?.params).toEqual({ id: '42' });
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

  function engineWith(scope: ClrContextSnapshotOptions): ClrContextService {
    TestBed.configureTestingModule({ providers: [provideClrContext(scope)] });
    return TestBed.inject(ClrContextService);
  }

  function types(snapshot: ClrPageContext): string[] {
    return snapshot.components.map(node => node.type);
  }

  it('applies the scope configured for the whole application', () => {
    const engine = engineWith({ excludeTypes: ['navigation', 'paragraph', 'text'] });
    const snapshot = engine.snapshot({ root: 'main, nav' });
    expect(types(snapshot)).toEqual(['main']);
    expect(snapshot.components[0].children?.map(node => node.type)).toEqual(['button']);
  });

  it('lets a call override the application’s depth', () => {
    const engine = engineWith({ root: 'main', depth: 1 });
    expect(engine.snapshot().components[0].children).toBeUndefined();
    expect(engine.snapshot({ depth: 2 }).components[0].children?.length).toBe(2);
  });

  it('adds a call’s exclusions to the application’s rather than replacing them', () => {
    const engine = engineWith({ excludeTypes: ['paragraph', 'text'], root: 'main, nav', excludeSelectors: ['nav'] });
    expect(types(engine.snapshot({ excludeTypes: [], excludeSelectors: [] }))).toEqual(['main']);
    expect(engine.snapshot({ excludeTypes: ['button'] }).components[0].children).toBeUndefined();
  });

  it('leaves out prose by its types', () => {
    const engine = engineWith({ root: 'main', excludeTypes: ['paragraph', 'text'] });
    const snapshot = engine.snapshot();
    expect(types(snapshot)).toEqual(['main']);
    expect(snapshot.components[0].children?.map(node => node.type)).toEqual(['button']);
  });

  it('reads with the defaults when the application provides no configuration', () => {
    TestBed.configureTestingModule({});
    const snapshot = TestBed.inject(ClrContextService).snapshot();

    expect(types(snapshot)).toEqual(['navigation', 'main', 'dialog']);
  });
});

describe('ClrContextService, the active route', () => {
  it('reports the segments a custom matcher consumed as wildcards, never as the values they held', async () => {
    TestBed.configureTestingModule({
      providers: [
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

    expect(engine.snapshot().route?.path).toBe('docs/*/*');
  });
});

/** Annotations for the next service {@link configuredService} creates, as `[clrContext]` would publish them. */
const pending: [Element, () => Partial<ClrComponentContext> | null][] = [];
afterEach(() => pending.splice(0));

/** The service, created with `scope` in the application's providers, with the {@link pending} annotations. */
function configuredService(scope: ClrContextSnapshotOptions): ClrContextService {
  TestBed.configureTestingModule({ providers: [provideClrContext(scope)] });
  const service = TestBed.inject(ClrContextService);
  for (const [element, read] of pending) {
    service.publish(element, read);
  }
  return service;
}

describe('ClrContextService, versions and annotations', () => {
  const quiet: ClrContextSnapshotOptions = { depth: 1 };
  let page: HTMLElement;

  /** What `[clrContext]` on the element would say. */
  function annotateWith(element: Element, context: () => Partial<ClrComponentContext> | null): void {
    pending.push([element, context]);
  }

  beforeEach(() => {
    page = document.createElement('main');
    page.className = 'test-page';
    document.body.appendChild(page);
  });

  afterEach(() => {
    page.remove();
  });

  it('versions every snapshot', () => {
    TestBed.configureTestingModule({});
    const snapshot = TestBed.inject(ClrContextService).snapshot(quiet);

    expect(snapshot.schemaVersion).toBe('1');
  });

  it('reports the annotation on the root element on its own node', () => {
    annotateWith(page, () => ({
      label: 'Host list',
      state: { purpose: 'Lists hosts', load: () => 'not serializable' },
    }));
    const snapshot = configuredService({ root: '.test-page' }).snapshot(quiet);

    expect(snapshot.components[0]).toEqual(
      jasmine.objectContaining({ label: 'Host list', state: { purpose: 'Lists hosts' } })
    );
  });

  it('reports an annotation on its node whether root selects it or its parent', () => {
    page.innerHTML = '<section class="rules"><button>Add rule</button></section>';
    annotateWith(page.querySelector('.rules') as Element, () => ({ label: 'Firewall rules' }));
    const engine = configuredService({});

    for (const root of ['.test-page', '.rules']) {
      const labels = JSON.stringify(engine.snapshot({ root }).components);
      expect(labels).withContext(root).toContain('Firewall rules');
    }
  });

  it('leaves out an annotation in an ignored, redacted or excluded region', () => {
    annotateWith(page, () => ({ state: { accountSecret: 's3cr3t' } }));
    const engine = configuredService({ root: '.test-page' });
    for (const attribute of [CLR_CONTEXT_IGNORE_ATTRIBUTE, CLR_CONTEXT_REDACT_ATTRIBUTE]) {
      document.body.setAttribute(attribute, '');
      try {
        expect(JSON.stringify(engine.snapshot(quiet)))
          .withContext(attribute)
          .not.toContain('s3cr3t');
      } finally {
        document.body.removeAttribute(attribute);
      }
    }
    expect(JSON.stringify(engine.snapshot({ ...quiet, excludeSelectors: ['.test-page'] }))).not.toContain('s3cr3t');
  });

  it('gives each snapshot its own copy of the annotation, so a consumer cannot change the next one', () => {
    const settings: Record<string, unknown> = { allowed: true };
    annotateWith(page, () => ({ label: 'Settings', state: { settings } }));
    const engine = configuredService({ root: '.test-page' });
    const settingsOf = (snapshot: ClrPageContext) =>
      snapshot.components[0].state?.['settings'] as Record<string, unknown>;

    const snapshot = engine.snapshot(quiet);
    settingsOf(snapshot)['allowed'] = false;

    expect(() => JSON.stringify(snapshot)).not.toThrow();
    expect(settings['allowed']).toBe(true);
    expect(settingsOf(engine.snapshot(quiet))['allowed']).toBe(true);
  });

  it('survives an annotation callback that throws', () => {
    annotateWith(page, () => {
      throw new Error('broken');
    });

    const snapshot = configuredService({ root: '.test-page' }).snapshot(quiet);

    expect(JSON.stringify(snapshot.components)).not.toContain('broken');
  });
});

describe('ClrContextService, reading only annotated elements', () => {
  let page: HTMLElement;

  beforeEach(() => {
    page = document.createElement('div');
    page.innerHTML = `
      <button>Outside</button>
      <section class="rules"><button>Add rule</button><div class="inner"><button>Inner</button></div></section>
      <div class="panel"><form class="filters"><input aria-label="Name" /></form></div>
      <aside class="hidden" hidden><button>Hidden</button></aside>`;
    document.body.appendChild(page);
    const annotateAs = (selector: string, label: string) =>
      pending.push([page.querySelector(selector) as Element, () => ({ label })]);
    annotateAs('.rules', 'Firewall rules');
    annotateAs('.inner', 'Inner part');
    annotateAs('.filters', 'Filters');
    annotateAs('.hidden', 'Hidden panel');
  });

  afterEach(() => page.remove());

  it('describes only the annotated elements, each once with its content, in page order', () => {
    const snapshot = configuredService({ annotatedOnly: true }).snapshot();
    const json = JSON.stringify(snapshot.components);

    expect(snapshot.components.map(node => node.label)).toEqual(['Firewall rules', 'Filters']);
    expect(json).toContain('Add rule');
    expect(json.match(/"Inner part"/g)?.length).toBe(1);
    expect(json).not.toContain('Outside');
    expect(json).not.toContain('Hidden');
  });

  it('describes only the annotated elements inside root', () => {
    const snapshot = configuredService({}).snapshot({ annotatedOnly: true, root: '.panel' });

    expect(snapshot.components.map(node => node.label)).toEqual(['Filters']);
  });

  it('describes nothing when no annotated element is on the page', () => {
    pending.splice(0);

    const snapshot = configuredService({ annotatedOnly: true }).snapshot();

    expect(snapshot.components).toEqual([]);
  });

  it('lets a call read the whole page again', () => {
    const snapshot = configuredService({ annotatedOnly: true }).snapshot({ annotatedOnly: false });

    expect(JSON.stringify(snapshot.components)).toContain('Outside');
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

  it('withholds what a redacted wrapper in a shadow root shows', () => {
    const snapshot = TestBed.inject(ClrContextService).snapshot();
    const text = JSON.stringify(snapshot.components);

    expect(text).toContain('Pay');
    expect(text).not.toContain('4111111111111111');
  });
});
