/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, Optional } from '@angular/core';
import { IfExpandService } from '@clr/angular/utils';
import { Subscription } from 'rxjs';

import { RecursiveTreeNodeModel } from './models/recursive-tree-node.model';
import { TreeNodeModel } from './models/tree-node.model';
import { ClrRecursiveForOfContext } from './recursive-for-of';
import { TreeFeaturesService } from './tree-features.service';

@Component({
  selector: 'clr-recursive-children',
  template: `
    @if (shouldRender()) {
      @for (child of parent?.children || children; track child) {
        <ng-container
          *ngTemplateOutlet="featuresService.recursion?.template; context: getContext(child)"
        ></ng-container>
      }
    }
  `,
  host: {
    '[attr.role]': 'role', // Safari + VO needs direct relationship between treeitem and group; no element should exist between them
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgTemplateOutlet],
})
/**
 * Internal component, do not export!
 * This is part of the hack to get around https://github.com/angular/angular/issues/15998
 */
export class RecursiveChildren<T> {
  // Offering the option to either give the parent node to recurse potentially lazily,
  // or directly the list of children to display.
  @Input('parent') parent?: TreeNodeModel<T>;
  @Input('children') children?: TreeNodeModel<T>[];

  subscription?: Subscription;
  role: string | null = null;

  // One context object per node: a new object on every change detection pass would make ngTemplateOutlet
  // run ngOnChanges and rewrite the context of every node on every pass.
  private contexts = new WeakMap<TreeNodeModel<T>, ClrRecursiveForOfContext<T>>();

  constructor(
    public featuresService: TreeFeaturesService<T>,
    @Optional() private expandService: IfExpandService
  ) {
    if (expandService) {
      this.subscription = expandService.expandChange.subscribe(value => {
        if (!value && this.parent && !featuresService.eager && featuresService.recursion) {
          // In the case of lazy-loading recursive trees, we clear the children on collapse.
          // This is better in case they change between two user interaction, and that way
          // the app itself can decide whether to cache them or not.
          (this.parent as RecursiveTreeNodeModel<T>).clearChildren();
        }
      });
    }
  }

  ngAfterContentInit() {
    this.setAriaRoles();
  }

  shouldRender() {
    return (
      this.featuresService.recursion &&
      // In the smart case, we eagerly render all the recursive children
      // to make sure two-way bindings for selection are available.
      // They will be hidden with CSS by the parent.
      (this.featuresService.eager || !this.expandService || this.expandService.expanded)
    );
  }

  getContext(node: TreeNodeModel<T>): ClrRecursiveForOfContext<T> {
    let context = this.contexts.get(node);
    if (!context) {
      context = {
        // Read through, so the context keeps following the node if its model gets reassigned.
        // The nodes rendered here are the recursive ones, which always have a model.
        get $implicit() {
          return node.model as T;
        },
        clrModel: node,
      };
      this.contexts.set(node, context);
    }
    return context;
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  private setAriaRoles() {
    this.role = this.parent ? 'group' : null;
  }
}
