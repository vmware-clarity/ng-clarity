/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  inject,
  Injector,
  Input,
  Output,
  Renderer2,
  signal,
  ViewChild,
} from '@angular/core';
import { ClrLoadingState, LoadingListener, noopAnimations } from '@clr/angular/utils';

// minimum width to fit loading spinner
const MIN_BUTTON_WIDTH = 42;

@Component({
  selector: 'button[clrLoading]',
  template: `
    <span>
      @switch (state) {
        @case (buttonState.LOADING) {
          <span [animate.enter]="enterClass" [animate.leave]="leaveClass" class="spinner spinner-inline"></span>
        }
        @case (buttonState.SUCCESS) {
          <span
            #checkMark
            [animate.leave]="leaveClass"
            [class]="checkMarkClass"
            class="spinner spinner-inline spinner-check"
          ></span>
        }
        @case (buttonState.DEFAULT) {
          <span [animate.enter]="enterClass" class="clr-loading-btn-content">
            <ng-content></ng-content>
          </span>
        }
      }
    </span>
  `,
  providers: [{ provide: LoadingListener, useExisting: ClrLoadingButton }],
  host: { '[attr.disabled]': "disabled? '' : null" },
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrLoadingButton implements LoadingListener {
  @Output('clrLoadingChange') clrLoadingChange = new EventEmitter<ClrLoadingState>(false);

  buttonState = ClrLoadingState;

  /** Enter animation of the spinner and the button content: none on the first render. */
  protected enterClass = '';
  protected readonly leaveClass: string;
  protected readonly checkMarkClass: string;

  private readonly injector = inject(Injector);
  private readonly _state = signal(ClrLoadingState.DEFAULT);
  private readonly _disabled = signal(false);
  private checkMarkElement: HTMLElement | undefined;

  constructor(
    public el: ElementRef<HTMLButtonElement>,
    private renderer: Renderer2
  ) {
    // No animations at all with `provideNoopAnimations()`: the success state then ends at once.
    const noop = noopAnimations();
    this.leaveClass = noop ? '' : 'clr-loading-btn-leave';
    this.checkMarkClass = noop ? '' : 'clr-loading-btn-check';
    if (!noop) {
      afterNextRender(() => (this.enterClass = 'clr-loading-btn-enter'));
    }
    inject(DestroyRef).onDestroy(() => (this.checkMarkElement = undefined));
  }

  // A signal, so that writing the input from code also renders under OnPush.
  @Input('disabled')
  get disabled(): boolean {
    return this._disabled();
  }
  set disabled(disabled: boolean) {
    this._disabled.set(disabled);
  }

  get state(): ClrLoadingState {
    return this._state();
  }
  set state(value: ClrLoadingState) {
    this._state.set(value);
  }

  // The button goes back to its default state once the check mark animation (see `_buttons.clarity.scss`) is over:
  // done, canceled (hidden button) or not started at all (animations turned off).
  @ViewChild('checkMark')
  private set checkMark(checkMark: ElementRef<HTMLElement> | undefined) {
    const element = (this.checkMarkElement = checkMark?.nativeElement);
    if (element) {
      afterNextRender(
        () => {
          // Settled in a microtask at the earliest: the state change is emitted to the parent, not while rendering.
          // `getAnimations()` is missing in some test environments, such as jsdom.
          const animations = element.getAnimations?.() ?? [];
          Promise.allSettled(animations.map(animation => animation.finished)).then(() => this.checkMarkDone(element));
        },
        { injector: this.injector }
      );
    }
  }

  loadingStateChange(state: ClrLoadingState): void {
    if (state === this.state) {
      return;
    }
    this._state.set(state);

    switch (state) {
      case ClrLoadingState.DEFAULT:
        this.renderer.removeStyle(this.el.nativeElement, 'width');
        this.renderer.removeStyle(this.el.nativeElement, 'transform'); // for chromium render bug see issue https://github.com/vmware/clarity/issues/2700
        if (!this.disabled) {
          this.renderer.removeAttribute(this.el.nativeElement, 'disabled');
        }
        break;
      case ClrLoadingState.LOADING:
        this.setExplicitButtonWidth();
        this.renderer.setStyle(this.el.nativeElement, 'transform', 'translatez(0)'); // for chromium render bug see issue https://github.com/vmware/clarity/issues/2700
        this.renderer.setAttribute(this.el.nativeElement, 'disabled', '');
        break;
      case ClrLoadingState.SUCCESS:
        this.setExplicitButtonWidth();
        break;
      case ClrLoadingState.ERROR:
        this.loadingStateChange(ClrLoadingState.DEFAULT);
        break;
      default:
        break;
    }
    this.clrLoadingChange.emit(state);
  }

  /** Goes back to the default state, unless the check mark is gone: the success state is over already. */
  private checkMarkDone(checkMark: HTMLElement) {
    if (checkMark === this.checkMarkElement && this.state === ClrLoadingState.SUCCESS) {
      this.loadingStateChange(ClrLoadingState.DEFAULT);
    }
  }

  private setExplicitButtonWidth() {
    if (this.el.nativeElement && this.el.nativeElement.getBoundingClientRect) {
      const boundingClientRect = this.el.nativeElement.getBoundingClientRect();
      const width = Math.max(MIN_BUTTON_WIDTH, boundingClientRect.width);
      this.renderer.setStyle(this.el.nativeElement, 'width', `${width}px`);
    }
  }
}
