/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { type Mock, onTestFinished } from 'vitest';

import {
  CLR_CONTEXT_PROTOCOL,
  ClrContextFrameHost,
  ClrContextFrameHostOptions,
  ClrContextFrameRequest,
  ClrContextFrameRequestOptions,
  ClrContextFrameResponse,
  clrRequestHostContext,
} from './context-frame-bridge';
import { resetNoHostOriginWarning } from './host-origin-warning';
import { ClrComponentContext, ClrContextSnapshotOptions, ClrPageContext } from '../interfaces/context.interface';

/**
 * A stand-in for a frame's window: enough surface for the bridge, and a spy to assert on.
 * It is a frame of this window, as the bridge requires of anything it serves.
 */
type FakeWindow = Window & { postMessage: Mock };

/**
 * A same-origin window by default, whose origin a request can read; pass `null` for one
 * it cannot, whose location throws as a cross-origin window's does.
 */
function fakeWindow(parent: unknown = window, origin: string | null = window.location.origin): FakeWindow {
  const fake = { postMessage: vi.fn(), parent };
  Object.defineProperty(fake, 'location', {
    get: () => {
      if (!origin) {
        throw new DOMException('Blocked a frame from accessing a cross-origin frame.', 'SecurityError');
      }
      return { origin };
    },
  });
  return fake as unknown as FakeWindow;
}

/**
 * Dispatches a message the way a browser would. Built from a plain `Event` because
 * `MessageEvent`'s constructor refuses a `source` that is not a real Window, and these
 * tests need to control exactly which window a message claims to come from.
 */
function dispatchMessage(init: { data: unknown; origin?: string; source?: unknown }): void {
  const event = new Event('message') as Event & { data: unknown; origin: string; source: unknown };
  event.data = init.data;
  event.origin = init.origin ?? window.location.origin;
  event.source = 'source' in init ? init.source : window;
  window.dispatchEvent(event);
}

describe('Context frame bridge', () => {
  const pageContext: ClrPageContext = {
    schemaVersion: '2',
    application: { id: 'inventory' },
    enabled: true,
    title: 'Host page',
    url: 'https://app.example/clusters/42?tenant=acme&token=secret#details',
    route: {
      url: '/clusters/42?tenant=acme',
      path: 'clusters/:id',
      params: { id: '42' },
      queryParams: { tenant: 'acme', token: 'secret' },
    },
    regions: [],
    components: [
      {
        type: 'form',
        children: [
          { type: 'textbox', label: 'Host name', state: { value: 'esx-prod-04', required: true } },
          { type: 'combobox', label: 'Cluster', state: { value: 'beta', options: ['Alpha', 'Beta'] } },
        ],
      },
    ],
    collectedAt: '2026-01-01T00:00:00.000Z',
  };

  function frameRequest(requestId: unknown, options?: unknown): unknown {
    return {
      protocol: CLR_CONTEXT_PROTOCOL,
      kind: 'context-request',
      requestId,
      options,
    };
  }

  function servedContext(target: FakeWindow): ClrPageContext {
    return (target.postMessage.mock.lastCall[0] as ClrContextFrameResponse).context as ClrPageContext;
  }

  describe('ClrContextFrameHost', () => {
    let host: ClrContextFrameHost;
    let getSnapshot: Mock;
    let frame: FakeWindow;

    function dispatchRequest(request: unknown, origin: string = window.location.origin, source: unknown = frame) {
      dispatchMessage({ data: request, origin, source });
    }

    /** Replaces the host with one built from these options, unthrottled unless they say otherwise. */
    function restartHost(
      options: ClrContextFrameHostOptions = {},
      snapshot: (options?: ClrContextSnapshotOptions) => ClrPageContext | Promise<ClrPageContext> = getSnapshot,
      routePattern?: (url: URL) => string | null
    ): void {
      host.stop();
      host = new ClrContextFrameHost(snapshot, window, { minRequestIntervalMs: 0, ...options }, routePattern);
      host.start();
    }

    beforeEach(() => {
      getSnapshot = vi.fn(() => JSON.parse(JSON.stringify(pageContext)));
      frame = fakeWindow();
      host = new ClrContextFrameHost(getSnapshot, window, { minRequestIntervalMs: 0 });
      host.start();
    });

    afterEach(() => host.stop());

    it('answers a request from an allowed origin with a fresh snapshot', () => {
      dispatchRequest(frameRequest('request-1'));

      expect(getSnapshot).toHaveBeenCalled();
      expect(servedContext(frame).components[0].type).toBe('form');
      // The title names what is on screen as often as the page: it goes with the address.
      expect(servedContext(frame).title).toBe('');
    });

    it('answers once an asynchronous snapshot resolves', async () => {
      restartHost({}, () => Promise.resolve(JSON.parse(JSON.stringify(pageContext))));

      dispatchRequest(frameRequest('request-async'));
      expect(frame.postMessage).not.toHaveBeenCalled();

      await Promise.resolve();
      expect(servedContext(frame).components[0].type).toBe('form');
    });

    it('answers only the origin that asked, never every origin', () => {
      dispatchRequest(frameRequest('request-1'));

      expect(frame.postMessage.mock.lastCall[1]).toEqual({ targetOrigin: window.location.origin });
    });

    it('only forwards known snapshot options from the embedded frame', () => {
      dispatchRequest(frameRequest('request-2', { depth: 2, excludeTypes: ['text'], injected: 'nope' }));

      const requested = getSnapshot.mock.lastCall[0];
      expect(requested).toEqual(expect.objectContaining({ depth: 2, excludeTypes: ['text'] }));
      expect('injected' in requested).toBe(false);
    });

    it('discards anything in the request that is not a snapshot option a frame may set', () => {
      dispatchRequest(frameRequest('request-2b', { shareFormValues: true, shareFullUrl: true }));

      const requested = getSnapshot.mock.lastCall[0];
      expect('shareFormValues' in requested).toBe(false);
      expect('shareFullUrl' in requested).toBe(false);
    });

    it('caps the depth a frame asks for at what the host allows', () => {
      restartHost({ snapshot: { depth: 2 } });

      dispatchRequest(frameRequest('deep', { depth: 5 }));
      expect(getSnapshot.mock.lastCall[0].depth).toBe(2);

      dispatchRequest(frameRequest('shallow', { depth: 1 }));
      expect(getSnapshot.mock.lastCall[0].depth).toBe(1);
    });

    it('drops a depth that is not a number of one or more', () => {
      restartHost({ snapshot: { depth: 2 } });

      dispatchRequest(frameRequest('nan', { depth: Number.NaN }));
      expect(getSnapshot.mock.lastCall[0].depth).toBe(2);
    });

    it('ignores requests from origins that are not allowed', () => {
      dispatchRequest(frameRequest('request-3'), 'https://evil.example');

      expect(frame.postMessage).not.toHaveBeenCalled();
    });

    it('answers only frames embedded in the page, not a popup, a tab or an opener from an allowed origin', () => {
      restartHost({ allowAnyOrigin: true });
      const popup = fakeWindow();
      (popup as { parent: unknown }).parent = popup;
      const detached = fakeWindow(null);

      dispatchRequest(frameRequest('popup'), 'https://evil.example', popup);
      dispatchRequest(frameRequest('detached'), window.location.origin, detached);
      dispatchRequest(frameRequest('itself'), window.location.origin, window);

      expect(getSnapshot).not.toHaveBeenCalled();
      expect(popup.postMessage).not.toHaveBeenCalled();
      expect(detached.postMessage).not.toHaveBeenCalled();

      dispatchRequest(frameRequest('embedded'), 'https://plugin.example', frame);
      expect(frame.postMessage).toHaveBeenCalledTimes(1);
    });

    it('refuses an opaque origin, which cannot be answered safely: listing one is a configuration error', () => {
      expect(() => new ClrContextFrameHost(getSnapshot, window, { allowedOrigins: ['null'] })).toThrowError(
        /not an origin/
      );

      dispatchRequest(frameRequest('request-opaque'), 'null');

      expect(frame.postMessage).not.toHaveBeenCalled();
    });

    it('serves an origin listed with a trailing slash, a path or capitals, as the browser reports it', () => {
      restartHost({ allowedOrigins: ['HTTPS://Chat.Example/assistant/'] });

      dispatchRequest(frameRequest('request-normalised'), 'https://chat.example');

      expect(frame.postMessage).toHaveBeenCalled();
    });

    it('asks for a list on a page with no origin of its own, rather than defaulting to "null"', () => {
      const originless = { location: { origin: 'null' } } as unknown as Window;

      expect(() => new ClrContextFrameHost(getSnapshot, originless)).toThrowError(/no origin of its own/);
      expect(
        () => new ClrContextFrameHost(getSnapshot, originless, { allowedOrigins: ['https://chat.example'] })
      ).not.toThrow();
    });

    it('refuses an entry that is not an origin at all', () => {
      expect(() => new ClrContextFrameHost(getSnapshot, window, { allowedOrigins: ['/relative'] })).toThrowError(
        /not an origin/
      );
    });

    it('refuses a list that names nobody to serve, such as only a wildcard', () => {
      // Refused rather than silently serving nobody, or worse, everybody.
      expect(() => new ClrContextFrameHost(getSnapshot, window, { allowedOrigins: ['*'] })).toThrowError(
        /allowAnyOrigin/
      );
      expect(() => new ClrContextFrameHost(getSnapshot, window, { allowedOrigins: [] })).toThrowError(/allowAnyOrigin/);
    });

    it('serves any origin only when that is acknowledged explicitly', () => {
      restartHost({ allowAnyOrigin: true });

      dispatchRequest(frameRequest('request-4b'), 'https://trusted.example');

      expect(frame.postMessage).toHaveBeenCalled();
    });

    it('ignores requests that carry no window to answer to', () => {
      dispatchRequest(frameRequest('request-no-source'), window.location.origin, null);

      expect(getSnapshot).not.toHaveBeenCalled();
    });

    it('ignores a request whose id is not a string', () => {
      dispatchRequest(frameRequest({ nested: 'object' }));

      expect(getSnapshot).not.toHaveBeenCalled();
    });

    it('ignores a request whose id is absurdly long, rather than echoing it back', () => {
      dispatchRequest(frameRequest('x'.repeat(5000)));

      expect(getSnapshot).not.toHaveBeenCalled();
    });

    it('ignores unrelated messages', () => {
      dispatchRequest({ some: 'other message' });
      dispatchRequest('plain text');

      expect(frame.postMessage).not.toHaveBeenCalled();
    });

    it('stops answering after stop()', () => {
      host.stop();

      dispatchRequest(frameRequest('request-5'));

      expect(frame.postMessage).not.toHaveBeenCalled();
    });

    it('does not answer a request whose snapshot arrives after stop()', async () => {
      let resolve: (context: ClrPageContext) => void = () => undefined;
      restartHost({}, () => new Promise<ClrPageContext>(settle => (resolve = settle)));
      dispatchRequest(frameRequest('request-pending'));

      host.stop();
      resolve(JSON.parse(JSON.stringify(pageContext)));
      await Promise.resolve();

      expect(frame.postMessage).not.toHaveBeenCalled();
    });

    it('keeps serving after one request blows up', () => {
      getSnapshot.mockImplementation(() => {
        if (getSnapshot.mock.calls.length === 1) {
          throw new Error('broken publisher');
        }
        return JSON.parse(JSON.stringify(pageContext));
      });

      expect(() => dispatchRequest(frameRequest('first'))).not.toThrow();
      dispatchRequest(frameRequest('second'));

      expect(frame.postMessage).toHaveBeenCalledTimes(1);
    });

    /** What a real same-origin frame receives when it asks for the context. */
    async function servedToFrame(requestId: string): Promise<ClrContextFrameResponse | undefined> {
      const iframe = document.createElement('iframe');
      const request = JSON.stringify(frameRequest(requestId));
      iframe.srcdoc = `<script>
        window.addEventListener('message', event => {
          if (event.source === parent && event.data && event.data.kind === 'context-response') {
            window.served = event.data;
          }
        });
        parent.postMessage(${request}, '*');
      <\/script>`;
      const loaded = new Promise(resolve => iframe.addEventListener('load', resolve, { once: true }));
      document.body.appendChild(iframe);
      try {
        await loaded;
        const frameWindow = iframe.contentWindow as Window & { served?: ClrContextFrameResponse };
        for (let attempt = 0; attempt < 50 && !frameWindow.served; attempt++) {
          await new Promise(resolve => setTimeout(resolve, 10));
        }
        return frameWindow.served;
      } finally {
        iframe.remove();
      }
    }

    it('answers a request a same-origin frame posts itself, and only that frame', async () => {
      getSnapshot.mockReturnValue({
        title: 'Host page',
        regions: [],
        components: [{ type: 'button', label: 'Save' }],
        collectedAt: '',
      } as ClrPageContext);

      const served = await servedToFrame('real-1');

      expect(served?.requestId).toBe('real-1');
      expect((served?.context as ClrPageContext).components).toEqual([{ type: 'button', label: 'Save' }]);
      expect(getSnapshot).toHaveBeenCalledTimes(1);
    });

    it('answers with JSON text when the context is nested too deeply for the browser to clone', async () => {
      let deepest: ClrComponentContext = { type: 'button', label: 'Deep' };
      for (let level = 0; level < 3000; level++) {
        deepest = { type: 'group', children: [deepest] };
      }
      getSnapshot.mockReturnValue({ title: '', regions: [], components: [deepest], collectedAt: '' } as ClrPageContext);

      const served = await servedToFrame('real-deep');

      expect(typeof served?.context).toBe('string');
      let node = (JSON.parse(served?.context as string) as ClrPageContext).components[0];
      let levels = 1;
      for (; node.children; node = node.children[0]) {
        levels++;
      }
      expect(levels).toBe(3001);
      expect(node.label).toBe('Deep');
    });

    describe('what a frame is allowed to see', () => {
      it('serves the route pattern in place of the address, which routinely carries identifiers and tokens', () => {
        dispatchRequest(frameRequest('request-url'));

        expect(servedContext(frame).url).toBe('https://app.example/clusters/:id');
      });

      it('withholds the route parameters, query parameters and data', () => {
        dispatchRequest(frameRequest('request-route'));

        const route = servedContext(frame).route;
        expect(route).toEqual({ url: '/clusters/:id', path: 'clusters/:id' });
      });

      it('withholds what the user typed, which the application sees but a frame has no claim to', () => {
        dispatchRequest(frameRequest('request-values'));

        const json = JSON.stringify(servedContext(frame));
        expect(json).not.toContain('esx-prod-04');
        expect(json).not.toContain('"value"');
      });

      it('withholds the addresses of the page’s links and frames too, for the same reason', () => {
        restartHost(
          {},
          () => ({
            ...pageContext,
            components: [
              { type: 'link', label: 'Download', state: { href: '/files/report.pdf?sig=secret#page=2' } },
              {
                type: 'main',
                children: [
                  { type: 'link', label: 'Profile', state: { href: '/users/42?token=abc' } },
                  { type: 'link', label: 'Partner', state: { href: 'https://partner.example/invite/abc' } },
                  { type: 'link', label: 'Mail', state: { href: 'mailto:someone@example.test' } },
                ],
              },
              { type: 'frame', label: 'Plugin', state: { url: 'https://app.example/plugins/7' } },
            ],
          }),
          url => (/^\/users\/[^/]+$/.test(url.pathname) ? 'users/:id' : null)
        );

        dispatchRequest(frameRequest('request-links'));

        const [download, main, plugin] = servedContext(frame).components;
        expect(download.state?.['href']).toBeUndefined();
        expect(main.children?.map(link => link.state?.['href'])).toEqual([
          '/users/:id',
          'https://partner.example/',
          'mailto:',
        ]);
        expect(plugin.state?.['url']).toBe('https://app.example/');
        const json = JSON.stringify(servedContext(frame));
        ['secret', '42', 'abc', 'someone', 'plugins/7'].forEach(detail => expect(json).not.toContain(detail));
      });

      it('serves only the origin of a page that matches no route, and resolves relative links against the page', () => {
        restartHost(
          {},
          () => ({
            schemaVersion: '2',
            application: { id: 'inventory' },
            enabled: true,
            title: 'Host page',
            url: 'https://app.example/reset/4f9c-token',
            regions: [],
            components: [{ type: 'link', label: 'Edit', state: { href: 'edit' } }],
            collectedAt: new Date(0).toISOString(),
          }),
          url => (url.pathname === '/reset/edit' ? 'reset/edit' : null)
        );

        dispatchRequest(frameRequest('request-no-route'));

        const served = servedContext(frame);
        expect(served.url).toBe('https://app.example/');
        expect(served.route).toBeUndefined();
        // `edit` on /reset/4f9c-token is /reset/edit, not /edit.
        expect(served.components[0].state?.['href']).toBe('/reset/edit');
        expect(JSON.stringify(served)).not.toContain('4f9c');
      });

      it('marks a field whose value was withheld, and leaves an empty one unmarked', () => {
        restartHost({}, () => ({
          ...JSON.parse(JSON.stringify(pageContext)),
          components: [
            { type: 'textbox', label: 'Host name', state: { value: 'esx-prod-04' } },
            { type: 'textbox', label: 'Notes', state: { value: '' } },
          ],
        }));

        dispatchRequest(frameRequest('request-withheld'));

        const [filled, empty] = servedContext(frame).components;
        expect(filled.state).toEqual({ withheld: true });
        expect(empty.state?.['withheld']).toBeUndefined();
      });

      it('still describes the fields and what they permit', () => {
        dispatchRequest(frameRequest('request-fields'));

        const field = servedContext(frame).components[0].children?.[1];
        expect(field?.label).toBe('Cluster');
        expect(field?.state?.options).toEqual(['Alpha', 'Beta']);
      });

      it('shares what the user typed when the host says so explicitly', () => {
        restartHost({ shareFormValues: true });

        dispatchRequest(frameRequest('request-shared-values'));

        expect(JSON.stringify(servedContext(frame))).toContain('esx-prod-04');
      });

      it('shares the full URL when the host opts in', () => {
        restartHost({ shareFullUrl: true });

        dispatchRequest(frameRequest('request-full-url'));

        expect(servedContext(frame).url).toBe(pageContext.url);
        expect(servedContext(frame).title).toBe('Host page');
      });

      it('does not alter the snapshot it was given', () => {
        const snapshot = JSON.parse(JSON.stringify(pageContext)) as ClrPageContext;
        getSnapshot.mockReturnValue(snapshot);

        dispatchRequest(frameRequest('request-no-mutation'));

        expect(snapshot.url).toBe(pageContext.url);
        expect(snapshot.route?.queryParams).toEqual({ tenant: 'acme', token: 'secret' });
      });
    });

    describe('throttling', () => {
      beforeEach(() => restartHost({ minRequestIntervalMs: 10_000 }));

      it('answers one request per frame per interval, so a loop cannot pin the main thread', () => {
        dispatchRequest(frameRequest('first'));
        dispatchRequest(frameRequest('second'));
        dispatchRequest(frameRequest('third'));

        expect(getSnapshot).toHaveBeenCalledTimes(1);
      });

      it('serves a frame again once the interval has passed', () => {
        const now = vi.spyOn(performance, 'now').mockReturnValue(1_000_000);
        dispatchRequest(frameRequest('first'));
        dispatchRequest(frameRequest('too-soon'));
        now.mockReturnValue(1_000_000 + 10_001);
        dispatchRequest(frameRequest('later'));

        expect(getSnapshot).toHaveBeenCalledTimes(2);
      });

      it('is not stopped by a wall clock set back', () => {
        vi.spyOn(Date, 'now').mockReturnValue(0);
        const now = vi.spyOn(performance, 'now').mockReturnValue(1_000_000);
        dispatchRequest(frameRequest('first'));
        now.mockReturnValue(1_000_000 + 10_001);
        dispatchRequest(frameRequest('later'));

        expect(getSnapshot).toHaveBeenCalledTimes(2);
      });

      it('lets frames a frame nests share its allowance, so spawning frames buys nothing', () => {
        const nested = fakeWindow(frame);

        dispatchRequest(frameRequest('outer'), window.location.origin, frame);
        dispatchRequest(frameRequest('inner'), window.location.origin, nested);

        expect(getSnapshot).toHaveBeenCalledTimes(1);
        expect(nested.postMessage).not.toHaveBeenCalled();
      });

      it('throttles each frame on its own, so one busy frame cannot starve another', () => {
        const other = fakeWindow();

        dispatchRequest(frameRequest('first'), window.location.origin, frame);
        dispatchRequest(frameRequest('second'), window.location.origin, frame);
        dispatchRequest(frameRequest('other-first'), window.location.origin, other);

        expect(getSnapshot).toHaveBeenCalledTimes(2);
        expect(other.postMessage).toHaveBeenCalledTimes(1);
      });

      it('bounds the requests served to all frames together, so nesting frames cannot multiply past the floor', () => {
        for (let index = 0; index < 25; index++) {
          dispatchRequest(frameRequest(`frame-${index}`), window.location.origin, fakeWindow());
        }

        expect(getSnapshot.mock.calls.length).toBe(5);
      });

      it('keeps the default throttle when given an interval that is not a number', () => {
        restartHost({ minRequestIntervalMs: Number.NaN });

        dispatchRequest(frameRequest('first'));
        dispatchRequest(frameRequest('second'));

        expect(getSnapshot).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('clrRequestHostContext', () => {
    /**
     * A window that answers every request with `context`. `response` changes the answer,
     * `source` and `origin` where it claims to come from.
     */
    function answering(
      context: ClrPageContext,
      from: { response?: Partial<ClrContextFrameResponse>; source?: unknown; origin?: string } = {}
    ): FakeWindow {
      const target = fakeWindow();
      target.postMessage.mockImplementation((message: ClrContextFrameRequest) => {
        setTimeout(() =>
          dispatchMessage({
            data: {
              protocol: CLR_CONTEXT_PROTOCOL,
              kind: 'context-response',
              requestId: message.requestId,
              context,
              ...from.response,
            },
            origin: from.origin,
            source: 'source' in from ? from.source : target,
          })
        );
      });
      return target;
    }

    function ask(
      target: Window,
      options: Omit<ClrContextFrameRequestOptions, 'targetWindow'> = {}
    ): Promise<ClrPageContext | null> {
      return clrRequestHostContext({ targetWindow: target, ...options });
    }

    it('resolves with the host context', async () => {
      expect(await ask(answering(pageContext))).toEqual(pageContext);
    });

    it('reads a context the host sent as JSON text', async () => {
      expect(await ask(answering(JSON.stringify(pageContext) as unknown as ClrPageContext))).toEqual(pageContext);
    });

    it('asks only the host origin, rather than announcing itself to any origin', async () => {
      const target = answering(pageContext);

      await ask(target);

      expect(target.postMessage.mock.lastCall[1]).toEqual({ targetOrigin: window.location.origin });
    });

    it('reaches a same-origin srcdoc frame, which reports no origin of its own but shares this one', async () => {
      const frame = document.createElement('iframe');
      frame.srcdoc = '<p>embedded</p>';
      const loaded = new Promise(resolve => frame.addEventListener('load', resolve, { once: true }));
      document.body.appendChild(frame);
      try {
        await loaded;
        const target = frame.contentWindow as Window;
        const received = new Promise<unknown>(resolve =>
          target.addEventListener('message', event => resolve(event.data), { once: true })
        );

        await ask(target, { timeoutMs: 20 });

        expect(await received).toEqual(expect.objectContaining({ kind: 'context-request' }));
      } finally {
        frame.remove();
      }
    });

    it('uses an unguessable request id, so a response cannot be forged by guessing it', async () => {
      const target = answering(pageContext);

      await ask(target);
      const first = (target.postMessage.mock.lastCall[0] as ClrContextFrameRequest).requestId;
      await ask(target);
      const second = (target.postMessage.mock.lastCall[0] as ClrContextFrameRequest).requestId;

      expect(first).not.toBe(second);
      expect(first.length).toBeGreaterThanOrEqual(32);
      expect(first).not.toContain('clr-context');
    });

    it('ignores a response that did not come from the window it asked', async () => {
      // A sibling frame that guessed the id correctly, answering in the host's place.
      const target = answering({ ...pageContext, title: 'Forged by a sibling frame' }, { source: fakeWindow() });

      expect(await ask(target, { timeoutMs: 40 })).toBeNull();
    });

    // Without a hostOrigin, the origin the request was addressed to is still the one required.
    for (const hostOrigin of [window.location.origin, undefined]) {
      it(`ignores a response from the right window but the wrong origin, given hostOrigin ${hostOrigin}`, async () => {
        const target = answering(pageContext, { origin: 'https://evil.example' });

        expect(await ask(target, { hostOrigin, timeoutMs: 40 })).toBeNull();
      });
    }

    it('reads the host origin as an origin, whatever its case or trailing slash', async () => {
      const target = answering(pageContext);
      const hostOrigin = `${window.location.origin.toUpperCase()}/`;

      expect(await ask(target, { hostOrigin })).toEqual(pageContext);
      expect(target.postMessage).toHaveBeenCalledWith(expect.anything(), { targetOrigin: window.location.origin });
    });

    it('rejects a host origin that is not an origin', async () => {
      const target = answering(pageContext);

      await expect(ask(target, { hostOrigin: '/app' })).rejects.toThrow(/is not an origin/);
      expect(target.postMessage).not.toHaveBeenCalled();
    });

    it('resolves with null at once, warning, when the host answers with a context that does not match the schema', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      onTestFinished(() => warn.mockRestore());
      const broken = [
        undefined,
        '{"schemaVersion":',
        { ...pageContext, components: [{ type: 'button', script: 'alert(1)' }] },
      ];

      for (const context of broken) {
        // A timeout longer than the test's own: only an answer at once passes.
        expect(await ask(answering(context as ClrPageContext), { timeoutMs: 60000 })).toBeNull();
      }
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('does not match the schema'));
    });

    it('ignores responses for other requests until the right one arrives', async () => {
      const target = fakeWindow();
      target.postMessage.mockImplementation((message: ClrContextFrameRequest) => {
        setTimeout(() => {
          dispatchMessage({
            data: {
              protocol: CLR_CONTEXT_PROTOCOL,
              kind: 'context-response',
              requestId: 'some-other-request',
              context: { ...pageContext, title: 'Wrong response' },
            },
            source: target,
          });
          dispatchMessage({
            data: {
              protocol: CLR_CONTEXT_PROTOCOL,
              kind: 'context-response',
              requestId: message.requestId,
              context: pageContext,
            },
            source: target,
          });
        });
      });

      const context = await ask(target);

      expect(context?.title).toBe('Host page');
    });

    it('resolves with null when the host never answers', async () => {
      expect(await ask(fakeWindow(), { timeoutMs: 10 })).toBeNull();
    });

    it('rejects and stops listening when the request cannot be sent', async () => {
      const target = fakeWindow();
      target.postMessage.mockImplementation(() => {
        throw new DOMException('could not be cloned', 'DataCloneError');
      });
      const removeEventListener = vi.spyOn(window, 'removeEventListener');
      const clearTimer = vi.spyOn(window, 'clearTimeout');

      await expect(ask(target, { timeoutMs: 60_000 })).rejects.toThrow(/could not be cloned/);

      expect(removeEventListener).toHaveBeenCalledWith('message', expect.any(Function));
      expect(clearTimer).toHaveBeenCalled();
    });

    describe('with a timeout that is not a usable delay', () => {
      let delays: unknown[];

      beforeEach(() => {
        delays = [];
        const realSetTimeout = window.setTimeout.bind(window);
        // Recorded, then run at once, so each request settles within its test.
        vi.spyOn(window, 'setTimeout').mockImplementation(((handler: () => void, delay?: number) => {
          delays.push(delay);
          return realSetTimeout(handler);
        }) as typeof window.setTimeout);
      });

      for (const timeoutMs of [Number.NaN, -1, 0, Number.POSITIVE_INFINITY]) {
        it(`waits the default time rather than giving up at once, given ${timeoutMs}`, async () => {
          expect(await ask(fakeWindow(), { timeoutMs })).toBeNull();
          expect(delays).toEqual([2000]);
        });
      }

      it('waits as long as a timer can for a timeout longer than that, rather than firing at once', async () => {
        await ask(fakeWindow(), { timeoutMs: 2 ** 31 });

        expect(delays).toEqual([2 ** 31 - 1]);
      });
    });

    it('resolves with null when there is no separate host window', async () => {
      expect(await ask(window)).toBeNull();
    });

    it('asks another window at its own origin, not the origin of the page embedding this one', async () => {
      const target = fakeWindow(window, 'https://other.example');

      await ask(target, { timeoutMs: 10 });

      expect(target.postMessage.mock.lastCall[1]).toEqual({ targetOrigin: 'https://other.example' });
    });

    it('rejects asking another window whose origin it cannot read without a hostOrigin', async () => {
      const target = fakeWindow(window, null);

      await expect(ask(target)).rejects.toThrow(/needs a hostOrigin/);
      expect(target.postMessage).not.toHaveBeenCalled();
    });

    describe('without a hostOrigin, in development', () => {
      let warn: Mock;

      beforeEach(() => {
        resetNoHostOriginWarning();
        warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        vi.spyOn(window, 'parent', 'get').mockReturnValue(fakeWindow());
      });

      afterEach(() => resetNoHostOriginWarning());

      it('warns once that whichever page embeds the frame is trusted to answer', async () => {
        await clrRequestHostContext({ timeoutMs: 10 });
        await clrRequestHostContext({ timeoutMs: 10 });

        expect(warn).toHaveBeenCalledTimes(1);
        expect(String(warn.mock.lastCall[0])).toContain('no hostOrigin');
      });

      it('does not warn when a hostOrigin is given', async () => {
        await clrRequestHostContext({ hostOrigin: window.location.origin, timeoutMs: 10 });

        expect(warn).not.toHaveBeenCalled();
      });
    });
  });
});
