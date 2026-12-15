/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClrDatagridModule } from '@clr/angular/data/datagrid';
import { ClrTreeViewModule } from '@clr/angular/data/tree-view';
import { ClarityIcons, ClrIcon, ClrIconModule, folderOpenIcon } from '@clr/angular/icon';
import { ClrIfExpanded } from '@clr/angular/utils/conditional';
import { ClrLoadingModule } from '@clr/angular/utils/loading';
import { map, Observable, tap, timer } from 'rxjs';

@Component({
  selector: 'app-tree-data-loading-demo',
  styleUrl: '../tree-view.demo.scss',
  templateUrl: 'tree-data-loading.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrTreeViewModule, ClrIcon, ClrIconModule, ClrLoadingModule, ClrDatagridModule, ClrIfExpanded, AsyncPipe],
})
export class TreeDataLoadingDemo {
  apps$: Observable<string[]> | undefined;
  loading = false;

  appService = {
    getApps: () => timer(1000).pipe(map(() => ['App', 'App2', 'App5'])),
  };

  constructor() {
    ClarityIcons.addIcons(folderOpenIcon);
  }

  fetchApps() {
    this.loading = true;
    this.apps$ = this.appService.getApps().pipe(tap(() => (this.loading = false)));
  }
}
