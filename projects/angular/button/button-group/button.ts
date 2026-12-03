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
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ClrButton implements LoadingListener {
  @Output('click') _click = new EventEmitter<boolean>(false);
  @Input('routerLinkActive') routerLinkActiveClasses?: string | null;

  @ViewChild('buttonProjectedRef', { static: true }) templateRef!: TemplateRef<ClrButton>;

  loading?: boolean;

  private _inMenu = false;
  private _enableService = false;
  private _classNames = 'btn';
  private _name: string | null = null;
  private _type: string | null = null;
  private _disabled: any = null;
  private readonly _defaultId: string = uniqueIdFactory();
  private _id: string = this._defaultId;

  constructor(
    @Optional() private readonly routerLinkActive: RouterLinkActive,
    @SkipSelf() @Optional() public buttonInGroupService: ButtonInGroupService
  ) {}

  @Input('clrInMenu')
  get inMenu(): boolean {
    return this._inMenu;
  }
  set inMenu(value: boolean) {
    value = !!value;
    if (this._inMenu !== value) {
      this._inMenu = value;
      // We check if the service flag is enabled
      // and if the service exists because the service is optional
      if (this._enableService && this.buttonInGroupService) {
        this.buttonInGroupService.updateButtonGroup(this);
      }
    }
  }

  @Input('class')
  get classNames(): string {
    return this.routerLinkActive?.isActive ? `${this._classNames} ${this.routerLinkActiveClasses}` : this._classNames;
  }
  set classNames(value: string | null | undefined) {
    if (value === null || value === undefined) {
      this._classNames = 'btn';
      return;
    }
    if (typeof value === 'string') {
      const classNames: string[] = value.split(' ');
      if (classNames.indexOf('btn') === -1) {
        classNames.push('btn');
      }
      this._classNames = classNames.join(' ');
    }
  }

  @Input('name')
  get name(): string | null {
    return this._name;
  }
  set name(value: string | null | undefined) {
    if (value === null || value === undefined) {
      this._name = null;
      return;
    }
    if (typeof value === 'string') {
      this._name = value;
    }
  }

  @Input('type')
  get type(): string | null {
    return this._type;
  }
  set type(value: string | null | undefined) {
    if (value === null || value === undefined) {
      this._type = null;
      return;
    }
    if (typeof value === 'string') {
      this._type = value;
    }
  }

  @Input('id')
  get id(): string {
    return this._id;
  }
  set id(value: string | null | undefined) {
    if (value === null || value === undefined) {
      this._id = this._defaultId;
      return;
    }
    if (typeof value === 'string') {
      this._id = value;
    }
  }

  @Input('disabled')
  get disabled(): any {
    return this._disabled;
  }
  set disabled(value: any) {
    if (value !== null && value !== false) {
      this._disabled = '';
    } else {
      this._disabled = null;
    }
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
