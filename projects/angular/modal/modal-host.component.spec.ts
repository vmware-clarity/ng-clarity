/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, ElementRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrModalHostComponent } from './modal-host.component';

describe('ModalHost for SidePanel', () => {
  let fixture: ComponentFixture<TestComponent>;
  let modalHostElement: HTMLElement;

  beforeEach(function () {
    TestBed.configureTestingModule({
      imports: [ClrModalHostComponent],
      declarations: [TestComponent],
    });
    fixture = TestBed.createComponent(TestComponent);
    renderFixture(fixture);
    modalHostElement = fixture.componentInstance.testElement.nativeElement.querySelector('&>.clr-modal-host');
  });

  it('adds clr-modal-host class to the host element', function () {
    expect(modalHostElement).toBeTruthy();
  });

  it('adds child div with clr-modal-host-scrollable class to the host', function () {
    expect(modalHostElement.querySelector('&>div.clr-modal-host-scrollable')).toBeTruthy();
  });
});

@Component({
  template: '<div clrModalHost #testElement></div>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {
  constructor(public testElement: ElementRef<HTMLElement>) {}
}
