/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import {
  chartCollectionIcons,
  ClarityIcons,
  ClrIcon,
  commerceCollectionIcons,
  coreCollectionIcons,
  essentialCollectionIcons,
  IconShapeTuple,
  mediaCollectionIcons,
  miniCollectionIcons,
  socialCollectionIcons,
  technologyCollectionIcons,
  textEditCollectionIcons,
  travelCollectionIcons,
} from '@clr/angular';

const ICON_COLLECTIONS: { name: string; icons: IconShapeTuple[] }[] = [
  { name: 'core', icons: coreCollectionIcons },
  { name: 'essential', icons: essentialCollectionIcons },
  { name: 'chart', icons: chartCollectionIcons },
  { name: 'commerce', icons: commerceCollectionIcons },
  { name: 'media', icons: mediaCollectionIcons },
  { name: 'mini', icons: miniCollectionIcons },
  { name: 'social', icons: socialCollectionIcons },
  { name: 'technology', icons: technologyCollectionIcons },
  { name: 'text-edit', icons: textEditCollectionIcons },
  { name: 'travel', icons: travelCollectionIcons },
];

@Component({
  selector: 'storybook-icon-collection',
  standalone: true,
  imports: [ClrIcon],
  template: `
    <div cds-layout="vertical gap:sm">
      <p cds-text="section">{{ collectionName }} ({{ icons.length }})</p>
      <div class="icon-grid">
        @for (icon of icons; track icon) {
          <div class="icon-grid__item" [title]="icon">
            <cds-icon [shape]="icon" size="md" role="img" [attr.aria-label]="icon + ' icon'"></cds-icon>
            <span cds-text="smallcaption">{{ icon }}</span>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .icon-grid {
        display: flex;
        flex-wrap: wrap;
        gap: var(--cds-global-space-3);
      }
      .icon-grid__item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--cds-global-space-2);
        width: 80px;
        padding: var(--cds-global-space-3);
        border: var(--cds-alias-object-border-width-100) solid var(--cds-alias-object-border-color);
        border-radius: var(--cds-alias-object-border-radius-100);
        word-break: break-all;
        text-align: center;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class IconCollectionStorybookComponent implements OnInit {
  @Input() collectionName = 'core';

  icons: string[] = [];

  ngOnInit() {
    const collection = ICON_COLLECTIONS.find(c => c.name === this.collectionName);
    if (!collection) {
      return;
    }
    // Register the shapes so they render, and list only this collection's icons:
    // the shared registry also holds icons registered elsewhere.
    ClarityIcons.addIcons(...collection.icons);
    this.icons = collection.icons.map(([name]) => name).sort();
  }
}
