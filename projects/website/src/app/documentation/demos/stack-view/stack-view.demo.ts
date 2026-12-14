/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrStackViewModule } from '@clr/angular/data/stack-view';
import { ClrAlertModule } from '@clr/angular/emphasis/alert';
import { ClarityIcons, ClrIcon, ClrIconModule, exclamationTriangleIcon } from '@clr/angular/icon';

import { RemoveStackViewHeadingsDirective } from './remove-stack-view-headings.directive';
import { StackViewAngularBasicDemo } from './stack-view-angular-basic';
import { StackViewAngularLazyloadDemo } from './stack-view-angular-lazyload';
import { StackViewAngularModalEditDemo } from './stack-view-angular-modal-edit';
import { StackViewStaticDemo } from './stack-view-static';
import { AiSkillComponent } from '../../../shared/ai-skill/ai-skill.component';
import { DocTabComponent } from '../../../shared/doc-tabs/doc-tab.component';
import { DocTabsComponent } from '../../../shared/doc-tabs/doc-tabs.component';
import { StyleDocsComponent } from '../../../shared/style-docs/style-docs.component';
import { ClarityDocComponent } from '../clarity-doc';

@Component({
  selector: 'clr-stack-view-demo',
  templateUrl: './stack-view.demo.html',
  host: {
    '[class.content-area]': 'true',
    '[class.dox-content-panel]': 'true',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DocTabsComponent,
    DocTabComponent,
    StackViewAngularBasicDemo,
    StackViewAngularModalEditDemo,
    StackViewAngularLazyloadDemo,
    ClrIcon,
    ClrIconModule,
    ClrAlertModule,
    StackViewStaticDemo,
    ClrStackViewModule,
    RemoveStackViewHeadingsDirective,
    StyleDocsComponent,
    AiSkillComponent,
  ],
})
export class StackViewDemo extends ClarityDocComponent {
  constructor() {
    super('stack-view');

    ClarityIcons.addIcons(exclamationTriangleIcon);
  }
}
