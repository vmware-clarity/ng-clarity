/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

export { a11ykeys } from './a11y.constants';
export {
  /**
   * @deprecated Use AppfxA11yModule import instead.
   */
  AppfxA11yModule as A11yModule,
} from './a11y.module';
export { AppfxA11yModule } from './a11y.module';
export { OverrideClrStringsDirective } from './clr-stepper-panel/override-clr-strings.directive';
export { OverflowClrTabsDirective } from './clr-tabs/overflow-clr-tabs.directive';
export { RequiredFieldLegendComponent } from './forms/required-field-legend.component';
export { ElementResizeService } from './resize/element-resize.service';
export { ZoomLevel } from './zoom/zoom-level.model';
export { ZoomLevelService, zoomLevelOf } from './zoom/zoom-level.service';
export { ZoomLevelIndicatorDirective } from './zoom/zoom-level-indicator.directive';
