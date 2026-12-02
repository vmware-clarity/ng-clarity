/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrControlLabel } from '@clr/angular/forms/common';
import { ClrInput, ClrInputContainer } from '@clr/angular/forms/input';
import { ClrSelect, ClrSelectContainer } from '@clr/angular/forms/select';
import { ClrPopoverHostDirective, ClrStopEscapePropagationDirective } from '@clr/angular/popover/common';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';

import { CompositeFiltersComponent } from './composite-filters.component';
import { DatagridFiltersStrings } from './datagrid-filters-strings.service';
import { FilterMode } from './model/datagrid-filters.enums';
import {
  EnumPropertyDefinition,
  FilterablePropertyDefinition,
  PropertyFilter,
  ToggleFilter,
} from './model/datagrid-filters.interfaces';

const enterKey = 'Enter';
const searchTermDebounceTimeMs = 2000;

/**
 * Component provides the ability to choose from quick filter (search)
 * and advanced filter (composite filters).
 */

@Component({
  selector: 'appfx-datagrid-filters',
  templateUrl: 'datagrid-filters.component.html',
  styleUrls: ['datagrid-filters.component.scss', 'common-styles.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ClrControlLabel,
    ClrSelectContainer,
    FormsModule,
    ClrSelect,
    ClrInputContainer,
    ClrInput,
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    CompositeFiltersComponent,
  ],
})
export class DataGridFiltersComponent implements OnDestroy, AfterViewInit {
  readonly quickMode: FilterMode = FilterMode.Quick;

  readonly advancedMode: FilterMode = FilterMode.Advanced;

  readonly advancedOnlyMode: FilterMode = FilterMode.AdvancedOnly;

  mode: FilterMode = FilterMode.Quick;

  selectedFilterMode: FilterMode = FilterMode.Quick;

  /**
   * Array of filterable properties
   */
  @Input() filterableProperties!: FilterablePropertyDefinition[];

  /**
   * Filters applied when the filter bar starts, e.g. a fixed default view. Read once at start-up:
   * later changes are ignored. For filters the host keeps in sync, use `propertyFilters`.
   * `presetFilters` have precedence over `propertyFilters` on initial load.
   */
  @Input() presetFilters?: PropertyFilter[];

  /**
   * Properties whose filter pills stay visible even without active criteria.
   * Use presetFilters to supply their initial values.
   */
  @Input() predefinedFilters: FilterablePropertyDefinition[] = [];

  /**
   * Enum properties shown as a field label with toggleable option pills, between the
   * predefined and the user-added pills. Selected options are combined with OR.
   */
  @Input() semiPredefinedFilters: EnumPropertyDefinition[] = [];

  /**
   * Ready-made filters shown as on/off pills in the predefined group. OFF means not applied;
   * ON applies the filter as configured.
   */
  @Input() toggleFilters: ToggleFilter[] = [];

  /**
   * Event emitter to tell hosting view that search term, used for filtering
   * has changed.
   */
  @Output() searchTermChange: EventEmitter<string> = new EventEmitter<string>();

  @Output() propertyFiltersChange: EventEmitter<PropertyFilter[]> = new EventEmitter<PropertyFilter[]>();

  protected readonly combinedMode: FilterMode = FilterMode.Combined;

  private lastSearchTerm = '';

  // When the user is typing in the search input (filter)
  // the search term change event will be fired
  // on every 2 sec.
  private searchTermDebouncer: Subject<string> = new Subject<string>();

  private unsubscribeSubject: Subject<void> = new Subject<void>();

  private _propertyFilters: PropertyFilter[] = [];

  private _searchTerm = '';

  constructor(public filterStrings: DatagridFiltersStrings) {}

  /**
   * Quick, Advanced, AdvancedOnly or Combined. Default Quick.
   */
  @Input()
  set filterMode(filterMode: FilterMode) {
    if (filterMode !== null && filterMode !== undefined) {
      this.mode = filterMode;
    }
  }

  /**
   * The active filters, including toggle filters that are ON. Supports two-way binding:
   * `[(propertyFilters)]="filters"`. A new value replaces the active filters without emitting
   * `propertyFiltersChange`.
   */
  @Input()
  get propertyFilters(): PropertyFilter[] {
    return this._propertyFilters;
  }

  set propertyFilters(filters: PropertyFilter[] | null | undefined) {
    this._propertyFilters = filters ?? [];
  }

  /**
   * The quick search text. Supports two-way binding: `[(searchTerm)]="search"`, e.g. to restore a saved view.
   * A new value replaces the search text without emitting `searchTermChange`.
   */
  @Input()
  get searchTerm(): string {
    return this._searchTerm;
  }

  set searchTerm(searchTerm: string | null | undefined) {
    // The host passes back the term just emitted (e.g. [(searchTerm)]), which doSearch trimmed. The search box
    // keeps the text as typed, e.g. "web   " instead of "web".
    if (searchTerm === this.lastSearchTerm && searchTerm === this._searchTerm.trim()) {
      return;
    }
    this._searchTerm = searchTerm ?? '';
    // The host already has this term, so only a different one typed later is emitted. The search box keeps the
    // text as given; only this "last emitted" value is trimmed, because doSearch trims before comparing.
    // Untrimmed, restoring " web " would emit "web".
    this.lastSearchTerm = this._searchTerm.trim();
    // Replaces text the user typed but that was not emitted yet.
    this.searchTermDebouncer.next(this._searchTerm);
  }

  ngAfterViewInit() {
    this.searchTermDebouncer
      .pipe(debounceTime(searchTermDebounceTimeMs), distinctUntilChanged(), takeUntil(this.unsubscribeSubject))
      .subscribe((search: string) => {
        this.doSearch(search);
      });
  }

  ngOnDestroy() {
    this.unsubscribeSubject.next();
    this.unsubscribeSubject.complete();
  }

  onFilterModeChange() {
    // Reset quick search data when switching to advanced mode
    if (this.selectedFilterMode === FilterMode.Advanced && !!this.searchTerm) {
      this._searchTerm = '';
      this.doSearch(this.searchTerm);
      // Clear debouncer last value
      this.searchTermDebouncer.next(this.searchTerm);
    }
    // Clear applied filters when switching to quick mode
    if (this.selectedFilterMode === FilterMode.Quick && this.propertyFilters.length > 0) {
      this.propertyFilters = [];
      this.propertyFiltersChange.emit([]);
    }
  }

  onFilterCriteriaChange(propertyFilters: PropertyFilter[]) {
    // Keep the last emitted state, so the filter bar starts from it when it is shown again (e.g. after Quick mode).
    this.propertyFilters = propertyFilters;
    this.propertyFiltersChange.emit(propertyFilters);
  }

  onSearchInputKeyPress(event: KeyboardEvent): void {
    if (event.key === enterKey) {
      this.doSearch(this.searchTerm);
    }
  }

  onSearchTermChanged(searchTerm: string): void {
    this._searchTerm = searchTerm;
    this.searchTermDebouncer.next(this.searchTerm);
  }

  /** Combined mode: Clear all also clears the quick search text. */
  protected onClearAll(): void {
    if (this.mode === FilterMode.Combined && this.searchTerm) {
      this._searchTerm = '';
      this.searchTermDebouncer.next(this.searchTerm);
      this.doSearch(this.searchTerm);
    }
  }

  private doSearch(search: string) {
    search = search.trim();
    if (this.lastSearchTerm !== search) {
      this.lastSearchTerm = search;
      this.searchTermChange.emit(search);
    }
  }
}
