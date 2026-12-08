/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ClarityModule } from '@clr/angular';

import { ClrComponentContext, ClrContextSnapshotOptions } from '../interfaces/context.interface';
import { ResolvedSnapshotOptions, resolveSnapshotOptions } from '../snapshot-options';
import { ClrAnnotationReader } from './element-context';
import { ClrContextTreeResult, collectContextTreeWithin } from './walk';

/** Annotations a spec adds, kept as `ClrContextService` keeps them; cleared after each spec. */
const annotations = new Map<Element, ClrAnnotationReader>();
afterEach(() => annotations.clear());

function annotate(element: Element, read: ClrAnnotationReader): () => void {
  annotations.set(element, read);
  return () => void annotations.delete(element);
}

/** The walk, with the annotations the spec added. */
function walkPage(root: ParentNode, options: ResolvedSnapshotOptions): ClrContextTreeResult {
  return collectContextTreeWithin(root, options, annotations);
}

/** What the collector describes under `root`, without whether a budget ran out. */
function collectComponents(root: ParentNode, options?: ClrContextSnapshotOptions): ClrComponentContext[] {
  return walkPage(root, resolveSnapshotOptions(options)).components;
}

/** Several reportable parts of one component are nested under a wrapper, so search the whole tree. */
/** Every node under `contexts`, depth first. */
function descendantsOf(contexts: ClrComponentContext[] | undefined): ClrComponentContext[] {
  return (contexts ?? []).flatMap(context => [context, ...descendantsOf(context.children)]);
}

/** A grid's column names and the labels of its data rows, as the walk describes them. */
function gridShape(grid: ClrComponentContext | undefined): { columns: string[]; rows: string[] } {
  const nodes = descendantsOf(grid?.children);
  return {
    columns: nodes.filter(node => node.type === 'columnheader').map(node => node.label ?? ''),
    rows: nodes
      .filter(node => node.type === 'row' && !node.children?.some(cell => cell.type === 'columnheader'))
      .map(node => node.label ?? ''),
  };
}

function findContext(
  contexts: ClrComponentContext[],
  predicate: (context: ClrComponentContext) => boolean
): ClrComponentContext | undefined {
  for (const context of contexts) {
    if (predicate(context)) {
      return context;
    }
    const found = context.children && findContext(context.children, predicate);
    if (found) {
      return found;
    }
  }
  return undefined;
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <clr-alert clrAlertType="danger" [clrAlertClosable]="false" [clrAlertAppLevel]="true">
      <clr-alert-item>
        <span class="alert-text">Disk almost full</span>
      </clr-alert-item>
    </clr-alert>

    <clr-tabs>
      <clr-tab>
        <button clrTabLink>Details</button>
        <clr-tab-content *clrIfActive>Details content</clr-tab-content>
      </clr-tab>
      <clr-tab>
        <button clrTabLink>Settings</button>
        <clr-tab-content *clrIfActive>Settings content</clr-tab-content>
      </clr-tab>
    </clr-tabs>

    <clr-datagrid>
      <clr-dg-column [clrDgField]="'name'">Name</clr-dg-column>
      <clr-dg-column>Status</clr-dg-column>
      <clr-dg-row *clrDgItems="let item of items" [clrDgItem]="item">
        <clr-dg-cell>{{ item.name }}</clr-dg-cell>
        <clr-dg-cell>{{ item.status }}</clr-dg-cell>
      </clr-dg-row>
      <clr-dg-footer>{{ items.length }} items</clr-dg-footer>
    </clr-datagrid>

    <form clrForm aria-label="Account">
      <clr-input-container>
        <label>Username</label>
        <input clrInput required name="username" [(ngModel)]="username" />
      </clr-input-container>
      <clr-select-container>
        <label>Basic select</label>
        <select clrSelect name="options" [(ngModel)]="selectedOption">
          <option value="one">One</option>
          <option value="two">Two</option>
          <option value="three">Three</option>
        </select>
        <clr-control-helper>Helper Subtext</clr-control-helper>
      </clr-select-container>
    </form>

    <button type="button" class="btn btn-primary">Add user</button>
    <button type="button" class="btn" disabled>Retry sync</button>
    <a class="btn" href="/help">Help</a>

    <div hidden>
      <button type="button" class="btn">Hidden action</button>
    </div>

    <clr-modal [(clrModalOpen)]="modalOpen">
      <h3 class="modal-title">Confirm delete</h3>
      <div class="modal-body">Are you sure?</div>
      <div class="modal-footer">
        <button type="button" class="btn btn-danger">Delete</button>
      </div>
    </clr-modal>
  `,
  standalone: false,
})
class TestComponent {
  items = [
    { name: 'node-1', status: 'ok' },
    { name: 'node-2', status: 'down' },
  ];
  username = 'top-secret-value';
  selectedOption = 'two';
  modalOpen = false;
}

describe('DOM context collector - Clarity Angular components', () => {
  let fixture: ComponentFixture<TestComponent>;
  let root: HTMLElement;

  function contextOfType(type: string): ClrComponentContext | undefined {
    return findContext(collectComponents(root), context => context.type === type);
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ClarityModule, FormsModule, NoopAnimationsModule],
      declarations: [TestComponent],
    });
    fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();
    root = fixture.nativeElement;
  });

  afterEach(() => fixture.destroy());

  it('describes a datagrid as a grid, attributed to the component that renders it', () => {
    const grid = contextOfType('grid');

    expect(grid?.element).toBe('clr-datagrid');
    expect(gridShape(grid)).toEqual({ columns: ['Name', 'Status'], rows: ['node-1 ok', 'node-2 down'] });
  });

  it('leaves screen-reader guidance out of the column names', () => {
    // Clarity's resize hint lives in the accessibility tree on purpose; it is not a column name.
    expect(gridShape(contextOfType('grid')).columns.join()).not.toContain('left or right key');
  });

  it('does not describe a component that renders nothing and has nothing to publish right now', () => {
    const host = document.createElement('div');
    const closed = document.createElement('clr-closed-widget');
    host.appendChild(closed);
    document.body.appendChild(host);
    const teardown = annotate(closed, () => null);
    try {
      expect(collectComponents(host)).toEqual([]);
    } finally {
      teardown();
      host.remove();
    }
  });

  it('describes tabs and which one is active', () => {
    expect(contextOfType('tablist')?.children).toEqual([
      { type: 'tab', label: 'Details', state: { selected: true } },
      { type: 'tab', label: 'Settings', state: { selected: false } },
    ]);
  });

  it('describes a form field by its label, type and validation constraints', () => {
    const field = contextOfType('form')?.children?.[0];

    expect(field?.type).toBe('textbox');
    expect(field?.label).toBe('Username');
    expect(field?.state?.required).toBe(true);
  });

  it('describes a dropdown by its label and current choice', () => {
    const select = contextOfType('form')?.children?.find(child => child.element === 'clr-select-container');

    expect(select?.type).toBe('combobox');
    expect(select?.label).toBe('Basic select');
  });

  it('attaches the helper text to the field it describes', () => {
    const select = contextOfType('form')?.children?.find(child => child.element === 'clr-select-container');

    expect(select?.state?.description).toBe('Helper Subtext');
  });

  it('reports which choice is currently selected', async () => {
    // ngModel applies its value asynchronously, so wait for the select to settle.
    await fixture.whenStable();
    fixture.detectChanges();

    const select = collectComponents(root)
      .find(context => context.type === 'form')
      ?.children?.find(child => child.element === 'clr-select-container');

    // The option's text, as the user sees it, rather than its value attribute.
    expect(select?.state?.value).toBe('Two');
  });

  it('reports what the user typed, which is part of what the page is showing', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    expect(JSON.stringify(collectComponents(root))).toContain('top-secret-value');
  });

  it('does not describe a closed modal', () => {
    expect(contextOfType('dialog')).toBeUndefined();
  });

  it('describes an open modal as a dialog, with its title and its buttons', () => {
    fixture.componentInstance.modalOpen = true;
    fixture.detectChanges();

    const dialog = contextOfType('dialog');

    expect(dialog?.element).toBe('clr-modal');
    expect(dialog?.label).toBe('Confirm delete');
    expect(dialog?.state?.modal).toBe(true);
    expect(dialog?.children?.map(child => child.label)).toContain('Delete');
  });

  it('describes the sorted column once the user sorts', () => {
    (root.querySelector('.datagrid-column-title') as HTMLButtonElement).click();
    fixture.detectChanges();

    const name = descendantsOf(contextOfType('grid')?.children).find(
      node => node.type === 'columnheader' && node.label === 'Name'
    );
    expect(name?.state?.sort).toBe('ascending');
  });

  it('carries the text of an element that has nothing but its content to offer', () => {
    expect(findContext(collectComponents(root), context => context.element === 'clr-dg-footer')?.label).toBe('2 items');
  });
});

describe('DOM context collector - equivalence across rendering surfaces', () => {
  let fixture: ComponentFixture<TestComponent>;
  let cssOnly: HTMLElement;
  let plainHtml: HTMLElement;

  /** The claim under test is about what is described, not which element rendered it. */
  function shapeOf(root: ParentNode): unknown {
    const grid = findContext(collectComponents(root), context => context.type === 'grid');
    return { type: grid?.type, ...gridShape(grid) };
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ClarityModule, FormsModule, NoopAnimationsModule],
      declarations: [TestComponent],
    });
    fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    // The same grid as @clr/ui CSS-only markup: no components, just classes and roles.
    cssOnly = document.createElement('div');
    cssOnly.innerHTML = `
      <div role="grid" class="datagrid">
        <div role="rowgroup" class="datagrid-header">
          <div role="row"><div role="columnheader">Name</div><div role="columnheader">Status</div></div>
        </div>
        <div role="rowgroup">
          <div role="row"><div role="gridcell">node-1</div><div role="gridcell">ok</div></div>
          <div role="row"><div role="gridcell">node-2</div><div role="gridcell">down</div></div>
        </div>
      </div>
    `;
    document.body.appendChild(cssOnly);

    // And as plain semantic HTML, with no Clarity anywhere.
    plainHtml = document.createElement('div');
    plainHtml.innerHTML = `
      <table role="grid">
        <thead>
          <tr><th>Name</th><th>Status</th></tr>
        </thead>
        <tbody>
          <tr><td>node-1</td><td>ok</td></tr>
          <tr><td>node-2</td><td>down</td></tr>
        </tbody>
      </table>
    `;
    document.body.appendChild(plainHtml);
  });

  afterEach(() => {
    fixture.destroy();
    cssOnly.remove();
    plainHtml.remove();
  });

  it('describes a Clarity component, CSS-only markup and plain HTML identically', () => {
    const expected = { type: 'grid', columns: ['Name', 'Status'], rows: ['node-1 ok', 'node-2 down'] };

    expect(shapeOf(fixture.nativeElement)).toEqual(expected);
    expect(shapeOf(cssOnly)).toEqual(expected);
    expect(shapeOf(plainHtml)).toEqual(expected);
  });

  it('distinguishes the surfaces only by which element rendered them', () => {
    const gridOf = (root: ParentNode) => findContext(collectComponents(root), context => context.type === 'grid');

    expect(gridOf(fixture.nativeElement)?.element).toBe('clr-datagrid');
    expect(gridOf(cssOnly)?.element).toBeUndefined();
    expect(gridOf(plainHtml)?.element).toBeUndefined();
  });
});

describe('DOM context collector - controls nested inside content leaves', () => {
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement('div');
    document.body.appendChild(root);
  });

  afterEach(() => root.remove());

  it('reports a button nested inside a heading, the exact shape of the combobox demo page', () => {
    // A section title paired with an unrelated action: the button must still be reported.
    root.innerHTML = '<h2>Combobox <button class="btn btn-sm btn-primary">Toggle Disabled</button></h2>';

    const heading = collectComponents(root).find(c => c.type === 'heading');
    const button = heading?.children?.find(c => c.type === 'button');

    expect(heading?.label).toBe('Combobox Toggle Disabled');
    expect(button?.label).toBe('Toggle Disabled');
  });
});

describe('DOM context collector - hand-authored markup', () => {
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement('div');
    document.body.appendChild(root);
  });

  afterEach(() => root.remove());

  it('reports nothing for elements that currently render no content', () => {
    root.innerHTML = '<div class="card"></div><span></span>';

    expect(collectComponents(root)).toEqual([]);
  });

  it('describes a native dialog and a details element from their own semantics', () => {
    root.innerHTML = `
      <dialog open aria-label="Native dialog"></dialog>
      <details open><summary>More</summary>body</details>
    `;
    const contexts = collectComponents(root);

    expect(contexts.find(c => c.type === 'dialog')?.state?.open).toBe(true);
    expect(contexts.find(c => c.type === 'group')?.state?.open).toBe(true);
  });

  it('reports a field as invalid when the markup says so', () => {
    root.innerHTML = '<label for="h">Host</label><input id="h" aria-invalid="true" required disabled />';
    const field = collectComponents(root).find(c => c.type === 'textbox');

    expect(field?.state).toEqual({ invalid: true, disabled: true, required: true, value: '' });
  });

  it('attaches a validation message to the field, so an agent learns why it is invalid', () => {
    root.innerHTML = `
      <label for="h">Host</label>
      <input id="h" aria-invalid="true" aria-describedby="h-err" />
      <span id="h-err">Name is already taken</span>
    `;
    const field = collectComponents(root).find(c => c.type === 'textbox');

    expect(field?.state?.invalid).toBe(true);
    expect(field?.state?.description).toBe('Name is already taken');
  });

  it('never puts a password or a marked field into a snapshot, however values were asked for', () => {
    root.innerHTML = `
      <label for="p">Password</label><input id="p" type="password" value="hunter2" />
      <label for="t">API token</label><input id="t" data-clr-context-redact value="tok_live_abc123" />
      <label for="h">Host</label><input id="h" value="esx-prod-04" />
    `;
    const json = JSON.stringify(collectComponents(root));

    expect(json).not.toContain('hunter2');
    expect(json).not.toContain('tok_live_abc123');
    expect(json).toContain('esx-prod-04');
  });

  it('collects control values', () => {
    root.innerHTML = '<label for="h">Host name</label><input id="h" name="hostName" value="esx-prod-04" />';

    expect(JSON.stringify(collectComponents(root))).toContain('esx-prod-04');
  });

  it('never describes elements inside ignore-marked regions', () => {
    root.innerHTML = `
      <div data-clr-context-ignore>
        <div role="dialog" aria-label="Chat panel"></div>
        <button type="button">Panel action</button>
      </div>
      <div role="grid" aria-label="Page grid"></div>
    `;
    const contexts = collectComponents(root);

    // Ignored means ignored end to end: neither the dialog nor its button contributes
    // anything, at the top level or nested inside anything else.
    expect(contexts.map(context => context.label)).toEqual(['Page grid']);
  });

  it('describes only as many levels as depth allows', () => {
    root.innerHTML = '<nav aria-label="Main"><a href="/">Home</a></nav>';

    expect(collectComponents(root, { depth: 1 })).toEqual([{ type: 'navigation', label: 'Main' }]);
  });

  it('truncates long text to 100 characters', () => {
    root.innerHTML = `<button>${'x'.repeat(200)}</button>`;

    expect(collectComponents(root)[0].label?.length).toBe(100);
  });
});

describe('DOM context collector - annotated context', () => {
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement('div');
    document.body.appendChild(root);
  });

  afterEach(() => root.remove());

  it('merges what a component publishes over what the DOM shows', () => {
    root.innerHTML = '<clr-fake-widget aria-label="DOM label">content</clr-fake-widget>';
    annotate(root.querySelector('clr-fake-widget') as Element, () => ({
      label: 'Component label',
      state: { options: ['a', 'b', 'c'], loaded: true },
    }));

    const widget = collectComponents(root)[0];

    expect(widget.label).toBe('Component label');
    expect(widget.state?.loaded).toBe(true);
    expect(widget.state?.options).toEqual(['a', 'b', 'c']);
  });

  it('lets a publisher supply the options a closed popover does not render', () => {
    root.innerHTML = '<label for="f">Fruit</label><fake-combobox><input id="f" role="combobox" /></fake-combobox>';
    annotate(root.querySelector('fake-combobox') as Element, () => ({
      state: { options: ['Apple', 'Pear'], value: 'Apple' },
    }));

    const combobox = collectComponents(root).find(c => c.type === 'combobox');

    expect(combobox?.label).toBe('Fruit');
    expect(combobox?.state?.options).toEqual(['Apple', 'Pear']);
    expect(combobox?.state?.value).toBe('Apple');
  });

  it('treats a publisher that throws as having nothing to add', () => {
    root.innerHTML = '<clr-fake-widget aria-label="DOM label">content</clr-fake-widget>';
    annotate(root.querySelector('clr-fake-widget') as Element, () => {
      throw new Error('broken publisher');
    });

    expect(collectComponents(root)).toEqual([
      {
        type: 'generic',
        element: 'clr-fake-widget',
        label: 'DOM label',
        children: [{ type: 'text', label: 'content' }],
      },
    ]);
  });

  it('drops a key a node does not have, such as a ref a publisher made up', () => {
    root.innerHTML = '<clr-fake-widget aria-label="Widget">content</clr-fake-widget>';
    annotate(
      root.querySelector('clr-fake-widget') as Element,
      () =>
        ({
          label: 'Widget',
          ref: 'e-forged',
          children: [{ type: 'button', label: 'Delete', ref: 'e-other' }],
        }) as never
    );

    const json = JSON.stringify(collectComponents(root));

    expect(json).toContain('Delete');
    expect(json).not.toContain('e-forged');
    expect(json).not.toContain('e-other');
  });

  it('reduces published children to plain data, with string type and label only', () => {
    root.innerHTML = '<clr-fake-widget aria-label="Widget">content</clr-fake-widget>';
    const host = root.querySelector('clr-fake-widget') as Element;
    const circular: Record<string, unknown> = {};
    circular['self'] = circular;
    annotate(
      host,
      () =>
        ({
          label: 'Widget',
          children: [
            { type: 'option', label: 'A', state: { node: host, fn: () => 1, circular, name: 'x'.repeat(500) } },
            { type: 42, label: 'no type' } as never,
            { type: 'option', label: { nested: true } } as never,
          ],
          extra: circular,
        }) as never
    );

    const widget = collectComponents(root)[0];

    expect(() => JSON.stringify(widget)).not.toThrow();
    expect(widget.children?.length).toBe(2);
    expect(widget.children?.[0].state?.['node']).toBeUndefined();
    expect(widget.children?.[0].state?.['fn']).toBeUndefined();
    expect((widget.children?.[0].state?.['name'] as string).length).toBeLessThanOrEqual(100);
    expect(widget.children?.[1].label).toBeUndefined();
    expect('extra' in widget).toBe(false);
  });

  it('holds published labels and strings to the text budget', () => {
    root.innerHTML = '<clr-fake-widget aria-label="Widget">content</clr-fake-widget>';
    annotate(root.querySelector('clr-fake-widget') as Element, () => ({
      label: 'L'.repeat(300),
      state: { rows: ['R'.repeat(300)] },
    }));

    const widget = collectComponents(root)[0];

    expect((widget.label as string).length).toBeLessThanOrEqual(100);
    expect((widget.state?.['rows'] as string[])[0].length).toBeLessThanOrEqual(100);
  });

  it('keeps a publisher from breaking the snapshot with state that cannot be serialised', () => {
    root.innerHTML = '<clr-fake-widget aria-label="Widget">content</clr-fake-widget>';
    const circular: Record<string, unknown> = { name: 'loop' };
    circular['self'] = circular;
    annotate(root.querySelector('clr-fake-widget') as Element, () => ({
      state: { model: circular, count: 2 },
    }));

    const widget = collectComponents(root)[0];

    expect(() => JSON.stringify(widget)).not.toThrow();
    expect(widget.state?.['count']).toBe(2);
  });

  it('leaves out a component that publishes an excluded role, and one whose content was excluded', () => {
    root.innerHTML =
      '<fake-combobox><input role="combobox" aria-label="Fruit" /></fake-combobox>' +
      '<fake-grid><div role="grid" aria-label="Hosts"><div role="row"><div role="gridcell">secret-host-01</div></div></div></fake-grid>';
    annotate(root.querySelector('fake-combobox') as Element, () => ({
      type: 'combobox',
      state: { options: ['Apple', 'Pear'] },
    }));
    annotate(root.querySelector('fake-grid') as Element, () => ({ state: { totalRows: 2 } }));

    const json = JSON.stringify(collectComponents(root, { excludeTypes: ['grid', 'combobox'] }));

    expect(json).not.toContain('combobox');
    expect(json).not.toContain('Apple');
    expect(json).not.toContain('secret-host-01');
  });

  it('publishes nothing but the redaction from inside a redacted region', () => {
    root.innerHTML =
      '<div data-clr-context-redact><clr-fake-widget aria-label="Payment card">content</clr-fake-widget></div>';
    annotate(root.querySelector('clr-fake-widget') as Element, () => ({
      label: 'Visa ending 4111',
      state: { value: '4111 1111 1111 1111', options: ['4111 1111 1111 1111'] },
    }));

    const json = JSON.stringify(collectComponents(root));

    expect(json).not.toContain('4111');
    expect(json).toContain('"redacted":true');
  });
});
