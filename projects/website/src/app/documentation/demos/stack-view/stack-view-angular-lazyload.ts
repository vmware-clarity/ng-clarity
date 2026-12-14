/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { ClrStackBlock, ClrStackViewModule } from '@clr/angular/data/stack-view';
import { ClrSpinnerModule } from '@clr/angular/progress/spinner';

import { RemoveStackViewHeadingsDirective } from './remove-stack-view-headings.directive';
import { StackViewNgDemo } from './stack-view-ng-demo';
import { StackblitzExampleComponent } from '../../../shared/stackblitz-example/stackblitz-example.component';

const EXAMPLE = `
<clr-stack-view>
  <clr-stack-header>
    Lazily loaded children
    <button class="stack-action btn btn-sm btn-link" (click)="resetChildren()" type="button">
      Reset
    </button>
  </clr-stack-header>

  <clr-stack-block
    #lazyBlock
    [clrSbExpandable]="true"
    (clrSbExpandedChange)="fetchChildren()"
    [clrStackViewLevel]="1"
  >
    <clr-stack-label>Label 1</clr-stack-label>
    <clr-stack-content>Content 1</clr-stack-content>

    @if (children().length === 0) {
      <clr-stack-block [clrStackViewLevel]="2">
        <clr-spinner clrAssertive clrInline>Loading...</clr-spinner>
      </clr-stack-block>
    }

    @for (child of children(); track $index) {
      <clr-stack-block [clrStackViewLevel]="2">
        <clr-stack-label>{{ child.title }}</clr-stack-label>
        <clr-stack-content>{{ child.content }}</clr-stack-content>
      </clr-stack-block>
    }
  </clr-stack-block>

  <clr-stack-block [clrStackViewLevel]="1">
    <clr-stack-label>Label 2</clr-stack-label>
    <clr-stack-content>Content 2</clr-stack-content>
  </clr-stack-block>
</clr-stack-view>
`;

const CODE = `
import { Component, ViewChild, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrStackBlock, ClrStackViewModule } from '@clr/angular/data/stack-view';
import { ClrModalModule } from '@clr/angular/modal';
import { ClrSpinnerModule } from '@clr/angular/progress/spinner';

@Component({
  selector: 'app-example',
  templateUrl: './example.component.html',
  styleUrl: './example.component.scss',

  imports: [FormsModule, ClrStackViewModule, ClrModalModule, ClrSpinnerModule],
})
export class ExampleComponent {
  @ViewChild('lazyBlock', { static: true }) lazyBlock!: ClrStackBlock;

  editModal = false;
  blocks: any[] = [
    { title: 'Label 1', content: 'Content 1' },
    {
      title: 'Label 2',
      content: 'Content 2',
      children: [
        { title: 'Sub-label 1', content: 'Sub-content 1' },
        { title: 'Sub-label 2', content: 'Sub-content 2' },
        { title: 'Sub-label 3', content: 'Sub-content 3' },
      ],
    },
    { title: 'Label 3', content: 'Content 3' },
  ];
  readonly children = signal<any[]>([]);

  resetChildren(): void {
    this.lazyBlock.expanded = false;
    this.children.set([]);
  }

  fetchChildren(): void {
    if (this.children().length > 0) {
      return;
    }
    setTimeout(() => {
      this.children.set([
        { title: 'Sub-label 1', content: 'Sub-content 1' },
        { title: 'Sub-label 2', content: 'Sub-content 2' },
        { title: 'Sub-label 3', content: 'Sub-content 3' },
      ]);
    }, 2000);
  }
}
`;

@Component({
  selector: 'clr-stack-view-angular-lazyload-demo',
  templateUrl: './stack-view-angular-lazyload.html',
  styleUrl: './stack-view.demo.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrStackViewModule, RemoveStackViewHeadingsDirective, ClrSpinnerModule, StackblitzExampleComponent],
})
export class StackViewAngularLazyloadDemo extends StackViewNgDemo {
  readonly lazyBlock = viewChild<ClrStackBlock>('lazyBlock');

  example = EXAMPLE;
  code = CODE;

  resetChildren(): void {
    const lazyBlock = this.lazyBlock();
    if (lazyBlock) {
      lazyBlock.expanded = false;
    }

    this.children.set([]);
  }
}
