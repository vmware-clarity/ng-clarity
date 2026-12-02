/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CdkTrapFocus } from '@angular/cdk/a11y';
import { formatDate } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  LOCALE_ID,
  OnChanges,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { ClrBadge } from '@clr/angular/emphasis/badge';
import { ClrLabel } from '@clr/angular/emphasis/label';
import { angleIcon, ClarityIcons, ClrIcon, windowCloseIcon } from '@clr/angular/icon';
import {
  ClrPopoverContent,
  ClrPopoverHostDirective,
  ClrPopoverPosition,
  ClrPopoverService,
  ClrPopoverType,
  ClrStopEscapePropagationDirective,
} from '@clr/angular/popover/common';
import { ClrTooltip, ClrTooltipContent, ClrTooltipTrigger } from '@clr/angular/popover/tooltip';
import { uniqueIdFactory } from '@clr/angular/utils';

import { FilterEditorComponent } from '../advanced-filters/filter-editor.component';
import { DatagridFiltersStrings } from '../datagrid-filters-strings.service';
import { ComparisonOperator, TimeSpan } from '../model/datagrid-filters.enums';
import {
  DateTimePropertyDefinition,
  EnumPropertyDefinition,
  FilterablePropertyDefinition,
  NumericPropertyDefinition,
  PropertyFilter,
} from '../model/datagrid-filters.interfaces';
import { dateTimeEditorState, parseLocalDateTime } from '../model/date-time-editor-state';

@Component({
  selector: 'appfx-manage-filter',
  templateUrl: 'manage-filter.component.html',
  styleUrls: ['manage-filter.component.scss', '../common-styles.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [ClrPopoverHostDirective],
  imports: [
    ClrLabel,
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    ClrTooltip,
    ClrTooltipTrigger,
    ClrBadge,
    ClrIcon,
    ClrPopoverContent,
    ClrTooltipContent,
    CdkTrapFocus,
    FilterEditorComponent,
  ],
})
export class ManageFilterComponent implements OnInit, OnChanges {
  // The filter to be managed
  @Input() propertyFilter!: PropertyFilter;
  @Input() filterProperty!: FilterablePropertyDefinition;
  @Input() predefined = false;

  @Output() filterRemoved = new EventEmitter<void>();

  readonly popoverId = uniqueIdFactory();
  readonly popoverPosition = ClrPopoverPosition.BOTTOM_LEFT;
  readonly popoverType = ClrPopoverType.DROPDOWN;
  managedProperty!: FilterablePropertyDefinition;

  /**
   * Event emitter to tell hosting view that filtering criteria have changed
   */
  @Output() filterCriteriaChange: EventEmitter<PropertyFilter> = new EventEmitter<PropertyFilter>();

  primaryConditionDisplayText = '';
  secondaryConditionDisplayText = '';
  /**
   * The pill's accessible name: the visible pill text first (WCAG 2.5.3), then the other conditions in place of the
   * +N badge, then the edit hint, e.g. "VM Name: Contains web And Equals: db, Edit filter".
   */
  editFilterAriaLabel = '';
  /** The full filter shown in the pill's tooltip, e.g. "VM Name Contains: web And Equals: db". Visual only. */
  tooltipText = '';

  private readonly locale = inject(LOCALE_ID);
  private readonly popoverService = inject(ClrPopoverService);
  private pillButtonRef?: ElementRef<HTMLButtonElement>;
  private readonly noDisplayValueOperators: ComparisonOperator[] = [
    ComparisonOperator.IsEmpty,
    ComparisonOperator.LastDay,
    ComparisonOperator.LastWeek,
    ComparisonOperator.LastMonth,
    ComparisonOperator.LastYear,
  ];

  constructor(public filterStrings: DatagridFiltersStrings) {
    ClarityIcons.addIcons(angleIcon, windowCloseIcon);
  }

  /**
   * The pill button sits inside clr-tooltip, which provides its own popover service.
   * Register it as the filter popover origin here instead of using clrPopoverOrigin.
   */
  @ViewChild('pillButton', { static: true })
  set pillButton(button: ElementRef<HTMLButtonElement>) {
    this.pillButtonRef = button;
    if (button) {
      this.popoverService.origin = button;
    }
  }

  get open(): boolean {
    return this.popoverService.open;
  }

  get active(): boolean {
    return !!this.propertyFilter?.criteria.length;
  }

  get additionalConditions(): number {
    return this.isDateTimeProperty(this.managedProperty)
      ? 0
      : Math.max(0, (this.propertyFilter?.criteria.length || 0) - 1);
  }

  get pillText(): string {
    if (!this.active) {
      return this.managedProperty.displayName;
    }
    // FIELD_NAME: CONDITION VALUE, e.g. "VM Name: Contains linux". The +N badge is rendered separately.
    return this.managedProperty.displayName + ': ' + this.pillCondition;
  }

  /** The CONDITION VALUE part of an active pill, e.g. "Contains linux". Empty for an inactive pill. */
  get pillCondition(): string {
    return this.active ? this.displayFilterValue(0, true) : '';
  }

  ngOnChanges(): void {
    this.ngOnInit();
  }

  ngOnInit() {
    // The editor for the field's type is chosen by appfx-filter-editor.
    this.managedProperty = this.propertyFilter?.criteria[0]?.filterableProperty || this.filterProperty;
    this.updateDisplayValues();
  }

  togglePopover(event: MouseEvent): void {
    this.popoverService.toggleWithEvent(event);
  }

  removeFilter(): void {
    this.close();
    this.filterRemoved.emit();
  }

  /** Focuses the pill button, e.g. when the filter bar moves focus to the first pill. */
  focus(): void {
    this.pillButtonRef?.nativeElement.focus();
  }

  onFilterCriteriaChange(propertyFilter: PropertyFilter) {
    this.close();
    if (propertyFilter) {
      if (propertyFilter.criteria.length) {
        this.filterCriteriaChange.emit(propertyFilter);
      } else {
        this.filterRemoved.emit();
      }
    }
  }

  private close(): void {
    this.popoverService.open = false;
    this.popoverService.focusOrigin();
  }

  private updateDisplayValues(): void {
    const editHint = ', ' + this.filterStrings.editFilterText;
    if (!this.active) {
      this.primaryConditionDisplayText = '';
      this.secondaryConditionDisplayText = '';
      this.tooltipText = this.managedProperty.displayName;
      this.editFilterAriaLabel = this.pillText + editHint;
      return;
    }
    this.primaryConditionDisplayText = this.displayFilterValue(0);
    this.secondaryConditionDisplayText = '';
    let otherConditions = '';
    if (this.propertyFilter.criteria.length > 1 && !this.isDateTimeProperty(this.managedProperty)) {
      this.secondaryConditionDisplayText = this.displayFilterValue(1);
      const conjoiner = ' ' + this.filterStrings.getConjoinerDisplayName(this.propertyFilter.operator) + ' ';
      otherConditions =
        conjoiner +
        this.propertyFilter.criteria
          .slice(1)
          .map((_, index) => this.displayFilterValue(index + 1))
          .join(conjoiner);
    }
    this.tooltipText = this.managedProperty.displayName + ' ' + this.primaryConditionDisplayText + otherConditions;
    this.editFilterAriaLabel = this.pillText + otherConditions + editHint;
  }

  /**
   * @param compact Pill format without the colon after the operator: "Contains linux" instead of "Contains: linux".
   */
  private displayFilterValue(index: number, compact = false): string {
    if (this.isDateTimeProperty(this.managedProperty)) {
      return this.displayDateTimeFilter(compact);
    }
    if (this.propertyFilter.criteria[index].operator === ComparisonOperator.IsEmpty) {
      return this.operatorDisplayName(this.propertyFilter.criteria[index].operator);
    }
    const property = this.propertyFilter.criteria[index].filterableProperty;
    let value = this.propertyFilter.criteria[index].value;
    if (this.isEnumProperty(property)) {
      const enumProperty: EnumPropertyDefinition = property as EnumPropertyDefinition;
      value = enumProperty.values.get(this.propertyFilter.criteria[index].value) ?? value;
    } else if (this.isNumericUnitFilterProperty(property)) {
      const state = this.propertyFilter.editorState;
      value =
        (state?.values?.[index] ?? value) +
        ' ' +
        this.filterStrings.getUnitDisplayName(state?.units?.[index] ?? property.unit);
    }
    return this.operatorDisplayName(this.propertyFilter.criteria[index].operator) + (compact ? ' ' : ': ') + value;
  }

  /**
   * Date-time pill text, built from this filter only (its editor state, or what its criteria express),
   * never from the shared field definition. Dates use the locale's medium date format.
   */
  private displayDateTimeFilter(compact = false): string {
    const separator = compact ? ' ' : ': ';
    const state = dateTimeEditorState(this.propertyFilter);

    // dateTimeEditorState always sets the operator; the check only narrows the type.
    if (!state || state.operator === undefined) {
      // Criteria with no date-time meaning (e.g. a custom preset): show them as they are.
      const predicate = this.propertyFilter.criteria[0];
      return this.operatorDisplayName(predicate.operator) + separator + this.formatDateTimeValue(predicate.value);
    }
    const operator = state.operator;
    if (operator === ComparisonOperator.CustomRange) {
      return (
        this.filterStrings.fromLabel +
        separator +
        this.formatDateTimeValue(state.value) +
        ' ' +
        this.filterStrings.toLabel +
        separator +
        this.formatDateTimeValue(state.valueTo)
      );
    } else if (this.isNoDisplayValueOperator(operator)) {
      return this.operatorDisplayName(operator);
    } else if (operator === ComparisonOperator.TimeSpan) {
      return (
        this.operatorDisplayName(operator) +
        separator +
        state.timeSpanValue +
        ' ' +
        this.filterStrings.getTimeSpanDisplayName(state.timeSpan as TimeSpan)
      );
    }
    return this.operatorDisplayName(operator) + separator + this.formatDateTimeValue(state.value);
  }

  private isNoDisplayValueOperator(operator: ComparisonOperator): boolean {
    return this.noDisplayValueOperators.includes(operator);
  }

  private formatDateTimeValue(dateTime: string | undefined): string {
    const parsed = parseLocalDateTime(dateTime);
    if (!parsed) {
      return dateTime ?? '';
    }
    const includeSeconds = (this.managedProperty as DateTimePropertyDefinition).includeSeconds;
    const date = formatDate(parsed.date, 'mediumDate', this.locale);
    return parsed.hasTime
      ? date + ' ' + formatDate(parsed.date, includeSeconds ? 'mediumTime' : 'shortTime', this.locale)
      : date;
  }

  private isEnumProperty(property: FilterablePropertyDefinition): property is EnumPropertyDefinition {
    return property instanceof EnumPropertyDefinition;
  }

  private isNumericProperty(property: FilterablePropertyDefinition): property is NumericPropertyDefinition {
    return property instanceof NumericPropertyDefinition;
  }

  private isDateTimeProperty(property: FilterablePropertyDefinition): property is DateTimePropertyDefinition {
    return property instanceof DateTimePropertyDefinition;
  }

  private isNumericUnitFilterProperty(property: FilterablePropertyDefinition): boolean {
    return this.isNumericProperty(property) && property.unit !== undefined;
  }

  private operatorDisplayName(operator: ComparisonOperator): string {
    return this.filterStrings.getOperatorDisplayName(operator);
  }
}
