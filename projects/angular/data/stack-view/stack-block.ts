/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  DestroyRef,
  EventEmitter,
  HostBinding,
  inject,
  Input,
  Optional,
  Output,
  signal,
  SkipSelf,
} from '@angular/core';
import { ClrCommonStringsService, HeadingLevel, uniqueIdFactory } from '@clr/angular/utils';

import { ClrStackViewLabel } from './stack-view-custom-tags';

@Component({
  selector: 'clr-stack-block',
  template: `
    <!-- The 'preventDefault' for the space keydown event prevents the page
    from scrolling when a stack block is toggled via the space key. -->
    <div
      class="stack-block-label"
      (click)="toggleExpand($event)"
      (keyup.enter)="toggleExpand($event)"
      (keyup.space)="toggleExpand($event)"
      (keydown.space)="preventDefaultIfNotInputEvent($event)"
      (focus)="focused = true"
      (blur)="focused = false"
      [id]="uniqueId"
      [attr.role]="role"
      [attr.tabindex]="tabIndex"
      [attr.aria-expanded]="ariaExpanded"
      [attr.aria-controls]="getStackChildrenId()"
    >
      <cds-icon shape="angle" class="stack-block-caret" [direction]="caretDirection"></cds-icon>
      @if (getChangedValue) {
        <span class="clr-sr-only">{{ commonStrings.keys.stackViewChanged }}</span>
      }
      <div class="stack-view-key">
        <!-- This structure changed to fix #3567 and the a11y request was to move away from dl's -->
        <!-- I added the key class to update css targets for the original component style -->
        <ng-content select="clr-stack-label"></ng-content>
      </div>
      <div class="stack-block-content">
        <ng-content></ng-content>
      </div>
    </div>

    <clr-expandable-animation [clrExpandTrigger]="expanded" class="stack-children">
      @if (expanded) {
        <div
          [style.height]="expanded ? 'auto' : 0"
          role="region"
          [attr.id]="getStackChildrenId()"
          [attr.aria-labelledby]="labelledById"
        >
          <ng-content select="clr-stack-block"></ng-content>
        </div>
      }
    </clr-expandable-animation>
  `,
  // Custom elements are inline by default
  styles: [
    `
      :host {
        display: block;
      }
    `,
  ],
  // Make sure the host has the proper class for styling purposes
  host: {
    '[class.stack-block]': 'true',
    '[attr.role]': "ariaLevel ? 'heading' : null",
    '[attr.aria-level]': 'ariaLevel ? ariaLevel : null',
  },
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrStackBlock {
  /**
   * Depth of the stack view starting from 1 for first level
   */
  @Input('clrStackViewLevel') ariaLevel?: HeadingLevel | null;

  @Output('clrSbExpandedChange') expandedChange = new EventEmitter<boolean>(false);

  focused = false;
  uniqueId = uniqueIdFactory();

  private readonly _expanded = signal(false);
  private readonly _expandable = signal(false);
  private readonly changed = signal(false);
  private readonly changedChildren = signal<ReadonlySet<ClrStackBlock>>(new Set());
  private readonly _stackBlockTitleOverride = signal<any>(undefined);
  private readonly stackLabel = contentChild(ClrStackViewLabel);

  /*
   * This would be more efficient with @ContentChildren, with the parent ClrStackBlock
   * querying for children StackBlocks, but this feature is not available when downgrading
   * the component for Angular 1.
   */
  constructor(
    @SkipSelf()
    @Optional()
    private parent: ClrStackBlock,
    public commonStrings: ClrCommonStringsService
  ) {
    if (parent) {
      parent.addChild();
      inject(DestroyRef).onDestroy(() => parent.setChildChanged(this, false));
    }
  }

  @Input('clrSbExpanded')
  @HostBinding('class.stack-block-expanded')
  get expanded(): boolean {
    return this._expanded();
  }
  set expanded(value: boolean) {
    this._expanded.set(value);
  }

  @Input('clrSbExpandable')
  @HostBinding('class.stack-block-expandable')
  get expandable(): boolean {
    return this._expandable();
  }
  set expandable(value: boolean) {
    this._expandable.set(value);
  }

  @Input('clrSbNotifyChange')
  set setChangedValue(value: boolean) {
    this.changed.set(value);
    this.parent?.setChildChanged(this, value);
  }

  @HostBinding('class.stack-block-changed')
  get getChangedValue(): boolean {
    return this.changed() || (this.changedChildren().size > 0 && !this.expanded);
  }

  @HostBinding('class.on-focus')
  get onStackLabelFocus(): boolean {
    return this.expandable && !this.expanded && this.focused;
  }

  get stackBlockTitle(): any {
    return this._stackBlockTitleOverride() ?? this.stackLabel();
  }
  set stackBlockTitle(value: any) {
    this._stackBlockTitleOverride.set(value);
  }

  get labelledById() {
    return this.stackBlockTitle.id;
  }

  get caretDirection(): string {
    return this.expanded ? 'down' : 'right';
  }

  get role(): string | null {
    return this.expandable ? 'button' : null;
  }

  get tabIndex(): string | null {
    return this.expandable ? '0' : null;
  }

  get ariaExpanded(): string | null {
    if (!this.expandable) {
      return null;
    } else {
      return this.expanded ? 'true' : 'false';
    }
  }

  addChild(): void {
    this.expandable = true;
  }

  toggleExpand(event?: Event): void {
    if (eventIsInputEvent(event)) {
      return;
    }

    if (this.expandable) {
      this.expanded = !this.expanded;
      this.expandedChange.emit(this.expanded);
    }
  }

  getStackChildrenId() {
    return this.expanded ? `clr-stack-children-${this.uniqueId}` : null;
  }

  protected preventDefaultIfNotInputEvent(event: Event) {
    if (eventIsInputEvent(event)) {
      return;
    }

    event.preventDefault();
  }

  /**
   * Adds the child to the changed children when `changed` is true, and removes it otherwise.
   * A collapsed block shows itself as changed while any child is in that set.
   */
  private setChildChanged(child: ClrStackBlock, changed: boolean): void {
    this.changedChildren.update(children => {
      if (children.has(child) === changed) {
        return children;
      }
      const next = new Set(children);
      if (changed) {
        next.add(child);
      } else {
        next.delete(child);
      }
      return next;
    });
  }
}

function eventIsInputEvent(event?: Event) {
  const targetElement = event?.target as HTMLElement;

  return targetElement?.tagName
    ? ['INPUT', 'TEXTAREA', 'BUTTON', 'A', 'SELECT', 'OPTION'].includes(targetElement.tagName)
    : false;
}
