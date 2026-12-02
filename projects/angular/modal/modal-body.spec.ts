/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ApplicationRef, ChangeDetectionStrategy, Component, ElementRef, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrModalBody } from './modal-body';

describe('ClrModalBody Directive', () => {
  let fixture: ComponentFixture<TestComponent>;
  let modalBodyEl: HTMLElement;

  let originalResizeObserver: typeof ResizeObserver;
  let resizeObserverCallback: () => void;

  beforeAll(() => {
    originalResizeObserver = ResizeObserver;
    // patching ResizeObserver appears to be the workaround now https://github.com/angular/angular/issues/31695

    (ResizeObserver as unknown) = class {
      observe = vi.fn();
      disconnect = vi.fn();

      constructor(c: () => void) {
        resizeObserverCallback = c;
      }
    };
  });

  afterAll(() => {
    (ResizeObserver as unknown) = originalResizeObserver;
  });

  beforeEach(function () {
    resizeObserverCallback = () => {};
    TestBed.configureTestingModule({
      imports: [ClrModalBody],
      declarations: [TestComponent],
    });
    fixture = TestBed.createComponent(TestComponent);
    renderFixture(fixture);
    modalBodyEl = fixture.componentInstance.testElement.nativeElement;
  });

  it('toggles tabindex="0" when modal body is scrollable', function () {
    resizeObserverCallback();
    expect(modalBodyEl.getAttribute('tabindex')).toBeNull();
    fixture.componentInstance.scrollable = true;
    renderFixture(fixture);
    resizeObserverCallback();
    expect(modalBodyEl.getAttribute('tabindex')).toBe('0');
  });

  it('toggles tabindex="0" on mousedown and mouseup events', () => {
    fixture.componentInstance.scrollable = true;
    renderFixture(fixture);
    resizeObserverCallback();

    modalBodyEl.dispatchEvent(new Event('mousedown'));
    expect(modalBodyEl.getAttribute('tabindex')).toBeNull();
    modalBodyEl.dispatchEvent(new Event('mouseup'));
    expect(modalBodyEl.getAttribute('tabindex')).toBe('0');
  });

  // https://github.com/vmware/clarity/issues/3424
  // https://github.com/vmware/clarity/issues/3642
  it('focuses modal body on tab only, does not focus parent on inner content click', () => {
    fixture.componentInstance.testLabel.nativeElement.click();
    expect(fixture.componentInstance.testElement.nativeElement === document.activeElement).toBe(false);
  });

  it('should not run change detection when the mouseup or mousedown event occurs', () => {
    const appRef = TestBed.inject(ApplicationRef);
    const spy = vi.spyOn(appRef, 'tick').mockImplementation(() => undefined);

    modalBodyEl.dispatchEvent(new Event('mousedown'));
    modalBodyEl.dispatchEvent(new Event('mouseup'));
    modalBodyEl.dispatchEvent(new Event('mousedown'));
    modalBodyEl.dispatchEvent(new Event('mouseup'));

    expect(vi.mocked(spy).mock.calls.length).toEqual(0);
  });
});

@Component({
  template: `
    <div style="height: 100px; overflow-y: auto;">
      <div class="modal-body" #testElement>
        <label #testLabel>test label</label>
        @if (scrollable) {
          <div style="height: 200px;"></div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {
  @ViewChild('testLabel') testLabel: ElementRef<HTMLElement>;

  @ViewChild('testElement') testElement: ElementRef<HTMLElement>;

  scrollable = false;
}
