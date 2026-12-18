/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import Ajv from 'ajv/dist/2020';

import { ClrComponentContext, ClrPageContext } from './interfaces/context.interface';
import { ClrContextService } from './providers/contextual-engine.service';
import { CLR_PAGE_CONTEXT_SCHEMA } from './schema';

/** Cleanups registered by a spec, run after it. */
const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach(cleanup => cleanup()));
function onTestFinished(cleanup: () => void): void {
  cleanups.push(cleanup);
}

@Component({ template: '', changeDetection: ChangeDetectionStrategy.Eager })
class RoutedComponent {}

/** A page like the demo's: a grid, a form, tabs and a modal, one part inside a shadow root. */
const DEMO_PAGE = `
  <h1>Hosts</h1>
  <div role="tablist"><button role="tab" aria-selected="true">All</button><button role="tab">Down</button></div>
  <div role="grid" aria-label="Hosts">
    <div role="row"><span role="columnheader" aria-sort="ascending">Name</span></div>
    <div role="row" aria-selected="true"><span role="gridcell">esx-01</span></div>
  </div>
  <form aria-label="Filter"><label>Name <input value="esx" /></label><select><option>Up</option></select></form>
  <div role="dialog" aria-label="Delete host"><button>Delete</button></div>
  <shadow-panel></shadow-panel>
`;

describe('CLR_PAGE_CONTEXT_SCHEMA', () => {
  // A default Ajv, as a consumer would create it: unknown formats or keywords would throw here.
  const validate = new Ajv().compile(CLR_PAGE_CONTEXT_SCHEMA);
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('main');
    host.innerHTML = DEMO_PAGE;
    document.body.appendChild(host);
    const panel = (host.querySelector('shadow-panel') as HTMLElement).attachShadow({ mode: 'open' });
    panel.innerHTML = '<section aria-label="Details"><button aria-pressed="true">Pin</button></section>';
  });

  afterEach(() => {
    host.remove();
  });

  function engineWith() {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'hosts', component: RoutedComponent }])],
    });
    return TestBed.inject(ClrContextService);
  }

  function expectValid(snapshot: unknown) {
    expect(validate(snapshot)).withContext(JSON.stringify(validate.errors)).toBe(true);
  }

  it('describes a page with shadow content', () => {
    const snapshot = engineWith().snapshot();

    expect(JSON.stringify(snapshot.components)).toContain('Pin');
    expectValid(snapshot);
  });

  it('describes a route', async () => {
    const engine = engineWith();

    await TestBed.inject(Router).navigateByUrl('/hosts?tag=a&tag=b&page=2');
    const snapshot = engine.snapshot();

    expect(snapshot.route?.path).toBe('hosts');
    expectValid(snapshot);
  });

  it('accepts top-level fields a later release adds', () => {
    expectValid({ ...engineWith().snapshot(), addedLater: true });
  });

  it('accepts fields a later release adds at any level, so an older consumer keeps validating', () => {
    const snapshot = engineWith().snapshot();

    expectValid({ ...snapshot, route: { ...snapshot.route, url: '/', addedLater: true } });
    expectValid({ ...snapshot, components: [{ type: 'button', addedLater: true }] });
  });

  it('rejects a missing title and a different schema version', () => {
    const { title, ...withoutTitle } = engineWith().snapshot();

    expect(validate(withoutTitle)).toBe(false);
    expect(validate({ ...withoutTitle, title, schemaVersion: '2' })).toBe(false);
  });
});

/** Every key of `T`, so the compiler fails when the interface gains one the list below misses. */
type Keys<T> = { [K in keyof Required<T>]: true };
/** The parts of the schema this spec reads. */
interface SchemaShape {
  properties: object;
  required: string[];
  $defs: { component: { properties: object } };
}
/** The keys of `T` that are not optional. */
type RequiredKeys<T> = { [K in keyof T]-?: object extends Pick<T, K> ? never : K }[keyof T];

describe('CLR_PAGE_CONTEXT_SCHEMA and the TypeScript types', () => {
  const page: Keys<ClrPageContext> = {
    schemaVersion: true,
    title: true,
    url: true,
    route: true,
    components: true,
    truncated: true,
    collectedAt: true,
  };
  const component: Keys<ClrComponentContext> = { type: true, element: true, label: true, state: true, children: true };
  const required: Record<RequiredKeys<ClrPageContext>, true> = {
    schemaVersion: true,
    title: true,
    components: true,
    collectedAt: true,
  };

  it('lists the same fields as ClrPageContext and ClrComponentContext', () => {
    const schema = CLR_PAGE_CONTEXT_SCHEMA as unknown as SchemaShape;
    expect(Object.keys(schema.properties).sort()).toEqual(Object.keys(page).sort());
    expect(Object.keys(schema.$defs.component.properties).sort()).toEqual(Object.keys(component).sort());
    expect([...schema.required].sort()).toEqual(Object.keys(required).sort());
  });
});

describe('ClrContextService, sending what the schema accepts', () => {
  const validate = new Ajv().compile(CLR_PAGE_CONTEXT_SCHEMA);

  it('sends a valid snapshot whatever components and annotations publish', () => {
    const host = document.createElement('div');
    host.setAttribute('role', 'group');
    host.setAttribute('aria-label', 'Hostile');
    document.body.appendChild(host);
    onTestFinished(() => host.remove());
    const cycle: Record<string, unknown> = { name: 'loop' };
    cycle['self'] = cycle;
    const hostile = {
      cycle,
      big: BigInt(1),
      fn: () => 'x',
      symbol: Symbol('s'),
      long: 'x'.repeat(100_000),
      date: new Date(0),
      nested: JSON.parse('{"__proto__": {"polluted": true}, "deep": [[[[[[[[[[1]]]]]]]]]]}'),
      get throws(): never {
        throw new Error('getter');
      },
    };
    const other = document.createElement('section');
    other.setAttribute('aria-label', 'Broken');
    document.body.appendChild(other);
    onTestFinished(() => other.remove());
    TestBed.configureTestingModule({});
    const engine = TestBed.inject(ClrContextService);
    onTestFinished(engine.publish(host, () => ({ label: 7, type: null, state: hostile }) as never));
    onTestFinished(
      engine.publish(other, () => {
        throw new Error('broken');
      })
    );

    const snapshot = engine.snapshot();

    expect(validate(snapshot)).withContext(JSON.stringify(validate.errors)).toBe(true);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
  });
});
