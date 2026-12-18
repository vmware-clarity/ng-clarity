/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, signal, Type, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ClrCommonStringsService } from '@clr/angular/utils';
import { Subject } from 'rxjs';

import { ClrDatagrid } from './datagrid';
import { ClrDatagridColumn } from './datagrid-column';
import { ClrDatagridDetail } from './datagrid-detail';
import { ClrDatagridFilter } from './datagrid-filter';
import { ClrDatagridPageSize } from './datagrid-page-size';
import { ClrDatagridPagination } from './datagrid-pagination';
import { ClrDatagridRow } from './datagrid-row';
import { ClrDatagridModule } from './datagrid.module';
import { ClrDatagridFilterInterface } from './interfaces/filter.interface';

/*
 * The datagrid components are OnPush. Everything they render of the datagrid's state has to reach them when the
 * application changes it from outside the datagrid, after they were checked.
 *
 * Every case runs with two hosts:
 * - an OnPush host whose state is in signals, as in an OnPush or zoneless application;
 * - an Eager host whose state is in plain fields and that is checked once after each change, which is what a
 *   Zone.js application does after a timer or a request.
 */

interface Item {
  name: string;
}

class NameFilter implements ClrDatagridFilterInterface<Item> {
  readonly changes = new Subject<void>();
  query = '';

  isActive() {
    return !!this.query;
  }

  accepts(item: Item) {
    return item.name.includes(this.query);
  }

  search(query: string) {
    this.query = query;
    this.changes.next();
  }
}

const ITEMS: Item[] = [{ name: 'a1' }, { name: 'b1' }, { name: 'a2' }];

/** Reads a field of the host: `name()` in the signal host, `name` in the plain one. */
type Read = (name: string) => string;

const gridTemplate = (read: Read) => `
  <clr-datagrid [clrDgLoading]="${read('loading')}" [(clrDgSelected)]="selected" clrDgSelectionType="multi">
    <clr-dg-column>
      Name
      <clr-dg-filter [clrDgFilter]="filter">Filter</clr-dg-filter>
    </clr-dg-column>
    <clr-dg-row *clrDgItems="let item of ${read('items')}" [clrDgItem]="item" [clrDgSelectable]="item !== ${read('locked')}">
      <clr-dg-cell>{{ item.name }}</clr-dg-cell>
    </clr-dg-row>
    <ng-template [(clrIfDetail)]="detail" let-detail>
      <clr-dg-detail>
        @if (${read('detailHeader')}) {
          <clr-dg-detail-header>Header of {{ detail.name }}</clr-dg-detail-header>
        }
        <clr-dg-detail-body>Pane of {{ detail.name }}</clr-dg-detail-body>
      </clr-dg-detail>
    </ng-template>
    @if (${read('customPlaceholder')}) {
      <clr-dg-placeholder>Nothing found</clr-dg-placeholder>
    }
    <clr-dg-footer>
      <clr-dg-pagination [clrDgPageSize]="${read('pageSize')}" [(clrDgPage)]="page">
        @if (${read('pageSizes')}) {
          <clr-dg-page-size [clrPageSizeOptions]="[2, 5]">Per page</clr-dg-page-size>
        }
      </clr-dg-pagination>
    </clr-dg-footer>
  </clr-datagrid>
`;

interface Host {
  filter: NameFilter;
  set(name: keyof HostState, value: unknown): void;
  get<K extends keyof HostState>(name: K): HostState[K];
}

interface HostState {
  items: Item[];
  loading: boolean;
  selected: Item[];
  page: number;
  pageSize: number;
  pageSizes: boolean;
  detail: Item | null;
  detailHeader: boolean;
  customPlaceholder: boolean;
  locked: Item | null;
}

const initialState = (): HostState => ({
  items: ITEMS,
  loading: false,
  selected: [],
  page: 1,
  pageSize: 10,
  pageSizes: false,
  detail: null,
  detailHeader: false,
  customPlaceholder: false,
  locked: null,
});

@Component({
  template: gridTemplate(name => `${name}()`),
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
class SignalHost implements Host {
  readonly filter = new NameFilter();
  readonly items = signal(ITEMS);
  readonly loading = signal(false);
  readonly selected = signal<Item[]>([]);
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly pageSizes = signal(false);
  readonly detail = signal<Item | null>(null);
  readonly detailHeader = signal(false);
  readonly customPlaceholder = signal(false);
  readonly locked = signal<Item | null>(null);

  set(name: keyof HostState, value: unknown) {
    (this[name] as WritableSignal<unknown>).set(value);
  }

  get<K extends keyof HostState>(name: K): HostState[K] {
    return (this[name] as WritableSignal<HostState[K]>)();
  }
}

@Component({
  template: gridTemplate(name => name),
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class PlainHost implements Host {
  readonly filter = new NameFilter();
  state = initialState();

  // The template reads the state as plain fields.
  get items() {
    return this.state.items;
  }
  get loading() {
    return this.state.loading;
  }
  get selected() {
    return this.state.selected;
  }
  set selected(value: Item[]) {
    this.state.selected = value;
  }
  get page() {
    return this.state.page;
  }
  set page(value: number) {
    this.state.page = value;
  }
  get pageSize() {
    return this.state.pageSize;
  }
  get pageSizes() {
    return this.state.pageSizes;
  }
  get detail() {
    return this.state.detail;
  }
  set detail(value: Item | null) {
    this.state.detail = value;
  }
  get detailHeader() {
    return this.state.detailHeader;
  }
  get customPlaceholder() {
    return this.state.customPlaceholder;
  }
  get locked() {
    return this.state.locked;
  }

  set(name: keyof HostState, value: unknown) {
    (this.state as unknown as Record<string, unknown>)[name] = value;
  }

  get<K extends keyof HostState>(name: K): HostState[K] {
    return this.state[name];
  }
}

const hosts: [string, Type<Host>][] = [
  ['OnPush host with signals', SignalHost],
  ['Eager host with plain fields, checked like a Zone.js app', PlainHost],
];

hosts.forEach(([description, hostType]) => {
  describe(`ClrDatagrid OnPush (${description})`, () => {
    let fixture: ComponentFixture<Host>;
    let host: Host;

    /** The application changes its state after the datagrid was checked, e.g. when a request comes back. */
    async function change(update: () => void) {
      await Promise.resolve();
      update();
      if (hostType === PlainHost) {
        // Zone.js checks every Eager view after the task that changed the fields, as from a markForCheck() at the
        // root. The OnPush views of the datagrid are only checked if they were told of the change.
        fixture.changeDetectorRef.markForCheck();
      }
      await fixture.whenStable();
    }

    function query<E extends Element = HTMLElement>(selector: string): E | null {
      return fixture.nativeElement.querySelector(selector);
    }

    function queryAll(selector: string): HTMLElement[] {
      return Array.from(fixture.nativeElement.querySelectorAll(selector));
    }

    const rows = () => queryAll('.datagrid-rows .datagrid-row-master');
    const rowNames = () => rows().map(row => row.querySelector('clr-dg-cell')!.textContent!.trim());
    const rowCheckboxes = () => queryAll('.datagrid-rows .datagrid-select input') as HTMLInputElement[];

    beforeEach(async () => {
      TestBed.configureTestingModule({ declarations: [hostType], imports: [ClrDatagridModule] });
      fixture = TestBed.createComponent(hostType);
      host = fixture.componentInstance;
      await fixture.whenStable();
    });

    afterEach(() => {
      fixture.destroy();
    });

    it('renders items that come in later, and the empty placeholder when there are none', async () => {
      expect(rows().length).toBe(3);
      expect(query('.datagrid-placeholder.datagrid-empty')).toBeNull();

      await change(() => host.set('items', []));
      expect(rows().length).toBe(0);
      expect(query('.datagrid-placeholder.datagrid-empty')).not.toBeNull();

      await change(() => host.set('items', [{ name: 'c1' }]));
      expect(rowNames()).toEqual(['c1']);
      expect(query('.datagrid-placeholder.datagrid-empty')).toBeNull();
    });

    it('shows the loading state', async () => {
      await change(() => {
        host.set('items', []);
        host.set('loading', true);
      });
      expect(query('.datagrid-spinner')).not.toBeNull();
      expect(query('.datagrid-placeholder.datagrid-empty')).toBeNull();

      await change(() => host.set('loading', false));
      expect(query('.datagrid-spinner')).toBeNull();
      expect(query('.datagrid-placeholder.datagrid-empty')).not.toBeNull();
    });

    it('shows a selection set by the application in the rows, the header and the footer', async () => {
      await change(() => host.set('selected', [ITEMS[1]]));
      expect(rowCheckboxes().map(checkbox => checkbox.checked)).toEqual([false, true, false]);
      expect(query('.datagrid-footer-select')!.textContent).toContain('1');
      expect(query<HTMLInputElement>('.datagrid-header .datagrid-select input')!.checked).toBe(false);

      await change(() => host.set('selected', [...ITEMS]));
      expect(rowCheckboxes().every(checkbox => checkbox.checked)).toBe(true);
      expect(query('.datagrid-footer-select')!.textContent).toContain('3');
      expect(query<HTMLInputElement>('.datagrid-header .datagrid-select input')!.checked).toBe(true);
    });

    it('moves to a page set by the application', async () => {
      await change(() => host.set('pageSize', 2));
      expect(rows().length).toBe(2);
      expect(query<HTMLInputElement>('.pagination-current')!.value).toBe('1');

      await change(() => host.set('page', 2));
      expect(rowNames()).toEqual(['a2']);
      expect(query<HTMLInputElement>('.pagination-current')!.value).toBe('2');
      expect(query<HTMLButtonElement>('.pagination-next')!.disabled).toBe(true);
    });

    it('shows a custom filter that changes from code as active, and filters the rows', async () => {
      await change(() => host.filter.search('a'));
      expect(query('.datagrid-filter-toggle')!.classList).toContain('datagrid-filtered');
      expect(rowNames()).toEqual(['a1', 'a2']);

      await change(() => host.filter.search(''));
      expect(query('.datagrid-filter-toggle')!.classList).not.toContain('datagrid-filtered');
      expect(rows().length).toBe(3);
    });

    it('reads whether a custom filter is active from the filter, also when it did not emit changes', async () => {
      const filter = fixture.debugElement.query(By.directive(ClrDatagridFilter)).componentInstance;
      expect(filter.active).toBe(false);

      host.filter.query = 'a';
      expect(filter.active).toBe(true);

      host.filter.query = '';
      expect(filter.active).toBe(false);
    });

    it('opens and closes the detail pane from code', async () => {
      await change(() => host.set('detail', ITEMS[0]));
      expect(query('.datagrid-detail-pane-content')!.textContent).toContain('Pane of a1');
      expect(query('.datagrid')!.getAttribute('aria-hidden')).toBe('true');
      expect(query('.datagrid-detail-caret-button.is-open')).not.toBeNull();

      await change(() => host.set('detail', null));
      expect(query('.datagrid-detail-pane-content')).toBeNull();
      expect(query('.datagrid')!.hasAttribute('aria-hidden')).toBe(false);
      expect(query('.datagrid-detail-caret-button.is-open')).toBeNull();
    });

    it('moves the detail pane to another row set by the application', async () => {
      const carets = () => queryAll('.datagrid-detail-caret-button').map(caret => caret.classList.contains('is-open'));
      await change(() => host.set('detail', ITEMS[0]));
      await change(() => host.set('detail', ITEMS[1]));
      expect(query('.datagrid-detail-pane-content')!.textContent).toContain('Pane of b1');
      expect(carets()).toEqual([false, true, false]);
    });

    it('locks and unlocks the selection of a row from the application', async () => {
      await change(() => host.set('locked', ITEMS[1]));
      expect(rowCheckboxes().map(checkbox => checkbox.disabled)).toEqual([false, true, false]);

      await change(() => host.set('locked', ITEMS[2]));
      expect(rowCheckboxes().map(checkbox => checkbox.disabled)).toEqual([false, false, true]);
    });

    it('renders inputs that the application writes directly on the components', async () => {
      const instance = <C>(type: Type<C>) => fixture.debugElement.query(By.directive(type)).componentInstance as C;
      await change(() => host.set('pageSizes', true));

      instance(ClrDatagridRow).detailDisabled = true;
      instance(ClrDatagridRow).skeletonLoading = true;
      instance(ClrDatagrid).selectAllDisabled = true;
      instance(ClrDatagridColumn).pinnable = true;
      instance(ClrDatagridPagination).disableCurrentPageInput = true;
      instance(ClrDatagridPageSize).pageSizeOptions = [3, 6];
      await fixture.whenStable();
      expect(query<HTMLButtonElement>('.datagrid-detail-caret-button')!.disabled).toBe(true);
      expect(query('clr-dg-row')!.classList).toContain('datagrid-row-skeleton');
      expect(query('.datagrid-header .datagrid-select input')!.hasAttribute('disabled')).toBe(true);
      expect(query('.datagrid-column-pin')).not.toBeNull();
      expect(query('.pagination-current')).toBeNull();
      expect(queryAll('.pagination-size option').map(option => option.textContent.trim())).toEqual(['3', '6']);

      instance(ClrDatagrid).loadingMoreItems = true;
      await fixture.whenStable();
      expect(queryAll('.datagrid-row-loading').length).toBe(2);

      await change(() => host.set('detail', ITEMS[0]));
      instance(ClrDatagridDetail).ariaLabel = 'Item details';
      await fixture.whenStable();
      expect(query('.datagrid-detail-pane-content')!.getAttribute('aria-label')).toBe('Item details');
    });

    it('shows strings localized after it was rendered', async () => {
      await change(() => host.set('pageSize', 2));
      await change(() => TestBed.inject(ClrCommonStringsService).localize({ selectAll: 'Alle', nextPage: 'Weiter' }));
      expect(query('.datagrid-header .datagrid-select input')!.getAttribute('aria-label')).toBe('Alle');
      expect(query('.pagination-next')!.getAttribute('aria-label')).toBe('Weiter');
    });

    describe('late children', () => {
      it('shows a custom placeholder added later instead of the default one', async () => {
        await change(() => {
          host.set('items', []);
          host.set('customPlaceholder', true);
        });
        expect(queryAll('clr-dg-placeholder').length).toBe(1);
        expect(query('clr-dg-placeholder')!.textContent).toContain('Nothing found');

        await change(() => host.set('customPlaceholder', false));
        expect(queryAll('clr-dg-placeholder').length).toBe(1);
        expect(query('clr-dg-placeholder')!.textContent).not.toContain('Nothing found');
      });

      it('shows a page size added later', async () => {
        expect(query('.pagination-size')).toBeNull();

        await change(() => host.set('pageSizes', true));
        expect(query('.pagination-size select')).not.toBeNull();
      });

      it('names the detail pane after a header added later', async () => {
        await change(() => host.set('detail', ITEMS[0]));
        expect(query('.datagrid-detail-pane-content')!.getAttribute('aria-labelledby')).toBe('');

        await change(() => host.set('detailHeader', true));
        const title = query('.datagrid-detail-header-title')!;
        expect(query('.datagrid-detail-pane-content')!.getAttribute('aria-labelledby')).toBe(title.id);
      });
    });

    it('is destroyed with the detail pane open and a filter active', async () => {
      await change(() => {
        host.filter.search('a');
        host.set('detail', ITEMS[0]);
      });
      expect(() => fixture.destroy()).not.toThrow();
      expect(host.filter.changes.observed).toBe(false);
    });
  });
});

describe('ClrDatagrid OnPush (Eager host with plain fields, checked like a Zone.js app)', () => {
  @Component({
    template: `
      <clr-datagrid [(clrDgSelected)]="selected" clrDgSelectionType="multi">
        <clr-dg-column>Name</clr-dg-column>
        <clr-dg-row *clrDgItems="let item of items" [clrDgItem]="item" [clrDgExpanded]="item === expanded">
          <clr-dg-cell>{{ item.name }}</clr-dg-cell>
          <clr-dg-row-detail *clrIfExpanded>Detail of {{ item.name }}</clr-dg-row-detail>
        </clr-dg-row>
        <clr-dg-footer />
      </clr-datagrid>
    `,
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
  })
  class InPlaceHost {
    items = [...ITEMS];
    selected: Item[] = [];
    expanded: Item | null = null;
  }

  let fixture: ComponentFixture<InPlaceHost>;

  /** Changes the plain fields of the host, then checks it as Zone.js does after a task. */
  async function change(update: (host: InPlaceHost) => void) {
    update(fixture.componentInstance);
    fixture.changeDetectorRef.markForCheck();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({ declarations: [InPlaceHost], imports: [ClrDatagridModule] });
    fixture = TestBed.createComponent(InPlaceHost);
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('shows items selected with clrDgSelected.push() and removed with splice()', async () => {
    const checked = () =>
      Array.from<HTMLInputElement>(fixture.nativeElement.querySelectorAll('.datagrid-rows .datagrid-select input')).map(
        checkbox => checkbox.checked
      );

    await change(host => host.selected.push(ITEMS[2]));
    expect(checked()).toEqual([false, false, true]);
    expect(fixture.nativeElement.querySelector('.datagrid-footer-select').textContent).toContain('1');

    await change(host => host.selected.splice(0, 1));
    expect(checked()).toEqual([false, false, false]);
    expect(fixture.nativeElement.querySelector('.datagrid-footer-select')).toBeNull();
  });

  it('shows items pushed into the items array in place', async () => {
    await change(host => host.items.push({ name: 'c1' }));
    expect(fixture.nativeElement.querySelectorAll('.datagrid-rows .datagrid-row-master').length).toBe(4);
  });

  it('expands a row from code', async () => {
    await change(host => (host.expanded = ITEMS[1]));
    const carets = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.datagrid-expandable-caret-button'));
    expect(carets.map(caret => caret.getAttribute('aria-expanded'))).toEqual(['false', 'true', 'false']);
    expect(fixture.nativeElement.querySelector('clr-dg-row-detail').textContent).toContain('Detail of b1');
  });

  it('marks a row as replaced when its expand state is changed through the service only', async () => {
    const row: ClrDatagridRow = fixture.debugElement.queryAll(By.directive(ClrDatagridRow))[0].componentInstance;
    const rowElement = () => fixture.nativeElement.querySelectorAll('clr-dg-row')[0] as HTMLElement;

    row.expand.setReplace(true);
    row.expand.expanded = true;
    await fixture.whenStable();
    expect(rowElement().classList).toContain('datagrid-row-replaced');
    expect(row.replaced).toBe(true);

    row.expand.expanded = false;
    await fixture.whenStable();
    expect(rowElement().classList).not.toContain('datagrid-row-replaced');
    expect(row.replaced).toBe(false);
  });

  it('keeps the replaced state and the expand animation trigger of a row writable', async () => {
    const row: ClrDatagridRow = fixture.debugElement.queryAll(By.directive(ClrDatagridRow))[0].componentInstance;

    row.replaced = true;
    row.expandAnimationTrigger = true;
    expect(row.replaced).toBe(true);
    expect(row.expandAnimationTrigger).toBe(true);
  });
});

/*
 * More of the datagrid's state, changed from an OnPush host. The host passes the new values through bindings, so
 * only the component that receives them is marked for check: the others have to be told through signals.
 */
describe('ClrDatagrid OnPush (OnPush host with signals, more cases)', () => {
  function query<E extends Element = HTMLElement>(fixture: ComponentFixture<unknown>, selector: string): E | null {
    return fixture.nativeElement.querySelector(selector);
  }

  function queryAll<E extends Element = HTMLElement>(fixture: ComponentFixture<unknown>, selector: string): E[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function create<H>(type: Type<H>): ComponentFixture<H> {
    TestBed.configureTestingModule({ declarations: [type], imports: [ClrDatagridModule] });
    return TestBed.createComponent(type);
  }

  describe('tree', () => {
    interface Node {
      id: string;
    }

    @Component({
      template: `
        <clr-datagrid [clrDgItemsIdentityFn]="identity">
          <clr-dg-column>Name</clr-dg-column>
          <clr-dg-row
            *clrDgTreeItems="let item of roots; getChildren: getChildren"
            [clrDgItem]="item"
            [clrDgExpanded]="item.id === expanded()"
          >
            <clr-dg-cell>{{ item.id }}</clr-dg-cell>
          </clr-dg-row>
        </clr-datagrid>
      `,
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false,
    })
    class TreeHost {
      readonly roots: Node[] = [{ id: 'a' }, { id: 'b' }];
      readonly expanded = signal<string | null>(null);
      readonly requests: Subject<Node[]>[] = [];
      readonly identity = (node: Node) => node.id;
      readonly getChildren = () => {
        const request = new Subject<Node[]>();
        this.requests.push(request);
        return request;
      };
    }

    let fixture: ComponentFixture<TreeHost>;
    let host: TreeHost;

    const rows = () => queryAll(fixture, 'clr-dg-row:not(.datagrid-row-loading)');
    const rowNames = () =>
      rows().map(row => row.querySelector<HTMLElement>('.datagrid-tree-cell-text')!.innerText.trim());
    const masterRow = (index: number) => rows()[index].querySelector('[role=row]')!;
    const toggleButton = (index: number) => rows()[index].querySelector('.datagrid-tree-toggle')!;

    /** The children come back from the server, outside of any view. The tree renders them on the next frame. */
    async function respond(ids: string[]) {
      const request = host.requests[host.requests.length - 1];
      request.next(ids.map(id => ({ id })));
      request.complete();
      await new Promise(resolve => requestAnimationFrame(resolve));
      await fixture.whenStable();
    }

    beforeEach(async () => {
      fixture = create(TreeHost);
      host = fixture.componentInstance;
      await fixture.whenStable();
    });

    afterEach(() => {
      fixture.destroy();
    });

    it('shows a row loading its children, then the children', async () => {
      host.expanded.set('a');
      await fixture.whenStable();
      expect(masterRow(0).getAttribute('aria-busy')).toBe('true');
      expect(masterRow(0).getAttribute('aria-expanded')).toBe('true');
      expect(toggleButton(0).querySelector('.spinner')).not.toBeNull();

      await respond(['a1', 'a2']);
      expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b']);
      expect(masterRow(0).getAttribute('aria-busy')).toBeNull();
      expect(toggleButton(0).querySelector('.spinner')).toBeNull();
    });

    it('loads the children again for reloadTreeChildren()', async () => {
      host.expanded.set('a');
      await fixture.whenStable();
      await respond(['a1']);

      fixture.debugElement.query(By.directive(ClrDatagrid)).componentInstance.reloadTreeChildren(host.roots[0]);
      await fixture.whenStable();
      expect(masterRow(0).getAttribute('aria-busy')).toBe('true');

      await respond(['a1', 'a3']);
      expect(rowNames()).toEqual(['a', 'a1', 'a3', 'b']);
    });

    it('is destroyed while a row loads its children', async () => {
      host.expanded.set('a');
      await fixture.whenStable();

      expect(() => fixture.destroy()).not.toThrow();
      expect(host.requests[0].observed).toBe(false);
    });
  });

  describe('hide and show columns', () => {
    @Component({
      template: `
        <clr-datagrid>
          <clr-dg-column>
            @if (hideable()) {
              <ng-container *clrDgHideableColumn="{ hidden: nameHidden() }">Name</ng-container>
            } @else {
              Name
            }
          </clr-dg-column>
          <clr-dg-column>
            @if (hideable()) {
              <ng-container *clrDgHideableColumn>Size</ng-container>
            } @else {
              Size
            }
          </clr-dg-column>
          <clr-dg-row *clrDgItems="let item of items" [clrDgItem]="item">
            <clr-dg-cell>{{ item.name }}</clr-dg-cell>
            <clr-dg-cell>1</clr-dg-cell>
          </clr-dg-row>
          <clr-dg-footer />
        </clr-datagrid>
      `,
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false,
    })
    class HideableHost {
      readonly items = ITEMS;
      readonly hideable = signal(true);
      readonly nameHidden = signal(false);
    }

    let fixture: ComponentFixture<HideableHost>;
    let host: HideableHost;

    // The column toggle opens in an overlay, outside of the datagrid.
    const switches = () => Array.from(document.querySelectorAll<HTMLInputElement>('.switch-content input'));

    beforeEach(() => {
      fixture = create(HideableHost);
      host = fixture.componentInstance;
    });

    afterEach(() => {
      fixture.destroy();
    });

    it('shows a column hidden by the application in the column toggle', async () => {
      await fixture.whenStable();
      query<HTMLButtonElement>(fixture, '.column-toggle-action')!.click();
      await fixture.whenStable();
      expect(switches().map(input => input.checked)).toEqual([true, true]);

      host.nameHidden.set(true);
      await fixture.whenStable();
      expect(switches().map(input => input.checked)).toEqual([false, true]);
      // The last visible column can't be hidden.
      expect(switches().map(input => input.disabled)).toEqual([false, true]);
    });

    it('shows the column toggle for the first hideable column added later', async () => {
      host.hideable.set(false);
      await fixture.whenStable();
      expect(query(fixture, 'clr-dg-column-toggle')).toBeNull();

      host.hideable.set(true);
      await fixture.whenStable();
      expect(query(fixture, 'clr-dg-column-toggle')).not.toBeNull();
    });
  });

  describe('virtual scroll added later', () => {
    @Component({
      template: `
        <clr-datagrid clrDgSelectionType="multi" style="height: 20rem">
          <clr-dg-column>Name</clr-dg-column>
          @if (virtual()) {
            <ng-template clrVirtualScroll let-item [clrVirtualRowsOf]="items" [clrVirtualRowsItemSize]="36">
              <clr-dg-row [clrDgItem]="item"
                ><clr-dg-cell>{{ item.name }}</clr-dg-cell></clr-dg-row
              >
            </ng-template>
          } @else {
            <clr-dg-row *clrDgItems="let item of items" [clrDgItem]="item">
              <clr-dg-cell>{{ item.name }}</clr-dg-cell>
            </clr-dg-row>
          }
        </clr-datagrid>
      `,
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false,
    })
    class VirtualHost {
      readonly items = Array.from({ length: 100 }, (_, index) => ({ name: `item ${index}` }));
      readonly virtual = signal(false);
    }

    it('shows the spacer of the virtual rows and drops select all', async () => {
      const fixture = create(VirtualHost);
      await fixture.whenStable();
      expect(query(fixture, '.datagrid-header .datagrid-select input')).not.toBeNull();
      expect(query(fixture, '.datagrid-content-virtual-spacer')).toBeNull();

      fixture.componentInstance.virtual.set(true);
      await fixture.whenStable();
      await new Promise(resolve => setTimeout(resolve, 50));
      await fixture.whenStable();
      expect(query(fixture, '.datagrid-header .datagrid-select input')).toBeNull();
      expect(query(fixture, '.datagrid-content-virtual-spacer')!.style.height).toBe('3600px');
      fixture.destroy();
    });
  });

  describe('expandable rows', () => {
    @Component({
      template: `
        <clr-datagrid>
          <clr-dg-column>Name</clr-dg-column>
          <clr-dg-row *clrDgItems="let item of items" [clrDgItem]="item" [clrDgExpanded]="item === expanded()">
            <clr-dg-cell>{{ item.name }}</clr-dg-cell>
            <clr-dg-row-detail *clrIfExpanded>Detail of {{ item.name }}</clr-dg-row-detail>
          </clr-dg-row>
        </clr-datagrid>
      `,
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false,
    })
    class ExpandHost {
      readonly items = ITEMS;
      readonly expanded = signal<Item | null>(null);
    }

    it('expands a row set by the application', async () => {
      const fixture = create(ExpandHost);
      await fixture.whenStable();

      fixture.componentInstance.expanded.set(ITEMS[1]);
      await fixture.whenStable();
      const carets = queryAll(fixture, '.datagrid-expandable-caret-button');
      expect(carets.map(caret => caret.getAttribute('aria-expanded'))).toEqual(['false', 'true', 'false']);
      expect(query(fixture, 'clr-dg-row-detail')!.textContent).toContain('Detail of b1');
      fixture.destroy();
    });
  });
});
