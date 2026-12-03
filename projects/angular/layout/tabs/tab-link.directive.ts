/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  Directive,
  ElementRef,
  HostBinding,
  HostListener,
  Inject,
  Input,
  Optional,
  ViewContainerRef,
} from '@angular/core';
import { IF_ACTIVE_ID, IfActiveService, TemplateRefContainer } from '@clr/angular/utils';

import { TabsLayout } from './enums/tabs-layout.enum';
import { TabsService } from './providers/tabs.service';
import { TABS_ID } from './tabs-id.provider';

let nbTabLinkComponents = 0;

@Directive({
  selector: '[clrTabLink]',
  host: {
    '[class.btn]': 'true',
    role: 'tab',
    type: 'button',
  },
  standalone: false,
})
export class ClrTabLink {
  templateRefContainer: TemplateRefContainer;

  private _inOverflow = false;
  private readonly defaultTabLinkId: string;
  private _tabLinkId: string;

  constructor(
    @Optional() public ifActiveService: IfActiveService,
    @Optional() @Inject(IF_ACTIVE_ID) readonly id: number,
    public el: ElementRef<HTMLElement>,
    viewContainerRef: ViewContainerRef,
    @Optional() private tabsService: TabsService,
    @Optional() @Inject(TABS_ID) public tabsId: number
  ) {
    if (!ifActiveService || !tabsService || id === null || id === undefined) {
      throw new Error('clrTabLink and clr-tab-content should only be used inside of a clr-tabs');
    }
    this.defaultTabLinkId = 'clr-tab-link-' + nbTabLinkComponents++;
    this._tabLinkId = this.defaultTabLinkId;

    // Tab links can be rendered in one of two places: in the main area or inside the overflow dropdown menu.
    // Here, we create a container so that its template can be used to create embeddedView on the fly.
    // See TabsService's renderView() method and how it's used in Tabs class for an example.
    this.templateRefContainer = viewContainerRef.createComponent(TemplateRefContainer, {
      projectableNodes: [[el.nativeElement]],
    }).instance;
  }

  @Input('id')
  @HostBinding('id')
  get tabLinkId(): string {
    return this._tabLinkId;
  }
  set tabLinkId(value: string | null | undefined) {
    this._tabLinkId = value ?? this.defaultTabLinkId;
  }

  @Input('clrTabLinkInOverflow')
  get inOverflow(): boolean {
    return this._inOverflow && this.tabsService.layout !== TabsLayout.VERTICAL;
  }
  set inOverflow(inOverflow) {
    this._inOverflow = inOverflow;
  }

  @HostBinding('class.btn-link')
  @HostBinding('class.nav-link')
  get addLinkClasses() {
    return !this.inOverflow;
  }

  @HostBinding('attr.aria-controls')
  get ariaControls(): string | undefined {
    return this.tabsService.children.find(tab => tab.tabLink === this)?.tabContent?.tabContentId;
  }

  @HostBinding('class.active')
  @HostBinding('attr.aria-selected')
  get active() {
    return this.ifActiveService.current === this.id;
  }

  @HostBinding('attr.tabindex')
  get tabindex(): 0 | -1 {
    return this.active ? 0 : -1;
  }

  @HostListener('click')
  activate() {
    this.ifActiveService.current = this.id;
  }
}
