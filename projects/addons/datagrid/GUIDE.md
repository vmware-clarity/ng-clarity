---
name: appfx-datagrid
description: Build tables with the AppFX datagrid (`<appfx-datagrid>` from `@clr/addons/datagrid`) — a column-definition driven wrapper over the Clarity datagrid with quick/advanced filters, export, action bar, row actions, detail pane, settings persistence, column ordering, drag-drop, and virtual scroll. Use when adding or changing an `appfx-datagrid`, `ColumnDefinition`, or `@clr/addons/datagrid-filters` filter definitions.
metadata:
  docs: /documentation/advanced-datagrid
---

# AppFX datagrid (`appfx-datagrid`)

## When to use it vs `clr-datagrid`

Use `appfx-datagrid` for complex, configuration-driven grids: columns are data (`ColumnDefinition[]`), and the grid needs several of advanced filters, export, column toggle, action bar, row actions, persisted settings, or column ordering. These come built-in, along with a11y and l10n.

For a simple list or table, `clr-datagrid` is the default. Don't switch an existing `clr-datagrid` to `appfx-datagrid` unless asked.

Use plain `clr-datagrid` (see the clr-datagrid guide in the `clarity-angular` skill) when every cell needs custom markup or you need structures the column model can't express. The AppFX column-ordering, toggle, export, and cell/filter container pieces are internal — they cannot be used on a plain `clr-datagrid`.

## Setup

```ts
import { ActionClickEvent, ActionDefinition, AppfxDatagridModule, ClientSideExportConfig, ColumnDefinition } from '@clr/addons/datagrid';
import { SelectionType } from '@clr/angular/data/datagrid';
import { ClrDatagridStateInterface } from '@clr/angular/data/datagrid';

@Component({
  imports: [AppfxDatagridModule],
  // ...
})
```

Components are NgModule-declared (not standalone). Optional app-level set-up goes in the application providers: `provideAppfxDatagrid({ errorNotifiable: MyErrorNotifier, strings: MyDatagridStrings })` (there is no `AppfxDatagridModule.forRoot()`). In a lazy route's providers it applies only to that route. Filter definitions from `@clr/addons/datagrid-filters` are plain classes; the filter UI is rendered inside `appfx-datagrid`.

## Client-side

```ts
columns: ColumnDefinition<Vm>[] = [
  { uid: 'name', displayName: 'VM Name', field: 'name' },
  { uid: 'state', displayName: 'State', field: 'state', width: '120px' },
  { uid: 'host', displayName: 'Host', field: 'host.name', hidden: true },
];
filteredVms: Vm[] = [];
selected: Vm[] = [];
loading = false;
exportConfig: ClientSideExportConfig = {
  exportedFileName: 'vms',
  columnDefinitions: this.columns.map(c => ({ displayName: c.displayName, field: c.field })),
};
readonly SelectionType = SelectionType;
onSearch(term: string): void {}
```

```html
<appfx-datagrid
  [gridItems]="filteredVms"
  [columns]="columns"
  [trackByGridItemProperty]="'id'"
  [selectionType]="SelectionType.Multi"
  [selectedItems]="selected"
  (selectedItemsChange)="selected = $event"
  [loading]="loading"
  [pageSize]="10"
  [pageSizeOptions]="[10, 20, 50]"
  [footerModel]="{ clientSideExportConfig: exportConfig }"
  (searchTermChange)="onSearch($event)"
>
</appfx-datagrid>
```

Do not set `totalItems` in client mode — the grid computes it. `footerModel` replaces the whole default object (only `showFooter` falls back to `true`), so pass every non-default flag you need.

## Server-driven

```ts
page: Vm[] = [];
total = 0;
pageSize = 20;
loading = false;
onRefresh(state: ClrDatagridStateInterface): void {}
onExport(event: unknown): void {}
```

```html
<appfx-datagrid
  appfxPreserveSelection
  [trackByGridItemProperty]="'id'"
  [serverDrivenDatagrid]="true"
  [gridItems]="page"
  [columns]="columns"
  [totalItems]="total"
  [loading]="loading"
  [pageSize]="pageSize"
  [footerModel]="{ enableCustomExport: true }"
  (refreshGridData)="onRefresh($event)"
  (exportDataEvent)="onExport($event)"
>
</appfx-datagrid>
```

`onRefresh(state: ClrDatagridStateInterface)` receives page/sort/filters; fetch and assign a **new** `gridItems` array plus `totalItems`.

## Filters (`@clr/addons/datagrid-filters`)

```ts
import { FilterMode, StringPropertyDefinition, NumericPropertyDefinition, EnumPropertyDefinition, PropertyFilter } from '@clr/addons/datagrid-filters';

filterableProperties = [
  new StringPropertyDefinition('VM Name', 'name'),
  new NumericPropertyDefinition('Memory', 'memory'),
  new EnumPropertyDefinition('State', 'state', new Map([['on', 'Powered On'], ['off', 'Powered Off']])),
];
filteredItems: Vm[] = [];
readonly FilterMode = FilterMode;
onAdvancedFilter(filters: PropertyFilter[]): void {}
onSearch(term: string): void {}
```

```html
<appfx-datagrid
  [gridItems]="filteredItems"
  [columns]="columns"
  [filterableProperties]="filterableProperties"
  [filterMode]="FilterMode.Advanced"
  (advancedFilterChange)="onAdvancedFilter($event)"
  (searchTermChange)="onSearch($event)"
>
</appfx-datagrid>
```

- `FilterMode`: `Quick` = search box only; `Advanced` = selector between search box and advanced filter; `AdvancedOnly` = advanced filter only; `Combined` = search box and filter pills together — keep the latest `searchTermChange` and `advancedFilterChange` values and apply both (AND).
- `PropertyPredicate.value` is `undefined` for `ComparisonOperator.IsEmpty` — check the operator before reading the value.
- Enum filter labels should match what the column renders, or render the column through the same map.
- The grid only **emits** filters — `advancedFilterChange` carries a `PropertyFilter[]` (each `{ criteria: PropertyPredicate[], operator }`); apply them to the data yourself and pass the result as `gridItems`.
- `[(propertyFilters)]="filters"` keeps the pills and your filters in sync, e.g. to restore a saved view or keep them across `filterMode` switches. Setting it does not emit (except when filters are dropped or presets apply at start-up; see the appfx-datagrid-filters skill); `propertyFiltersChange` fires together with `advancedFilterChange`.
- `[(searchTerm)]="search"` does the same for the quick search text. Setting it does not emit `searchTermChange`.
- Other definitions: `DateTimePropertyDefinition`, `UserPropertyDefinition` (requires providing `DatagridFiltersUserService`).
- Per-column filters: `ColumnDefinition.stringFilter` or `ColumnDefinition.filter` (a `ColumnFilter<T>` component type).

## Actions

```ts
actionBarActions: ActionDefinition[] = [
  { id: 'add', label: 'Add', enabled: true, icon: 'plus' },
  { id: 'delete', label: 'Delete', enabled: false },
];
rowActions: ActionDefinition[] = [{ id: 'edit', label: 'Edit', enabled: true }];
onAction(event: ActionClickEvent): void {}
```

```html
<appfx-datagrid
  [actionBarActions]="actionBarActions"
  [singleRowActions]="rowActions"
  (actionClick)="onAction($event)"
  ...
></appfx-datagrid>
```

`ActionClickEvent` is `{ action, context }`. Update `enabled` by assigning a new array when selection changes.

## Custom cells

```ts
@Component({ selector: 'app-status-cell', template: `<span class="label">{{ item.state }}</span>` })
export class StatusCell implements ColumnRenderer<Vm> {
  item!: Vm;
  column?: ColumnDefinition<Vm>;
}

columns = [{ displayName: 'State', field: 'state', columnRenderer: StatusCell }];
```

## Detail pane and persistence

```html
<appfx-datagrid
  [gridItems]="items"
  [columns]="columns"
  [appfxPersistDatagridSettings]="'vm-list'"
  [detailHeader]="detailHeader"
  [detailBody]="detailBody"
  [rowSelectionMode]="false"
>
  <ng-template #detailHeader let-context><h3>{{ context.name }}</h3></ng-template>
  <ng-template #detailBody let-context>...</ng-template>
</appfx-datagrid>
```

Persistence needs a `PersistDatagridSettingsService` provided via `appfxDatagridPersistSettingsToken` and a stable `uid` on each column (falls back to `field`, then `displayName`). It is injected optionally, so **missing setup fails silently**.

## Tree data

A server-driven grid renders a tree when it gets `[treeConfig]`: `gridItems` are the roots of the page, children are fetched on first expand. With `virtualScrolling`, `dataRange` holds the roots: `refreshVirtualGridData` asks for a range of roots (`page.from`, `page.size` count roots, not rows), `dataRange.total` is the number of roots, and the children of expanded rows add to the rows to scroll through as they load.

```ts
treeConfig: DatagridTreeConfig<Vm> = {
  getChildren: vm => this.api.children(vm.id), // array, Promise or Observable
  hasChildren: vm => vm.childCount > 0,
  cascadeSelection: true, // multi selection: a row selects its loaded descendants
};
```

```html
<appfx-datagrid
  [serverDrivenDatagrid]="true"
  [gridItems]="roots"
  [totalItems]="total"
  [columns]="columns"
  [trackByGridItemProperty]="'id'"
  [treeConfig]="treeConfig"
  (refreshGridData)="onRefresh($event)"
>
</appfx-datagrid>
```

- `treeToggle: true` on a `ColumnDefinition` puts the toggle in that column (several allowed; default: the first column).
- `trackByGridItemProperty` must be unique across the whole tree.
- `(treeExpandedChange)` reports expansion; a failed load collapses the row, so handle errors in `getChildren`. `reloadTreeChildren(item?)` fetches children again. `expandAllTreeRows()` / `collapseAllTreeRows()` on the component expand or collapse every row (call them from your own buttons through a template reference).
- Assign a new `treeConfig` object to change it.

## Rules

- The component is Eager: item fields, column names (`displayName`) and action fields (`enabled`, `label`) changed in place show the next time the host view is checked (every Zone.js tick in an Eager host; in an OnPush or zoneless host, after its `markForCheck()` or a signal change). Assign new references for `gridItems`, `columns`, `selectedItems`, `layoutModel` and `footerModel` to add, remove, hide or replace them: `hidden` on a column definition only sets its initial state.
- Bind `layoutModel` / `footerModel` to stable fields (not inline object literals) when values change, to avoid needless re-renders.
- `rowSelectionMode` defaults to `true` (clicking a row selects it). Set `false` when rows open a detail pane or have interactive content.
- Defaults: `selectionType` = `Single`, `layoutModel.compact` = `true`, `disableUnsort` = `true`, column header menu is opt-in (`enableColumnActions`).
- `virtualScrolling` requires `serverDrivenDatagrid` and uses `dataRange` instead of `gridItems`. Rows are fixed height and there are no expandable rows.
- Always set `trackByGridItemProperty` (or `trackByFunction`) when you replace the `gridItems` array, so rows are not recreated (client and server mode).
- Localize with `[datagridLabels]` (`Partial<DatagridStrings>`) or by providing `DatagridStrings` / `DatagridFiltersStrings`.

## References

- API: `@clr/addons/types/clr-addons-datagrid.d.ts`, `@clr/addons/types/clr-addons-datagrid-filters.d.ts`
- Docs: `@clr/addons/datagrid/README.md`
