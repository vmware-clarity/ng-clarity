/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgClass, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { angleIcon, ClarityIcons, ClrIcon } from '@clr/angular/icon';
import {
  ClrIfOpen,
  ClrPopoverContent,
  ClrPopoverHostDirective,
  ClrStopEscapePropagationDirective,
} from '@clr/angular/popover/common';
import { ClrDropdown, ClrDropdownItem, ClrDropdownMenu, ClrDropdownTrigger } from '@clr/angular/popover/dropdown';

import { PropertyViewStrings } from '../property-view-strings.service';
import { PropertyViewActionModel, PropertyViewModelType, PropertyViewSectionModel } from '../property-view.model';
import { PropertyViewMessageComponent } from './property-view-message.component';
import { PropertyViewPropertyComponent } from './property-view-property.component';

@Component({
  selector: '[appfx-property-view-section]',
  templateUrl: 'property-view-section.component.html',
  styleUrls: ['property-view-section.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    NgIf,
    ClrIcon,
    NgClass,
    ClrStopEscapePropagationDirective,
    ClrPopoverHostDirective,
    ClrDropdown,
    ClrDropdownTrigger,
    ClrIfOpen,
    ClrPopoverContent,
    ClrDropdownMenu,
    NgFor,
    ClrDropdownItem,
    PropertyViewMessageComponent,
    PropertyViewPropertyComponent,
  ],
})
export class PropertyViewSectionComponent {
  readonly PropertyViewModelType = PropertyViewModelType;

  @Input() data!: PropertyViewSectionModel;

  @Input() expanded!: boolean;

  @Input() componentId!: string;

  @Output() expandedChange: EventEmitter<boolean>;

  constructor(public propertyViewStrings: PropertyViewStrings) {
    ClarityIcons.addIcons(angleIcon);
    this.expandedChange = new EventEmitter<boolean>();
  }

  toggleExpandedState(): void {
    this.expandedChange.emit(!this.expanded);
  }

  handleActionClick(action: PropertyViewActionModel): void {
    if (!action.isEnabled) {
      return;
    }

    action.clickHandler();
  }

  getContentTrackingId(index: number) {
    return index;
  }

  getSectionTitleToggleButtonAriaLabel() {
    return this.getFormattedLabel(this.propertyViewStrings.toggle);
  }

  /**
   * Returns unique formatted label if title is not null,
   * otherwise sets static label without any placeholder
   */
  private getFormattedLabel(label: string) {
    return label.replace('{0} ', this.data.title ? this.data.title + ' ' : '');
  }
}
