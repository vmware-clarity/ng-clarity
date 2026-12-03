/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ChangeDetectionStrategy,
  Component,
  EmbeddedViewRef,
  Inject,
  Input,
  OnDestroy,
  Optional,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { IF_ACTIVE_ID, IfActiveService } from '@clr/angular/utils';

import { TabsService } from './providers/tabs.service';

let nbTabContentComponents = 0;

@Component({
  selector: 'clr-tab-content',
  template: `
    <ng-template #tabContentProjectedRef>
      <section
        [id]="tabContentId"
        role="tabpanel"
        class="tab-content"
        [class.active]="active"
        [hidden]="!active"
        [attr.aria-labelledby]="ariaLabelledBy"
        [attr.aria-hidden]="!active"
      >
        <ng-content></ng-content>
      </section>
    </ng-template>
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ClrTabContent implements OnDestroy {
  private viewRef!: EmbeddedViewRef<ClrTabContent>;
  private readonly defaultTabContentId: string;
  private _tabContentId: string;

  constructor(
    @Optional() public ifActiveService: IfActiveService,
    @Optional() @Inject(IF_ACTIVE_ID) public id: number,
    @Optional() private tabsService: TabsService
  ) {
    if (!ifActiveService || !tabsService || id === null || id === undefined) {
      throw new Error('clrTabLink and clr-tab-content should only be used inside of a clr-tabs');
    }

    this.defaultTabContentId = 'clr-tab-content-' + nbTabContentComponents++;
    this._tabContentId = this.defaultTabContentId;
  }

  @Input('id')
  get tabContentId(): string {
    return this._tabContentId;
  }
  set tabContentId(value: string | null | undefined) {
    this._tabContentId = value ?? this.defaultTabContentId;
  }

  get active() {
    return this.ifActiveService.current === this.id;
  }

  get ariaLabelledBy(): string | undefined {
    return this.tabsService.children.find(tab => tab.tabLink.id === this.id)?.tabLink?.tabLinkId;
  }

  // The template must be applied on the top-down phase of view-child initialization to prevent
  // components in the content from initializing before a content container exists.
  // Some child components need their container for sizing calculations.
  @ViewChild('tabContentProjectedRef', { static: true })
  private set templateRef(value: TemplateRef<ClrTabContent>) {
    this.viewRef = this.tabsService.tabContentViewContainer.createEmbeddedView(value);
  }

  ngOnDestroy(): void {
    const index = this.tabsService.tabContentViewContainer.indexOf(this.viewRef);
    if (index > -1) {
      this.tabsService.tabContentViewContainer.remove(index);
    }
  }
}
