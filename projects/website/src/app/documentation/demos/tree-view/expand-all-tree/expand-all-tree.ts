/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrTreeViewModule } from '@clr/angular/data/tree-view';

import { StackblitzExampleComponent } from '../../../../shared/stackblitz-example/stackblitz-example.component';

const EXAMPLE_HTML = `
<div class="btn-group btn-sm">
  <button type="button" class="btn" (click)="tree.expandAll()">Expand all</button>
  <button type="button" class="btn" (click)="tree.collapseAll()">Collapse all</button>
</div>

<clr-tree #tree>
  <clr-tree-node>
    Office Locations
    <clr-tree-node>
      USA
      <clr-tree-node>Palo Alto, CA (Headquarters)</clr-tree-node>
      <clr-tree-node>Seattle, WA</clr-tree-node>
    </clr-tree-node>
    <clr-tree-node #europe>
      Europe
      <div class="btn-group btn-sm">
        <button type="button" class="btn btn-link" (click)="europe.expandDescendants()">
          Expand Europe
        </button>
        <button type="button" class="btn btn-link" (click)="europe.collapseDescendants()">
          Collapse Europe
        </button>
      </div>
      <clr-tree-node>
        UK
        <clr-tree-node>London</clr-tree-node>
      </clr-tree-node>
      <clr-tree-node>
        Bulgaria
        <clr-tree-node>Sofia</clr-tree-node>
      </clr-tree-node>
    </clr-tree-node>
  </clr-tree-node>
</clr-tree>
`;

const EXAMPLE_TS = `
import { Component } from '@angular/core';
import { ClrTreeViewModule } from '@clr/angular/data/tree-view';

@Component({
  selector: 'app-example',
  templateUrl: './example.component.html',
  styleUrl: './example.component.scss',

  imports: [ClrTreeViewModule],
})
export class ExampleComponent {}
`;

@Component({
  selector: 'clr-tree-expand-all-demo',
  styleUrl: '../tree-view.demo.scss',
  templateUrl: './expand-all-tree.html',
  imports: [ClrTreeViewModule, StackblitzExampleComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ExpandAllTreeDemo {
  exampleHtml = EXAMPLE_HTML;
  exampleTs = EXAMPLE_TS;
}
