/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, HostBinding, Input } from '@angular/core';

import { ClrTimelineLayout } from './enums/timeline-layout.enum';
import { TimelineIconAttributeService } from './providers/timeline-icon-attribute.service';

@Component({
  selector: 'clr-timeline',
  template: `<ng-content></ng-content>`,
  host: { '[class.clr-timeline]': 'true', '[attr.role]': '"list"' },
  providers: [TimelineIconAttributeService],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ClrTimeline {
  @Input({
    alias: 'clrLayout',
    transform: (value: ClrTimelineLayout | null | undefined) => value ?? ClrTimelineLayout.HORIZONTAL,
  })
  layout: ClrTimelineLayout = ClrTimelineLayout.HORIZONTAL;

  @HostBinding('class.clr-timeline-vertical')
  get isVertical(): boolean {
    return this.layout === ClrTimelineLayout.VERTICAL;
  }
}
