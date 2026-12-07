/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { TestBed } from '@angular/core/testing';

import { AppfxDatagridModule } from './datagrid.module';

describe('AppfxDatagridModule', () => {
  let module: AppfxDatagridModule;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppfxDatagridModule],
    });
    module = TestBed.inject(AppfxDatagridModule);
  });

  it('should create an instance of the module', () => {
    expect(module).toBeTruthy();
  });
});
