/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { jsonSafe } from './json-safe';

describe('jsonSafe', () => {
  it('copies an own __proto__ key as data, leaving the result a plain object', () => {
    const parsed = JSON.parse('{"__proto__": {"polluted": true}, "name": "Ada"}');

    const safe = jsonSafe(parsed) as Record<string, unknown>;

    expect(Object.getPrototypeOf(safe)).toBe(Object.prototype);
    expect(Object.keys(safe)).toEqual(['__proto__', 'name']);
    expect(JSON.stringify(safe)).toBe('{"__proto__":{"polluted":true},"name":"Ada"}');
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
  });

  it('drops functions and class instances, at any depth', () => {
    expect(jsonSafe({ a: 1, f: () => 1, d: new Date(0), deep: { deeper: { deepest: 1 } } })).toEqual({
      a: 1,
      deep: { deeper: { deepest: 1 } },
    });
  });

  it('keeps empty arrays and objects only when asked', () => {
    expect(jsonSafe({ list: [], map: {}, n: 0 })).toEqual({ n: 0 });
    expect(jsonSafe({ list: [], map: {}, n: 0 }, true)).toEqual({ list: [], map: {}, n: 0 });
  });

  it('cuts strings to the limit, and keeps whole lists', () => {
    const limits = { maxTextLength: 5 };

    expect(jsonSafe({ text: 'abcdefgh', list: [1, 2, 3, 4] }, false, limits)).toEqual({
      text: 'abcd…',
      list: [1, 2, 3, 4],
    });
  });

  it('keeps plain objects from another window and without a prototype', () => {
    const frame = document.createElement('iframe');
    document.body.appendChild(frame);
    try {
      const foreign = new (frame.contentWindow as Window & typeof globalThis).Object() as Record<string, unknown>;
      foreign['id'] = 7;
      const bare = Object.assign(Object.create(null), { id: 8 });

      expect(jsonSafe({ foreign, bare })).toEqual({ foreign: { id: 7 }, bare: { id: 8 } });
    } finally {
      frame.remove();
    }
  });
});
