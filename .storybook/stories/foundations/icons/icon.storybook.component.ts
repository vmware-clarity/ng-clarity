/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import {
  chartCollectionAliases,
  chartCollectionIcons,
  ClarityIcons,
  ClrIcon,
  commerceCollectionAliases,
  commerceCollectionIcons,
  coreCollectionAliases,
  coreCollectionIcons,
  essentialCollectionAliases,
  essentialCollectionIcons,
  IconAlias,
  IconShapeTuple,
  mediaCollectionAliases,
  mediaCollectionIcons,
  miniCollectionAliases,
  miniCollectionIcons,
  socialCollectionAliases,
  socialCollectionIcons,
  technologyCollectionAliases,
  technologyCollectionIcons,
  textEditCollectionAliases,
  textEditCollectionIcons,
  travelCollectionAliases,
  travelCollectionIcons,
} from '@clr/angular/icon';

const ICON_COLLECTIONS: { name: string; icons: IconShapeTuple[]; aliases: IconAlias[] }[] = [
  { name: 'core', icons: coreCollectionIcons, aliases: coreCollectionAliases },
  { name: 'essential', icons: essentialCollectionIcons, aliases: essentialCollectionAliases },
  { name: 'chart', icons: chartCollectionIcons, aliases: chartCollectionAliases },
  { name: 'commerce', icons: commerceCollectionIcons, aliases: commerceCollectionAliases },
  { name: 'media', icons: mediaCollectionIcons, aliases: mediaCollectionAliases },
  { name: 'mini', icons: miniCollectionIcons, aliases: miniCollectionAliases },
  { name: 'social', icons: socialCollectionIcons, aliases: socialCollectionAliases },
  { name: 'technology', icons: technologyCollectionIcons, aliases: technologyCollectionAliases },
  { name: 'text-edit', icons: textEditCollectionIcons, aliases: textEditCollectionAliases },
  { name: 'travel', icons: travelCollectionIcons, aliases: travelCollectionAliases },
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

    ClarityIcons.addIcons(...collection.icons);
    ClarityIcons.addAliases(...collection.aliases);

    this.icons = [
      ...collection.icons.map(([name]) => name),
      ...collection.aliases.flatMap(([, aliasNames]) => aliasNames),
    ].sort();
  }
}
