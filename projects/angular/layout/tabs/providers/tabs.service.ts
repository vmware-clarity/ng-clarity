/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { computed, Injectable, signal, ViewContainerRef } from '@angular/core';

import { TabsLayout } from '../enums/tabs-layout.enum';
import { ClrTab } from '../tab';

@Injectable()
export class TabsService {
  tabContentViewContainer!: ViewContainerRef;

  // Signals, so that the OnPush tabs views refresh when tabs are added or removed, or the layout is set from code.
  private readonly _layout = signal<TabsLayout | string>(TabsLayout.HORIZONTAL);
  private readonly _children = signal<ClrTab[]>([]);
  private readonly _activeTab = computed(() => this.children.find(tab => tab.active));
  private readonly _overflowTabs = computed(() =>
    this.layout === TabsLayout.VERTICAL ? [] : this.children.filter(tab => tab.tabLink.inOverflow)
  );

  get layout(): TabsLayout | string {
    return this._layout();
  }
  set layout(layout: TabsLayout | string) {
    this._layout.set(layout);
  }

  get children() {
    return this._children();
  }

  get activeTab() {
    return this._activeTab();
  }

  get overflowTabs() {
    return this._overflowTabs();
  }

  register(tab: ClrTab) {
    this._children.update(children => [...children, tab]);
  }

  unregister(tab: ClrTab) {
    this._children.update(children => children.filter(child => child !== tab));
  }
}
