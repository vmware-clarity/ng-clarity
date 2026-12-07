/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ChangeDetectionStrategy,
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  importProvidersFrom,
  Injectable,
  Injector,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { angleDoubleIcon, angleIcon, banIcon, ClarityIcons, dragHandleIcon, plusIcon } from '@clr/angular/icon';

import { AppfxDatagridModule } from './datagrid.module';
import { DatagridStrings } from './i18n/datagrid-strings.service';
import { appfxDatagridErrorNotifiableToken, ErrorNotifiable } from './interfaces/tokens';
import { provideAppfxDatagrid } from './provide-appfx-datagrid';

@Injectable()
class TestErrorNotifier implements ErrorNotifiable {
  notifyError(): void {
    // Nothing to do in tests.
  }
}

@Injectable()
class TestStrings extends DatagridStrings {
  override noItemsFound = 'Nothing here';
}

@Component({
  selector: 'test-standalone-host',
  template: '',
  imports: [AppfxDatagridModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class StandaloneHost {
  constructor(public injector: Injector) {}
}

describe('provideAppfxDatagrid', () => {
  it('provides the error notifier', () => {
    TestBed.configureTestingModule({
      imports: [AppfxDatagridModule],
      providers: [provideAppfxDatagrid({ errorNotifiable: TestErrorNotifier })],
    });

    expect(TestBed.inject(appfxDatagridErrorNotifiableToken)).toBeInstanceOf(TestErrorNotifier);
  });

  it('overrides the strings when the module is imported in the same injector', () => {
    TestBed.configureTestingModule({
      imports: [AppfxDatagridModule],
      providers: [provideAppfxDatagrid({ strings: TestStrings })],
    });

    const strings = TestBed.inject(DatagridStrings);
    expect(strings).toBeInstanceOf(TestStrings);
    expect(strings.noItemsFound).toBe('Nothing here');
  });

  it('overrides the strings when the module is imported by a standalone component', () => {
    TestBed.configureTestingModule({ providers: [provideAppfxDatagrid({ strings: TestStrings })] });

    const host = TestBed.createComponent(StandaloneHost).componentInstance;
    expect(host.injector.get(DatagridStrings)).toBeInstanceOf(TestStrings);
  });

  it('uses the strings of a child injector over a parent that imports the module', () => {
    const root = createEnvironmentInjector(
      [importProvidersFrom(AppfxDatagridModule)],
      TestBed.inject(EnvironmentInjector)
    );
    const lazy = createEnvironmentInjector(
      [provideAppfxDatagrid({ strings: TestStrings }), importProvidersFrom(AppfxDatagridModule)],
      root
    );

    expect(lazy.get(DatagridStrings)).toBeInstanceOf(TestStrings);
    expect(root.get(DatagridStrings)).not.toBeInstanceOf(TestStrings);
  });

  it('keeps the default strings without a strings option', () => {
    TestBed.configureTestingModule({ imports: [AppfxDatagridModule], providers: [provideAppfxDatagrid()] });

    const strings = TestBed.inject(DatagridStrings);
    expect(strings).toBeInstanceOf(DatagridStrings);
    expect(strings).not.toBeInstanceOf(TestStrings);
  });

  it('registers the datagrid icons without the module', () => {
    const addIcons = vi.spyOn(ClarityIcons, 'addIcons').mockReturnValue();
    TestBed.configureTestingModule({ providers: [provideAppfxDatagrid()] });
    TestBed.inject(Injector);

    expect(addIcons).toHaveBeenCalledWith(angleDoubleIcon, angleIcon, banIcon, dragHandleIcon, plusIcon);
    addIcons.mockRestore();
  });

  it('replaces the removed AppfxDatagridModule.forRoot()', () => {
    expect('forRoot' in AppfxDatagridModule).toBe(false);
  });
});
