/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ContentChild,
  Directive,
  ElementRef,
  HostBinding,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Optional,
  Renderer2,
  signal,
} from '@angular/core';
import { ClrSignpost } from '@clr/angular/popover/signpost';
import { Subscription } from 'rxjs';

import { ControlIdService } from './providers/control-id.service';
import { LayoutService } from './providers/layout.service';
import { NgControlService } from './providers/ng-control.service';

@Directive({
  selector: 'label',
  standalone: false,
})
export class ClrControlLabel implements OnInit, OnDestroy {
  @Input('id') idInput?: string;

  @ContentChild(ClrSignpost, { read: ElementRef }) private signpost?: ElementRef;
  // Wrappers like checkbox and radio turn the grid off with disableGrid().
  private readonly enableGrid = signal(true);
  // True when the consumer set its own `clr-col` classes.
  private hasOwnColumns = false;
  private subscriptions: Subscription[] = [];

  // Containers and the id service write these after the label's view was checked.
  private readonly _idAttr = signal<string | undefined>(undefined);
  private readonly _forAttr = signal<string | undefined>(undefined);

  constructor(
    @Optional() private controlIdService: ControlIdService,
    @Optional() private layoutService: LayoutService,
    @Optional() private ngControlService: NgControlService,
    private renderer: Renderer2,
    private el: ElementRef<HTMLLabelElement>
  ) {}

  @HostBinding('attr.id')
  get idAttr(): string | undefined {
    return this._idAttr();
  }
  set idAttr(id: string | undefined) {
    this._idAttr.set(id);
  }

  @Input('for')
  @HostBinding('attr.for')
  get forAttr(): string | undefined {
    return this._forAttr();
  }
  set forAttr(id: string | undefined) {
    this._forAttr.set(id);
  }

  get labelText(): string {
    return this.el.nativeElement && this.el.nativeElement.textContent;
  }

  // Follows the layout and the label size set after the first render.
  @HostBinding('class')
  private get gridClasses(): string {
    if (!this.enableGrid() || this.hasOwnColumns || !this.layoutService || this.layoutService.isVertical()) {
      return '';
    }

    return `clr-col-12 clr-col-md-${this.layoutService.labelSize}`;
  }

  ngOnInit() {
    // Prevent id attributes from being removed by the `undefined` host binding.
    // This happens when a `label` is used outside of a control container and other use cases.
    this.idAttr = this.idInput;

    // Only add the clr-control-label if it is inside a control container
    if (this.controlIdService || this.ngControlService) {
      this.renderer.addClass(this.el.nativeElement, 'clr-control-label');
    }
    // Column classes the consumer set win over the grid classes.
    this.hasOwnColumns = this.el.nativeElement.className.indexOf('clr-col') > -1;
    if (this.controlIdService && !this.forAttr) {
      this.subscriptions.push(
        this.controlIdService.idChange.subscribe(id => {
          this.forAttr = id;
          this.idAttr = this.idInput || `${id}-label`;
        })
      );
    }
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  disableGrid() {
    this.enableGrid.set(false);
  }

  /**
   * Allowing signposts inside labels to work without disabling default behavior. <label> is spreading a click event to its children so signposts get
   * automatically closed once clicked inside a <label>.
   * @param event
   */
  @HostListener('click', ['$event'])
  private onClick(event: MouseEvent) {
    this.preventDefaultOnSignpostTarget(event);
  }

  private preventDefaultOnSignpostTarget(event: MouseEvent) {
    if (this.signpost && this.signpost.nativeElement && this.signpost.nativeElement.contains(event.target as Node)) {
      event.preventDefault();
    }
  }
}
