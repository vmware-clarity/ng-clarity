/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ComponentRef,
  DoCheck,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  reflectComponentType,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';

import { ColumnDefinition, ColumnRenderer } from './shared/column/column-definitions';

@Component({
  selector: 'appfx-dg-cell-container',
  standalone: false,
  template: `
    @if (!column.columnRenderer) {
      <span [title]="item?.[column.field] ?? null">{{ item?.[column.field] }}</span>
    }
    <ng-template #cellContainer></ng-template>
  `,
  styles: [':host { width: 100%; }'],
  // Eager on purpose: the cell shows fields of the application's row items, which apps may change in place,
  // and it hosts the application's renderer. Both must refresh whenever the row does, as in Zone apps today.
  // The renderer may be OnPush (the Angular default), so `ngDoCheck` marks its view on every check of the row.
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class DatagridCellContainerComponent implements OnInit, OnDestroy, OnChanges, DoCheck {
  @ViewChild('cellContainer', { read: ViewContainerRef, static: true }) container!: ViewContainerRef;

  @Input() column!: ColumnDefinition<any>;

  @Input() item: any;

  private componentRef: ComponentRef<any> | null = null;
  private instance: ColumnRenderer<any> | null = null;
  // The column renderer component's own ChangeDetectorRef. Neither this container's ChangeDetectorRef nor
  // `componentRef.changeDetectorRef` (the renderer's host view) reaches the view of an OnPush renderer.
  private columnRendererCdr: ChangeDetectorRef | null = null;

  // Names of the renderer's declared inputs (`@Input()` or `input()`), which take values through `setInput`.
  private rendererInputs = new Set<string>();

  ngOnChanges(): void {
    if (!this.instance) {
      return;
    }
    this.passToRenderer();
    this.instance.onChange?.(this.item || {}, this.column);
  }

  private passToRenderer(): void {
    for (const [name, value] of [['item', this.item || {}], ['column', this.column]] as const) {
      if (this.rendererInputs.has(name)) {
        this.componentRef!.setInput(name, value);
      } else {
        (this.instance as any)[name] = value;
      }
    }
  }

  ngDoCheck(): void {
    // Item objects belong to the application, which may change them in place. An OnPush renderer would
    // otherwise keep showing old values, so it refreshes whenever the row does, like an Eager renderer.
    this.columnRendererCdr?.markForCheck();
  }

  ngOnInit(): void {
    if (this.column.columnRenderer) {
      this.componentRef = this.container.createComponent(this.column.columnRenderer);
      this.instance = <ColumnRenderer<any>>this.componentRef?.instance;
      this.rendererInputs = new Set(reflectComponentType(this.column.columnRenderer)?.inputs.map(i => i.propName));
      this.passToRenderer();
      this.columnRendererCdr = this.componentRef.injector.get(ChangeDetectorRef);
    }
  }

  ngOnDestroy() {
    if (this.componentRef) {
      this.componentRef.destroy();
      this.instance = null;
      this.componentRef = null;
      this.columnRendererCdr = null;
    }
  }
}
