/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgClass } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  Input,
  OnDestroy,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { angleIcon, ClarityIcons, ClrIcon } from '@clr/angular/icon';
import { startWith, Subscription } from 'rxjs';

import { ClrWizardStepnavLayout } from './interfaces/wizard-stepnav-layout';
import { PageCollectionService } from './providers/page-collection.service';
import { WizardNavigationService } from './providers/wizard-navigation.service';
import { ClrWizardStepnavItem } from './wizard-stepnav-item';

@Component({
  selector: 'clr-wizard-stepnav',
  template: `
    @if (showScrollLeftButton && stepnavLayout === 'horizontal') {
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
        'clr-wizard-stepnav-nav--with-one-scroll-button': showScrollLeftButton || showScrollRightButton,
        'clr-wizard-stepnav-nav--with-two-scroll-buttons': showScrollLeftButton && showScrollRightButton,
      }"
      [attr.aria-label]="label"
    >
      <ol class="clr-wizard-stepnav-list">
        @for (page of pageService.pages; track page; let i = $index) {
          <li clr-wizard-stepnav-item [page]="page" class="clr-wizard-stepnav-item">
            {{ i + 1 }}
          </li>
        }
      </ol>
    </nav>

    @if (showScrollRightButton && stepnavLayout === 'horizontal') {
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
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrIcon, NgClass, ClrWizardStepnavItem],
})
export class ClrWizardStepnav implements AfterViewInit, OnDestroy {
  @Input() label?: string;

  protected showScrollLeftButton = false;
  protected showScrollRightButton = false;

  @ViewChildren(ClrWizardStepnavItem) private readonly stepnavItems!: QueryList<ClrWizardStepnavItem>;

  private subscription: Subscription | undefined;
  private intersectionObserver: IntersectionObserver | undefined;
  private firstItemVisible = true;
  private lastItemVisible = true;

  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  constructor(
    public pageService: PageCollectionService,
    private navService: WizardNavigationService,
    private elementRef: ElementRef<HTMLElement>
  ) {
    ClarityIcons.addIcons(angleIcon);
  }

  protected get stepnavLayout() {
    return this.navService.stepnavLayout;
  }

  ngAfterViewInit() {
    if (this.stepnavLayout === ClrWizardStepnavLayout.HORIZONTAL) {
      const intersectionObserver = this.createIntersectionObserver();
      this.intersectionObserver = intersectionObserver;

      this.stepnavItems.notifyOnChanges();
      this.subscription = this.stepnavItems.changes.pipe(startWith(undefined)).subscribe(() => {
        this.observeEdgeItems(intersectionObserver);
      });
    }
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
    this.intersectionObserver?.disconnect();
  }

  protected scrollLeft() {
    this.scroll('left');
  }

  protected scrollRight() {
    this.scroll('right');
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

        this.showScrollLeftButton = !this.firstItemVisible;
        this.showScrollRightButton = !this.lastItemVisible;
        // IntersectionObserver callbacks are not template events, so they do not schedule change detection.
        this.changeDetectorRef.markForCheck();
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
