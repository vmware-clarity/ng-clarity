/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  QueryList,
  signal,
  untracked,
  ViewChildren,
} from '@angular/core';
import { startWith, Subscription } from 'rxjs';

import { ClrWizardStepnavLayout } from './interfaces/wizard-stepnav-layout';
import { PageCollectionService } from './providers/page-collection.service';
import { WizardNavigationService } from './providers/wizard-navigation.service';
import { ClrWizardStepnavItem } from './wizard-stepnav-item';

@Component({
  selector: 'clr-wizard-stepnav',
  template: `
    @if (showScrollLeftButton() && stepnavLayout === 'horizontal') {
      <button
        type="button"
        class="btn btn-sm btn-icon clr-wizard-stepnav-scroll-button-left"
        (click)="scrollLeft()"
        tabindex="-1"
      >
        <cds-icon shape="angle" direction="left"></cds-icon>
      </button>
    }

    <nav
      class="clr-wizard-stepnav-nav"
      [ngClass]="{
        'clr-wizard-stepnav-nav--with-one-scroll-button': showScrollLeftButton() || showScrollRightButton(),
        'clr-wizard-stepnav-nav--with-two-scroll-buttons': showScrollLeftButton() && showScrollRightButton(),
      }"
      [attr.aria-label]="label"
    >
      <ol class="clr-wizard-stepnav-list">
        @for (page of pageService.pagesAsArray; track page; let i = $index) {
          <li clr-wizard-stepnav-item [page]="page" class="clr-wizard-stepnav-item">
            {{ i + 1 }}
          </li>
        }
      </ol>
    </nav>

    @if (showScrollRightButton() && stepnavLayout === 'horizontal') {
      <button
        type="button"
        class="btn btn-sm btn-icon clr-wizard-stepnav-scroll-button-right"
        (click)="scrollRight()"
        tabindex="-1"
      >
        <cds-icon shape="angle" direction="right"></cds-icon>
      </button>
    }
  `,
  host: { class: 'clr-wizard-stepnav' },
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrWizardStepnav implements OnDestroy {
  protected readonly showScrollLeftButton = signal(false);
  protected readonly showScrollRightButton = signal(false);

  @ViewChildren(ClrWizardStepnavItem) private readonly stepnavItems!: QueryList<ClrWizardStepnavItem>;

  private readonly _label = signal<string | null | undefined>(undefined);
  private subscription: Subscription | undefined;
  private intersectionObserver: IntersectionObserver | undefined;
  private firstItemVisible = true;
  private lastItemVisible = true;

  constructor(
    public pageService: PageCollectionService,
    private navService: WizardNavigationService,
    private elementRef: ElementRef<HTMLElement>
  ) {
    // Runs after render in the browser, and again when the layout changes.
    afterRenderEffect(() => {
      const horizontal = this.stepnavLayout === ClrWizardStepnavLayout.HORIZONTAL;
      untracked(() => (horizontal ? this.observeScrolling() : this.stopObservingScrolling()));
    });
  }

  @Input()
  get label(): string | null | undefined {
    return this._label();
  }
  set label(value: string | null | undefined) {
    this._label.set(value);
  }

  protected get stepnavLayout() {
    return this.navService.stepnavLayout;
  }

  ngOnDestroy() {
    this.stopObservingScrolling();
  }

  protected scrollLeft() {
    this.scroll('left');
  }

  protected scrollRight() {
    this.scroll('right');
  }

  private observeScrolling() {
    if (this.intersectionObserver) {
      return;
    }

    const intersectionObserver = this.createIntersectionObserver();
    this.intersectionObserver = intersectionObserver;
    this.subscription = this.stepnavItems.changes.pipe(startWith(undefined)).subscribe(() => {
      this.observeEdgeItems(intersectionObserver);
    });
  }

  private stopObservingScrolling() {
    this.subscription?.unsubscribe();
    this.intersectionObserver?.disconnect();
    this.subscription = undefined;
    this.intersectionObserver = undefined;
    this.showScrollLeftButton.set(false);
    this.showScrollRightButton.set(false);
  }

  private createIntersectionObserver() {
    const scrollContainer = this.elementRef.nativeElement.querySelector('.clr-wizard-stepnav-list');

    return new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          const target = entry.target as HTMLElement;
          const isFirst = target === this.stepnavItems.first?.elementRef.nativeElement;
          const isLast = target === this.stepnavItems.last?.elementRef.nativeElement;

          if (isFirst) {
            this.firstItemVisible = entry.isIntersecting;
          }
          if (isLast) {
            this.lastItemVisible = entry.isIntersecting;
          }
        }

        this.showScrollLeftButton.set(!this.firstItemVisible);
        this.showScrollRightButton.set(!this.lastItemVisible);
      },
      { root: scrollContainer, threshold: 0.99 }
    );
  }

  private observeEdgeItems(intersectionObserver: IntersectionObserver) {
    intersectionObserver.disconnect();
    this.firstItemVisible = true;
    this.lastItemVisible = true;

    const first = this.stepnavItems.first;
    const last = this.stepnavItems.last;

    if (first) {
      intersectionObserver.observe(first.elementRef.nativeElement);
    }
    if (last && last !== first) {
      intersectionObserver.observe(last.elementRef.nativeElement);
    }
  }

  private scroll(direction: 'left' | 'right') {
    const scrollContainer = this.elementRef.nativeElement.querySelector('.clr-wizard-stepnav-list');
    if (!scrollContainer) {
      return;
    }

    const scrollAmount = scrollContainer.clientWidth * 0.5;

    scrollContainer.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
  }
}
