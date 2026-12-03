/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Optional,
  Output,
  signal,
  SkipSelf,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { RouterLinkActive } from '@angular/router';
import { ClrLoadingState, LoadingListener, uniqueIdFactory } from '@clr/angular/utils';

import { ButtonInGroupService } from '../providers/button-in-group.service';

@Component({
  selector: 'clr-button',
  template: `
    <ng-template #buttonProjectedRef>
      <button
        [class]="classNames"
        (click)="emitClick()"
        [attr.type]="type"
        [attr.name]="name"
        [attr.disabled]="disabled"
        [attr.role]="role"
        [attr.id]="id"
      >
        @if (loading) {
          <span class="spinner spinner-inline"></span>
        }
        <ng-content></ng-content>
      </button>
    </ng-template>
  `,
  providers: [{ provide: LoadingListener, useExisting: ClrButton }],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrButton implements LoadingListener {
  @Output('click') _click = new EventEmitter<boolean>(false);

  @ViewChild('buttonProjectedRef', { static: true }) templateRef!: TemplateRef<ClrButton>;

  private _enableService = false;
  // The inputs are signals, so that writing them from code also renders under OnPush.
  private readonly _inMenu = signal(false);
  private readonly _loading = signal(false);
  private readonly _routerLinkActiveClasses = signal<string | undefined>(undefined);
  private readonly _classNames = signal('btn');
  private readonly _name = signal<string | null>(null);
  private readonly _type = signal<string | null>(null);
  private readonly _disabled = signal<'' | null>(null);
  private readonly _id = signal(uniqueIdFactory());

  constructor(
    @Optional() private readonly routerLinkActive: RouterLinkActive,
    /**
     * @deprecated The button group derives its buttons from its content and no longer uses this service.
     * It will be removed in a future major version.
     */
    @SkipSelf() @Optional() public buttonInGroupService: ButtonInGroupService
  ) {}

  @Input('routerLinkActive')
  get routerLinkActiveClasses(): string | undefined {
    return this._routerLinkActiveClasses();
  }
  set routerLinkActiveClasses(value: string | undefined) {
    this._routerLinkActiveClasses.set(value);
  }

  /** Whether the button group shows the button in its overflow menu. */
  @Input('clrInMenu')
  get inMenu(): boolean {
    return this._inMenu();
  }
  set inMenu(value: boolean) {
    value = !!value;
    if (this._inMenu() !== value) {
      this._inMenu.set(value);
      if (this._enableService && this.buttonInGroupService) {
        this.buttonInGroupService.updateButtonGroup(this);
      }
    }
  }

  get loading(): boolean {
    return this._loading();
  }
  set loading(value: boolean | undefined) {
    this._loading.set(!!value);
  }

  @Input('class')
  get classNames(): string {
    const classNames = this._classNames();
    return this.routerLinkActive?.isActive ? `${classNames} ${this.routerLinkActiveClasses}` : classNames;
  }
  set classNames(value: string) {
    if (typeof value === 'string') {
      const classNames: string[] = value.split(' ');
      if (classNames.indexOf('btn') === -1) {
        classNames.push('btn');
      }
      this._classNames.set(classNames.join(' '));
    }
  }

  @Input('name')
  get name(): string | null {
    return this._name();
  }
  set name(value: string) {
    if (typeof value === 'string') {
      this._name.set(value);
    }
  }

  @Input('type')
  get type(): string | null {
    return this._type();
  }
  set type(value: string) {
    if (typeof value === 'string') {
      this._type.set(value);
    }
  }

  @Input('id')
  get id(): string {
    return this._id();
  }
  set id(value: string) {
    if (typeof value === 'string') {
      this._id.set(value);
    }
  }

  @Input('disabled')
  get disabled(): any {
    return this._disabled();
  }
  set disabled(value: any) {
    this._disabled.set(value !== null && value !== false ? '' : null);
  }

  get role(): string | null {
    return this.inMenu ? 'menuitem' : null;
  }

  ngAfterViewInit() {
    this._enableService = true;
  }

  loadingStateChange(state: ClrLoadingState): void {
    this.loading = state === ClrLoadingState.LOADING;
  }

  emitClick(): void {
    this._click.emit(true);
  }
}
