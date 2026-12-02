/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ViewChild, ViewContainerRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IF_ACTIVE_ID_PROVIDER, IfActiveService } from '@clr/angular/utils';
import { renderFixture } from '@clr/angular/utils/testing';

import { TabsService } from './providers/tabs.service';
import { ClrTabContent } from './tab-content';

@Component({
  selector: 'test-wrapper',
  template: `<ng-container #tabContentViewContainer></ng-container>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestWrapper {
  constructor(private tabsService: TabsService) {}

  @ViewChild('tabContentViewContainer', { read: ViewContainerRef, static: true })
  set tabContentViewContainer(value: ViewContainerRef) {
    this.tabsService.tabContentViewContainer = value;
  }
}

@Component({
  template: `
    <test-wrapper>
      <clr-tab-content>Content1</clr-tab-content>
    </test-wrapper>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {}

describe('TabContent', () => {
  let fixture: ComponentFixture<any>;
  let compiled: any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ClrTabContent],
      declarations: [TestComponent, TestWrapper],
      providers: [IfActiveService, IF_ACTIVE_ID_PROVIDER, TabsService],
    });
    fixture = TestBed.createComponent(TestComponent);
    renderFixture(fixture);
    compiled = fixture.nativeElement;
  });

  it('projects template content', () => {
    expect(compiled.textContent.trim()).toMatch('Content1');
  });
});
