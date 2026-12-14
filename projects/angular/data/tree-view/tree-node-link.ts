/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { isPlatformBrowser } from '@angular/common';
import {
  AfterContentChecked,
  Directive,
  ElementRef,
  HostBinding,
  inject,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  signal,
} from '@angular/core';

@Directive({
  selector: '.clr-treenode-link',
  standalone: false,
})
export class ClrTreeNodeLink implements AfterContentChecked, OnDestroy {
  // The tree node's content container owns the roving tabindex for the whole treeitem, so
  // the link itself must be removed from the natural tab sequence to avoid a double Tab stop.
  // It remains mouse-clickable and can still be activated programmatically via .click().
  @HostBinding('attr.tabindex') tabindex = -1;

  // The app marks the link active with the `active` class (`routerLinkActive`, a class binding). The class is read
  // into a signal, so that the tree node reading `active` is refreshed when it changes: after each check of the app's
  // view, which is where bindings and `routerLinkActive` change it, and from an observer when code changes it later.
  private readonly _active = signal(false);
  private readonly classObserver: MutationObserver | undefined;

  constructor(private el: ElementRef<HTMLElement>) {
    this.updateActive();
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      // The signal write schedules change detection, the observer does not need to trigger it in Zone apps.
      this.classObserver = inject(NgZone).runOutsideAngular(() => new MutationObserver(() => this.updateActive()));
      this.classObserver.observe(el.nativeElement, { attributes: true, attributeFilter: ['class'] });
    }
  }

  get active() {
    return this._active();
  }

  ngAfterContentChecked() {
    this.updateActive();
  }

  ngOnDestroy() {
    this.classObserver?.disconnect();
  }

  activate() {
    if (this.el.nativeElement && this.el.nativeElement.click) {
      this.el.nativeElement.click();
    }
  }

  private updateActive() {
    this._active.set(this.el.nativeElement.classList.contains('active'));
  }
}
