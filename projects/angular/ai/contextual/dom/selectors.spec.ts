/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { usableSelectors } from './selectors';

describe('usableSelectors', () => {
  it('joins the selectors the document accepts and drops the rest, one by one', () => {
    expect(usableSelectors(document, ['header', '[[[', '.secret', ''])).toBe('header, .secret');
  });

  it('is empty when no selector is usable', () => {
    expect(usableSelectors(document, [])).toBe('');
    expect(usableSelectors(document, ['[[[', '  '])).toBe('');
  });

  it('drops a selector left open, which would otherwise swallow every selector after it', () => {
    const open = ['a[title="x', "a[title='x", 'a[title', '.a:not(.b', 'a\\', 'a /*'];
    for (const selector of open) {
      expect(usableSelectors(document, [selector, '.secret']), selector).toBe('.secret');
    }
    expect(usableSelectors(document, ['[data-x="a,b"]', ':is(.a, .b)'])).toBe('[data-x="a,b"], :is(.a, .b)');
  });

  it('checks against an element as well as a document', () => {
    expect(usableSelectors(document.createElement('div'), ['li', ':not('])).toBe('li');
  });

  it('checks the syntax without searching the page', () => {
    const search = vi.spyOn(document, 'querySelector');

    expect(usableSelectors(document, ['header', '.secret'])).toBe('header, .secret');
    expect(search).not.toHaveBeenCalled();
  });
});
