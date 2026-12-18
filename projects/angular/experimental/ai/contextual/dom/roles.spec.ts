/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { resolveRole, roleCandidateSelector } from './roles';
import { NAME_FROM_CONTENTS, PRESENTATIONAL_ROLES, TERMINAL_ROLES } from './tables/roles';

describe('resolveRole', () => {
  function roleOf(html: string): string | null {
    const container = document.createElement('div');
    container.innerHTML = html;
    return resolveRole(container.firstElementChild as HTMLElement);
  }

  it('resolves a text field with a list of suggestions to a combobox', () => {
    expect(roleOf('<input list="tiers" />')).toBe('combobox');
    expect(roleOf('<input type="email" list="tiers" />')).toBe('combobox');
    expect(roleOf('<input type="number" list="tiers" />')).toBe('spinbutton');
  });

  it('does not take a token longer than any ARIA role for a role', () => {
    expect(roleOf(`<nav role="${'x'.repeat(5000)}"></nav>`)).toBe('navigation');
  });

  it('takes the first recognised role token, in any case', () => {
    expect(roleOf('<div role="Button"></div>')).toBe('button');
    expect(roleOf('<div role="fancy-widget switch checkbox"></div>')).toBe('switch');
    expect(roleOf('<div role="doc-endnotes"></div>')).toBe('doc-endnotes');
  });

  it('falls back to the implicit role when no role token is recognised', () => {
    expect(roleOf('<nav role="fancy-widget"></nav>')).toBe('navigation');
    expect(roleOf('<div role="fancy-widget"></div>')).toBeNull();
  });

  it('prefers an explicit role over the implicit one', () => {
    expect(roleOf('<table role="presentation"></table>')).toBe('presentation');
  });

  it('resolves the implicit role of a semantic element', () => {
    expect(roleOf('<nav></nav>')).toBe('navigation');
  });

  it('resolves an input to a role based on its type', () => {
    expect(roleOf('<input type="checkbox" />')).toBe('checkbox');
  });

  it('treats a type-less input as a textbox', () => {
    expect(roleOf('<input />')).toBe('textbox');
  });

  it('gives an anchor the link role only when it is navigable', () => {
    expect(roleOf('<a href="/x">x</a>')).toBe('link');
    expect(roleOf('<a>x</a>')).toBeNull();
  });

  it('gives a section the region role only when it is named', () => {
    expect(roleOf('<section aria-label="Rules"></section>')).toBe('region');
    expect(roleOf('<section></section>')).toBeNull();
  });

  it('has no role for a plain container', () => {
    expect(roleOf('<div></div>')).toBeNull();
  });

  it('resolves a custom element to no implicit role', () => {
    expect(roleOf('<clr-datagrid></clr-datagrid>')).toBeNull();
  });
});

describe('TERMINAL_ROLES', () => {
  it('ends the walk at a single control, where nothing inside has independent semantics', () => {
    expect(TERMINAL_ROLES.has('button')).toBe(true);
    expect(TERMINAL_ROLES.has('link')).toBe(true);
    expect(TERMINAL_ROLES.has('checkbox')).toBe(true);
  });

  it('walks into containers', () => {
    expect(TERMINAL_ROLES.has('dialog')).toBe(false);
    expect(TERMINAL_ROLES.has('region')).toBe(false);
  });

  it('walks into a row, which names itself from its cells', () => {
    expect(NAME_FROM_CONTENTS.has('row')).toBe(true);
    expect(TERMINAL_ROLES.has('row')).toBe(false);
  });

  it('walks into a heading, an alert or a status, which may hold a separate control', () => {
    expect(TERMINAL_ROLES.has('heading')).toBe(false);
    expect(TERMINAL_ROLES.has('alert')).toBe(false);
    expect(TERMINAL_ROLES.has('status')).toBe(false);
  });
});

describe('PRESENTATIONAL_ROLES', () => {
  it('recognises both spellings of the presentational role', () => {
    expect(PRESENTATIONAL_ROLES.has('presentation')).toBe(true);
    expect(PRESENTATIONAL_ROLES.has('none')).toBe(true);
  });

  it('does not treat a real role as presentational', () => {
    expect(PRESENTATIONAL_ROLES.has('grid')).toBe(false);
  });
});

describe('NAME_FROM_CONTENTS', () => {
  it('lets a single control take its name from its own text', () => {
    expect(NAME_FROM_CONTENTS.has('button')).toBe(true);
  });

  it('lets a table cell and a list item take their name from their text', () => {
    expect(NAME_FROM_CONTENTS.has('columnheader')).toBe(true);
    expect(NAME_FROM_CONTENTS.has('cell')).toBe(true);
    expect(NAME_FROM_CONTENTS.has('listitem')).toBe(true);
  });

  it('lets an alert take its message as its name', () => {
    expect(NAME_FROM_CONTENTS.has('alert')).toBe(true);
    expect(NAME_FROM_CONTENTS.has('status')).toBe(true);
  });

  it('does not let a container take its name from its subtree', () => {
    expect(NAME_FROM_CONTENTS.has('region')).toBe(false);
    expect(NAME_FROM_CONTENTS.has('form')).toBe(false);
    expect(NAME_FROM_CONTENTS.has('grid')).toBe(false);
  });
});

describe('resolveRole, beyond HTML-AAM where an agent needs it', () => {
  function roleOf(html: string, selector = '*'): string | null {
    const host = document.createElement('div');
    host.innerHTML = html;
    return resolveRole(host.querySelector(selector) as Element);
  }

  it('describes a password field as a textbox, so it does not vanish when unlabeled', () => {
    expect(roleOf('<input type="password" />')).toBe('textbox');
  });

  it('describes a file input as the button that opens the picker', () => {
    expect(roleOf('<input type="file" />')).toBe('button');
  });

  it('still gives a hidden input no role', () => {
    expect(roleOf('<input type="hidden" />')).toBeNull();
  });

  it('recognises a row header by its scope', () => {
    expect(roleOf('<table><tr><th scope="row">a</th></tr></table>', 'th')).toBe('rowheader');
    expect(roleOf('<table><tr><th>a</th></tr></table>', 'th')).toBe('columnheader');
  });

  it('treats a page-level header or footer as a landmark, and one inside a section as its header or footer', () => {
    expect(roleOf('<header>top</header>', 'header')).toBe('banner');
    expect(roleOf('<article><footer>meta</footer></article>', 'footer')).toBe('sectionfooter');
    expect(roleOf('<section><header>meta</header></section>', 'header')).toBe('sectionheader');
  });

  it('gives a section, form or nested aside its landmark role only when it is named', () => {
    expect(roleOf('<section>a</section>', 'section')).toBeNull();
    expect(roleOf('<section aria-label="Hosts">a</section>', 'section')).toBe('region');
    expect(roleOf('<form>a</form>', 'form')).toBeNull();
    expect(roleOf('<form aria-label="Filters">a</form>', 'form')).toBe('form');
    expect(roleOf('<aside>a</aside>', 'aside')).toBe('complementary');
    expect(roleOf('<main><aside>a</aside></main>', 'aside')).toBe('complementary');
    expect(roleOf('<article><aside>a</aside></article>', 'aside')).toBeNull();
    expect(roleOf('<article><aside aria-label="Notes">a</aside></article>', 'aside')).toBe('complementary');
  });

  it('maps the deprecated directory role to list, and a paragraph to paragraph', () => {
    expect(roleOf('<div role="directory">a</div>', 'div')).toBe('list');
    expect(roleOf('<p>a</p>', 'p')).toBe('paragraph');
  });
});

describe('roleCandidateSelector', () => {
  const html = `
    <div role="grid"></div><table></table><nav></nav><input type="checkbox" /><select></select>
    <a href="/x">x</a><a>placeholder</a><th></th><header></header><div contenteditable="true"></div><span></span>
    <input type="email" list="suggestions" />`;

  function candidates(roles: string[]): Element[] {
    const container = document.createElement('div');
    container.innerHTML = html;
    const selector = roleCandidateSelector(new Set(roles));
    return selector ? Array.from(container.querySelectorAll(selector)) : [];
  }

  it('matches nothing for no roles', () => {
    expect(candidates([])).toEqual([]);
  });

  it('matches every element that resolves to one of the roles, and few that do not', () => {
    for (const roles of [
      ['grid'],
      ['table'],
      ['navigation'],
      ['checkbox'],
      ['combobox'],
      ['link'],
      ['columnheader'],
      ['banner'],
      ['textbox'],
    ]) {
      const container = document.createElement('div');
      container.innerHTML = html;
      const expected = Array.from(container.querySelectorAll('*')).filter(element =>
        roles.includes(resolveRole(element) ?? '')
      );
      const found = candidates(roles).map(element => element.outerHTML);
      expected.forEach(element => expect(found).withContext(roles[0]).toContain(element.outerHTML));
    }
    // A plain span can carry none of these roles and is never looked at.
    expect(candidates(['table']).some(element => element.tagName === 'SPAN')).toBe(false);
  });
});
