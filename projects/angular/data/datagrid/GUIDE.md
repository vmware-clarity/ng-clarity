---
name: clr-datagrid
description: Build tables with the Clarity Angular datagrid (`clr-datagrid` from `@clr/angular`). Use when adding or changing a `<clr-datagrid>` — sorting, filtering, pagination, selection, expandable rows, detail pane, virtual scroll, or server-driven data. For the column-definition based `<appfx-datagrid>` from `@clr/addons`, use the appfx-datagrid guide instead.
metadata:
  docs: /documentation/datagrid
  guidance-1008: '2024-12-05'
  guidance-1031: '2024-10-30'
  guidance-1004: '2024-10-30'
---

# Clarity datagrid (`clr-datagrid`)

## When to use

From the [datagrid design guidance](https://guidance.clarity.design/1008):

- Use a datagrid for structured, homogeneous data (every row has the same attributes), and whenever users need to search, filter, sort, or run batch actions on it.
- Use a plain `<table class="table">` instead for small static data that fits on one page (about 10 to 20 rows) ([table guidance](https://guidance.clarity.design/1031)).
- Do not use a datagrid for name/value pairs; use `clr-stack-view`. For content mixing text, images, and charts, use cards.

## Setup

```ts
import { ClrDatagridModule, ClrDatagridStateInterface } from '@clr/angular/data/datagrid';

@Component({
  imports: [ClrDatagridModule],
  // ...
})
```

The datagrid components are NgModule-declared (not standalone) — always import `ClrDatagridModule` from `@clr/angular/data/datagrid`, never the individual component classes or `ClarityModule` (deprecated).

## Pick the data mode first

| Mode           | When                                  | Rows                           | Who sorts/filters/pages       |
| -------------- | ------------------------------------- | ------------------------------ | ----------------------------- |
| Client-side    | All data is in memory                 | `*clrDgItems="let x of items"` | The datagrid                  |
| Server-driven  | Backend pages/sorts/filters           | `@for` + `[clrDgItem]`         | Your `(clrDgRefresh)` handler |
| Virtual scroll | Very large in-memory lists, no paging | `ng-template ClrVirtualScroll` | The datagrid (rendering only) |

Never use `*clrDgItems` on a server-driven grid — it re-sorts and re-pages an already-paged subset.

Pagination or virtual scroll is also a UX choice: use pagination when users jump to specific pages and don't compare rows across pages; use virtual scroll when comparing rows across the whole set matters.

## Client-side

```html
<clr-datagrid [clrDgSelectionType]="'multi'" [(clrDgSelected)]="selected">
  <clr-dg-action-bar>
    <div class="btn-group">
      <button type="button" class="btn btn-sm btn-link" [disabled]="!selected.length" (click)="deactivate()">
        Deactivate
      </button>
    </div>
  </clr-dg-action-bar>

  <clr-dg-column [clrDgField]="'name'">Name</clr-dg-column>
  <clr-dg-column [clrDgField]="'age'" [clrDgColType]="'number'">Age</clr-dg-column>

  <clr-dg-row *clrDgItems="let user of users; trackBy: trackById" [clrDgItem]="user">
    <clr-dg-cell>{{ user.name }}</clr-dg-cell>
    <clr-dg-cell>{{ user.age }}</clr-dg-cell>
  </clr-dg-row>

  <clr-dg-placeholder>No users found.</clr-dg-placeholder>

  <clr-dg-footer>
    <clr-dg-pagination #pagination [clrDgPageSize]="10">
      <clr-dg-page-size [clrPageSizeOptions]="[10, 20, 50]">Users per page</clr-dg-page-size>
      {{ pagination.firstItem + 1 }} - {{ pagination.lastItem + 1 }} of {{ pagination.totalItems }} users
    </clr-dg-pagination>
  </clr-dg-footer>
</clr-datagrid>
```

- `clrDgField` (property path, e.g. `'address.city'`) enables default sort **and** a string filter. `[clrDgColType]="'number'"` switches to a numeric range filter.
- `clrDgField` filters on the raw value as text. For boolean or enum columns (e.g. shown as Yes/No), add a custom `clr-dg-filter` or leave the column unfiltered.
- Custom sort: `[clrDgSortBy]="comparator"` (`ClrDatagridComparatorInterface<T>` → `compare(a, b): number`), initial order via `[(clrDgSortOrder)]` (`ClrDatagridSortOrder.ASC | DESC | UNSORTED`).
- Custom filter: `<clr-dg-string-filter [clrDgStringFilter]="f">` (`accepts(item, search)`), `<clr-dg-numeric-filter [clrDgNumericFilter]="f">`, or fully custom `<clr-dg-filter [clrDgFilter]="f">` implementing `ClrDatagridFilterInterface<T>` (`accepts`, `changes`, `isActive`, optional `state`); emit `changes` whenever what `accepts` or `isActive` return changes, or the datagrid won't show it. Form controls inside a custom filter use the Clarity directives like any other form, e.g. `<clr-checkbox-wrapper><input type="checkbox" clrCheckbox /><label>…</label></clr-checkbox-wrapper>`.

## Server-driven

```html
<clr-datagrid (clrDgRefresh)="refresh($event)" [clrDgLoading]="loading">
  <clr-dg-column [clrDgField]="'name'">Name</clr-dg-column>

  @for (user of users; track user.id) {
  <clr-dg-row [clrDgItem]="user">
    <clr-dg-cell>{{ user.name }}</clr-dg-cell>
  </clr-dg-row>
  }

  <clr-dg-footer>
    <clr-dg-pagination [clrDgPageSize]="10" [clrDgTotalItems]="total"></clr-dg-pagination>
  </clr-dg-footer>
</clr-datagrid>
```

```ts
refresh(state: ClrDatagridStateInterface<User>) {
  this.loading = true;
  const size = state.page?.size ?? 10;
  const current = state.page?.current ?? 1;
  // state.sort: { by: string | comparator, reverse: boolean }
  // state.filters: each entry is the filter's `state` object, or the filter instance if it has none
  this.api.fetch({ offset: size * (current - 1), size, sort: state.sort, filters: state.filters }).subscribe({
    next: r => {
      this.users = r.items;
      this.total = r.total;
      this.loading = false;
    },
    error: () => (this.loading = false),
  });
}
```

Clear `loading` on error too, or a failed request leaves the grid on the spinner.

`[clrDgTotalItems]` is required, otherwise the page count is wrong. One `clrDgRefresh` fires for sort, filter, and page changes together — handle them in one request.

## Selection

- Always set `clrDgSelectionType`. Binding `clrDgSelected` alone leaves selection off: no checkboxes, and nothing can be selected.
- Grid: `[clrDgSelectionType]="'multi' | 'single' | 'none'"` + `[(clrDgSelected)]`. `clrDgSelected` is always a `T[]`: all selected items in `multi` mode, at most one item in `single` mode (`selected: User[] = []`, the pick is `selected[0]`). Any other selection type string throws. Prefer assigning a new array over mutating `selected` in place (`push`, `splice`); an in-place change is only picked up when the datagrid is checked, so the component that holds the datagrid has to be checked too (default change detection, or marked for check when it is OnPush).
- Every row needs `[clrDgItem]`.
- Lock a row: `[clrDgSelectable]="false"` on `clr-dg-row`.
- Keep selection across refetches: `[clrDgItemsIdentityFn]="(u) => u.id"` and `[clrDgPreserveSelection]="true"`.
- Batch actions: any button that acts on the selected rows goes inside `<clr-dg-action-bar>` as the first child of `clr-datagrid` (it renders above the columns), enabled from `selected.length`. Keep it inside the datagrid element, even when the request says "a button above the grid". Use a button group (guide `clr-button-group`) with `btn-link` or `btn-secondary` buttons; both are fine, so follow the app's existing style.
- Per-row actions: `<clr-dg-action-overflow>` inside `clr-dg-row` with `<button class="action-item">` children.
- `clrDgRowSelection` is deprecated (keyboard users can't select by row). There is no `clrDgSingleSelected` input.
- Prefer the selection cell: `[clrDgSelectionType]="'single'"` gives a radio per row, `'multi'` a checkbox.
- If the requirement is explicitly that clicking anywhere on the row selects it, use `[clrDgRowSelection]="true"` together with `clrDgSelectionType` and `clrDgSelected`, with a comment that it is deprecated.
- Never emulate row-click selection with `(click)` on `clr-dg-row`, and never drop the requirement silently.

## Row details

Use an expandable row for extra information that doesn't need to be visible all the time; use the detail pane to show a full record in a larger scrollable space.

Expandable row (inline):

```html
<clr-dg-row *clrDgItems="let user of users" [clrDgItem]="user">
  <clr-dg-cell>{{ user.name }}</clr-dg-cell>
  <clr-dg-row-detail *clrIfExpanded>{{ user.bio }}</clr-dg-row-detail>
</clr-dg-row>
```

Add `[clrDgReplace]="true"` to replace the row cells with the detail. Detail pane (side panel):

```html
<clr-dg-detail *clrIfDetail="let detail">
  <clr-dg-detail-header>{{ detail.name }}</clr-dg-detail-header>
  <clr-dg-detail-body>...</clr-dg-detail-body>
</clr-dg-detail>
```

## Columns extras

- Hide/show: put content inside `<ng-container *clrDgHideableColumn="{ hidden: false }">Label</ng-container>` in the column. It is not an input on `clr-dg-column`.
- Pinning: `[clrDgPinnable]="true"`, `[(clrDgPinned)]`.
- Compact density: `class="datagrid-compact"` on `clr-datagrid` (CSS class, not an input).

## Virtual scroll

```html
<clr-datagrid>
  <clr-dg-column>Name</clr-dg-column>
  <ng-template ClrVirtualScroll let-user [clrVirtualRowsOf]="users" [clrVirtualRowsTrackBy]="trackById">
    <clr-dg-row [clrDgItem]="user"><clr-dg-cell>{{ user.name }}</clr-dg-cell></clr-dg-row>
  </ng-template>
</clr-datagrid>
```

Give the grid a fixed height. No pagination with virtual scroll. Virtual scroll is hard to use with a keyboard, so also offer the data as a downloadable file.

The directive is `ClrDatagridVirtualScrollDirective` (part of `ClrDatagridModule`); it goes on an `ng-template` with `clrVirtualRowsOf`, and the `clr-dg-row` sits inside that template. There is no `*clrVirtualScrollOf` structural directive on `clr-dg-row`.

## Tree data

Rows with children loaded on demand, in one grid (an ARIA treegrid): use `*clrDgTreeItems` on `clr-dg-row` instead of `*clrDgItems`.

```ts
roots: Folder[] = [];
identity = (folder: Folder) => folder.id;
getChildren = (folder: Folder) => this.api.children(folder.id); // array, Promise or Observable
```

```html
<clr-datagrid [clrDgItemsIdentityFn]="identity" (clrDgRefresh)="onRefresh($event)">
  <clr-dg-column clrDgTreeToggle>Name</clr-dg-column>
  <clr-dg-column>Size</clr-dg-column>
  <clr-dg-row
    *clrDgTreeItems="let folder of roots; getChildren: getChildren; cascadeSelection: true"
    [clrDgItem]="folder"
    [clrDgTreeExpandable]="folder.childCount > 0"
  >
    <clr-dg-cell>{{ folder.name }}</clr-dg-cell>
    <clr-dg-cell>{{ folder.size }}</clr-dg-cell>
  </clr-dg-row>
</clr-datagrid>
```

- The roots are the page: they come sorted and paged through `(clrDgRefresh)`; children are fetched on first expand, kept, and sorted by the datagrid.
- Data already loaded: return the array, `getChildren = item => item.children`, with `[clrDgTreeExpandable]="!!item.children?.length"`; arrays apply synchronously. Rows are not nested in the template (`clr-dg-row` inside `clr-dg-row` is not supported).
- Always set `[clrDgItemsIdentityFn]`, unique across the whole tree, or rows close on every refresh.
- `clrDgTreeToggle` puts the toggle and indentation in that column (several allowed; default: first column).
- On the row, like on a tree node: `[clrDgTreeExpandable]="false"` hides the toggle of rows without children (optional: without it, a row offers the toggle until its children come back empty), and `[(clrDgExpanded)]` binds whether it is expanded.
- `cascadeSelection: true`: in multi-selection, a row selects its loaded descendants (default `false`).
- A failed load (or an Observable that ends without a value) collapses the row again; handle errors in `getChildren`. `reloadTreeChildren(item?)` on `ClrDatagrid` fetches children again. `expandAllTreeRows()` / `collapseAllTreeRows()` expand or collapse every row from your own buttons; after expand all, rows that come in later (other pages) come in expanded until a row is collapsed. `clrDgExpandedChange` emits for user toggles, for every row expand all or collapse all changes (rows not shown: once they are, so `[(clrDgExpanded)]` stays in sync), and when a failed or empty load closes a row.
- Virtual scroll: `[clrVirtualTreeOf]`, `[clrVirtualTreeGetChildren]`, `[clrVirtualTreeCascadeSelection]` on the `ClrVirtualScroll` template instead of `clrVirtualRowsOf`. Roots loaded by range: `[clrVirtualTreeDataRange]="{ total, skip, data }"` (counts roots) instead of `clrVirtualTreeOf`, and `(clrVirtualTreeRenderedRootsChange)` emits the range of roots in view to load; roots not loaded yet render as rows without an item (`[clrDgSkeletonLoading]="!item"`).
- Expandable rows (`clr-dg-row-detail`) are not supported with tree data: their caret looks like the tree toggle and both expand the row. Nested datagrids are not supported either; use the detail pane.

## Rules

- Always include `<clr-dg-placeholder>` for the empty state.
- Never nest a datagrid inside a cell or an expandable row (performance and complexity). A detail pane may contain a datagrid.
- Keep column headers short (one or two words). Do not add your own buttons, links, or inputs to `clr-dg-column` content; use the built-in sort, filter, and column actions.
- Use `@for (...; track ...)` / `@if` control flow, not `*ngFor` / `*ngIf`.
- Always provide `trackBy` (`*clrDgItems`), `track` (`@for`), or `clrVirtualRowsTrackBy`.
- Icon-only buttons in action bars and overflows need `aria-label`; localize `clrDgActionOverflowButtonLabel`, `clrDgSingleSelectionAriaLabel`, `clrDetailExpandableAriaLabel` where provided.
- `clr-datagrid` is the default. Use `appfx-datagrid` (`@clr/addons/datagrid`) only for complex, configuration-driven grids: columns defined as data, plus several of advanced filters, export, action bar, persisted settings, or column ordering.

## References

- Design guidance: https://guidance.clarity.design/1008
- Public API: `@clr/angular/types/clr-angular-data-datagrid.d.ts` (search `ClrDatagrid`)
