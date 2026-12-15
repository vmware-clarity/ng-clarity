/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { AppfxMenuModule, MenuComponent } from '@clr/addons/menu';
import { ClarityIcons, ClrIcon, ellipsisVerticalIcon } from '@clr/angular/icon';

@Component({
  selector: 'clr-button-menu-demo',
  standalone: true,
  imports: [CommonModule, ClrIcon, AppfxMenuModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: 'button-menu.html',
})
export class ButtonMenuDemoComponent {
  @ViewChild('demoMenu') demoMenu!: MenuComponent;

  constructor() {
    ClarityIcons.addIcons(ellipsisVerticalIcon);
  }

  onOpenMenu(event: MouseEvent) {
    const rect = (event.currentTarget as HTMLButtonElement).getBoundingClientRect();
    this.demoMenu.close(event);
    this.demoMenu.show(event, rect.left, rect.top + rect.height);
  }

  handleAction(label: string) {
    console.log('Action:', label);
  }
}
