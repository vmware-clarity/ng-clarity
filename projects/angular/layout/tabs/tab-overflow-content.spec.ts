/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClrPopoverService } from '@clr/angular/popover/common';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrTabOverflowContent } from './tab-overflow-content';
@Component({
  template: `<clr-tab-overflow-content>Hello world</clr-tab-overflow-content>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {}

describe('TabOverflowContent', () => {
  let fixture: ComponentFixture<any>;
  let compiled: any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ClrTabOverflowContent],
      declarations: [TestComponent],
      providers: [ClrPopoverService],
    });

    fixture = TestBed.createComponent(TestComponent);
    renderFixture(fixture);
    compiled = fixture.nativeElement;
  });

  it('has the correct css classes', () => {
    expect(compiled.querySelector('.dropdown-menu')).not.toBeNull();
  });

  it('projects content', () => {
    expect(compiled.textContent.trim()).toMatch('Hello world');
  });
});
