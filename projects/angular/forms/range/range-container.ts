/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  AfterContentChecked,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  effect,
  ElementRef,
  forwardRef,
  Input,
  Optional,
  Renderer2,
  signal,
} from '@angular/core';
import {
  ClrAbstractContainer,
  ControlClassService,
  ControlIdService,
  LayoutService,
  NgControlService,
} from '@clr/angular/forms/common';

import { ClrRange } from './range';

@Component({
  selector: 'clr-range-container',
  template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [ngClass]="controlClass()">
      <div class="clr-range-wrapper" [class.progress-fill]="hasProgress">
        <ng-content select="[clrRange]"></ng-content>
        @if (hasProgress) {
          <span class="fill-input" [style.width]="getRangeProgressFillWidth()"></span>
        }
      </div>
      @if (showHelper) {
        <ng-content select="clr-control-helper"></ng-content>
      }
      @if (showInvalid) {
        <ng-content select="clr-control-error"></ng-content>
      }
      @if (showValid) {
        <ng-content select="clr-control-success"></ng-content>
      }
    </div>
  `,
  host: {
    '[class.clr-form-control]': 'true',
    '[class.clr-form-control-disabled]': 'controlState().disabled',
    '[class.clr-row]': 'addGrid()',
  },
  providers: [NgControlService, ControlIdService, ControlClassService],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrRangeContainer extends ClrAbstractContainer implements AfterContentChecked {
  private readonly progress = signal(false);
  private readonly bounds = signal<RangeBounds | null>(null, { equal: sameBounds });
  private readonly trackWidth = signal(0);
  private readonly input = contentChild(
    forwardRef(() => ClrRange),
    { read: ElementRef<HTMLInputElement> }
  );

  constructor(
    @Optional() layoutService: LayoutService,
    controlClassService: ControlClassService,
    ngControlService: NgControlService,
    /** @deprecated No longer used. Kept so subclasses calling `super()` with five arguments still compile. */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    renderer?: Renderer2,
    /** @deprecated No longer used. Kept so subclasses calling `super()` with five arguments still compile. */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    idService?: ControlIdService
  ) {
    super(layoutService, controlClassService, ngControlService);

    // The width follows layout, for example a tab or a modal that shows the range, so it is observed.
    effect(onCleanup => {
      const input = this.input()?.nativeElement;
      if (!this.progress() || !input || typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(() => this.trackWidth.set(input.offsetWidth));
      observer.observe(input);
      onCleanup(() => observer.disconnect());
    });
  }

  @Input('clrRangeHasProgress')
  get hasProgress() {
    return this.progress();
  }
  set hasProgress(val: boolean) {
    this.progress.set(!!val);
  }

  // Consumer bindings set min and max before this hook runs, so they are read here, during the consumer's check.
  ngAfterContentChecked() {
    const input = this.input()?.nativeElement;
    if (input) {
      this.bounds.set({ min: +input.min, max: +input.max });
    }
  }

  getRangeProgressFillWidth(): string {
    const bounds = this.bounds();
    const value = this.control ? (this.controlState().value as number) : undefined;
    return bounds ? rangeFillWidth(bounds, this.trackWidth(), value) : '';
  }
}

interface RangeBounds {
  min: number;
  max: number;
}

function sameBounds(a: RangeBounds | null, b: RangeBounds | null) {
  return a?.min === b?.min && a?.max === b?.max;
}

/** Width in pixels of the progress fill for a range input. Without a value the thumb sits in the middle. */
function rangeFillWidth({ min, max }: RangeBounds, width: number, value: number | undefined): string {
  if (min === 0 && max === 0) {
    max = 100;
  }
  const current = value !== undefined ? value : (min + max) / 2;
  const percent = ((current - min) * 100) / (max - min);
  return (percent * width) / 100 + 'px';
}
