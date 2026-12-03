/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ChangeDetectionStrategy,
  Component,
  HostBinding,
  Input,
  linkedSignal,
  OnChanges,
  OnDestroy,
  OnInit,
  Optional,
  SimpleChanges,
  WritableSignal,
} from '@angular/core';
import { ZoomLevel, zoomLevelOf, ZoomLevelService } from '@clr/addons/a11y';

import { PropertyViewConfigProvider } from '../property-view-config-provider';
import {
  PropertyViewLinkModel,
  PropertyViewModelType,
  PropertyViewPropertyModel,
  PropertyViewPropertyValueComponentModel,
  PropertyViewPropertyValueModel,
} from '../property-view.model';

@Component({
  selector: '[appfx-property-view-property]',
  standalone: false,
  templateUrl: 'property-view-property.component.html',
  styleUrls: ['property-view-property.component.scss'],
  // Stays Eager: see PropertyViewComponent.
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class PropertyViewPropertyComponent implements OnInit, OnChanges, OnDestroy {
  readonly PropertyViewModelType = PropertyViewModelType;

  @Input() data!: PropertyViewPropertyModel;

  propertyValueModelContent!: PropertyViewPropertyValueModel[];

  propertyValueComponentModelContent!: PropertyViewPropertyValueComponentModel<unknown>[];

  private readonly zoomed4x: WritableSignal<boolean>;

  constructor(
    public propertyViewConfigProvider: PropertyViewConfigProvider,
    @Optional() zoomLevelService?: ZoomLevelService
  ) {
    const zoomLevel = zoomLevelOf(zoomLevelService);
    this.zoomed4x = linkedSignal(() => zoomLevel() === ZoomLevel.x4);
  }

  @HostBinding('class.zoom4x')
  get is4xZoomed(): boolean {
    return this.zoomed4x();
  }

  /** @deprecated The value follows `ZoomLevelService`. A value set here lasts until the next zoom change. */
  set is4xZoomed(value: boolean) {
    this.zoomed4x.set(value);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data) {
      this.propertyValueModelContent = this.data?.content.filter(
        value => value.type === PropertyViewModelType.PropertyValue
      ) as PropertyViewPropertyValueModel[];

      this.propertyValueComponentModelContent = this.data?.content.filter(
        value => value.type === PropertyViewModelType.PropertyValueComponent
      ) as PropertyViewPropertyValueComponentModel<unknown>[];
    }
  }

  handleLinkClick(link: PropertyViewLinkModel): void {
    link.clickHandler();
  }

  getValueTrackingId(index: number) {
    return index;
  }

  /** @deprecated The component no longer needs initialization. Kept so that `super.ngOnInit()` calls compile. */
  ngOnInit(): void {
    // Intentionally empty.
  }

  /** @deprecated The component holds no subscription anymore. Kept so that `super.ngOnDestroy()` calls compile. */
  ngOnDestroy(): void {
    // Intentionally empty.
  }
}
