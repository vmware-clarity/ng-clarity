/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Directive, HostBinding, linkedSignal, OnDestroy, OnInit, Optional, WritableSignal } from '@angular/core';

import { ZoomLevel } from './zoom-level.model';
import { zoomLevelOf, ZoomLevelService } from './zoom-level.service';

@Directive({ selector: '[zoomLevelIndicator]', standalone: false })
export class ZoomLevelIndicatorDirective implements OnInit, OnDestroy {
  private readonly level: WritableSignal<ZoomLevel | undefined>;

  constructor(@Optional() zoomLevelService: ZoomLevelService) {
    this.level = linkedSignal(zoomLevelOf(zoomLevelService));
  }

  @HostBinding('class')
  get zoomLevel(): ZoomLevel | undefined {
    return this.level();
  }

  /** @deprecated The zoom level follows `ZoomLevelService`. A value set here lasts until the next zoom change. */
  set zoomLevel(zoomLevel: ZoomLevel | undefined) {
    this.level.set(zoomLevel);
  }

  /** @deprecated The directive no longer needs initialization. Kept so that `super.ngOnInit()` calls compile. */
  ngOnInit(): void {
    // Intentionally empty.
  }

  /** @deprecated The directive holds no subscription anymore. Kept so that `super.ngOnDestroy()` calls compile. */
  ngOnDestroy(): void {
    // Intentionally empty.
  }
}
