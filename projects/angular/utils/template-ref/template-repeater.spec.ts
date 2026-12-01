/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  DoCheck,
  Input,
  IterableDiffers,
  TemplateRef,
  TrackByFunction,
  ViewContainerRef,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { renderFixture } from '@clr/angular/utils/testing';

import { ClrIterableContext } from './iterable-context';
import { TemplateRepeater } from './template-repeater';

@Directive({ selector: '[testRepeat][testRepeatOf]' })
class TestRepeatDirective<T> implements DoCheck {
  repeater: TemplateRepeater<T>;

  constructor(vcr: ViewContainerRef, template: TemplateRef<ClrIterableContext<T>>, differs: IterableDiffers) {
    this.repeater = new TemplateRepeater<T>(vcr, template, differs);
  }

  @Input('testRepeatOf')
  set items(items: T[] | null | undefined) {
    this.repeater.items = items;
  }

  @Input('testRepeatTrackBy')
  set trackBy(value: TrackByFunction<T>) {
    this.repeater.trackBy = value;
  }

  ngDoCheck() {
    this.repeater.render();
  }
}

@Component({
  template: `
    <ul>
      <li
        *testRepeat="
          let item of items;
          trackBy: trackBy;
          let i = index;
          let c = count;
          let first = first;
          let last = last;
          let even = even;
          let odd = odd
        "
      >
        {{ item.name }}|{{ i }}|{{ c }}|{{ first }}|{{ last }}|{{ even }}|{{ odd }}
      </li>
    </ul>
  `,
  imports: [TestRepeatDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
})
class RepeatTest {
  items: { id: number; name: string }[] | null = [
    { id: 1, name: 'a' },
    { id: 2, name: 'b' },
    { id: 3, name: 'c' },
  ];
  trackBy: TrackByFunction<{ id: number; name: string }> = (_index, item) => item.id;
}

describe('TemplateRepeater', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<RepeatTest>>;

  function rows(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('li'));
  }

  function texts(): string[] {
    return rows().map(row => row.textContent!.trim());
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(RepeatTest);
    renderFixture(fixture);
  });

  it('renders one view per item with the full context', () => {
    expect(texts()).toEqual([
      'a|0|3|true|false|true|false',
      'b|1|3|false|false|false|true',
      'c|2|3|false|true|true|false',
    ]);
  });

  it('adds and removes views and updates the context of the others', () => {
    const component = fixture.componentInstance;
    component.items = [{ id: 0, name: 'z' }, ...component.items!.slice(0, 2)];
    renderFixture(fixture);

    expect(texts()).toEqual([
      'z|0|3|true|false|true|false',
      'a|1|3|false|false|false|true',
      'b|2|3|false|true|true|false',
    ]);
  });

  it('moves views instead of rendering them again', () => {
    const [first, , third] = rows();
    const component = fixture.componentInstance;
    component.items = [component.items![2], component.items![1], component.items![0]];
    renderFixture(fixture);

    const reordered = rows();
    expect(reordered[0]).toBe(third);
    expect(reordered[2]).toBe(first);
    expect(texts()).toEqual([
      'c|0|3|true|false|true|false',
      'b|1|3|false|false|false|true',
      'a|2|3|false|true|true|false',
    ]);
  });

  it('keeps the view and updates the item when trackBy finds a new object with the same identity', () => {
    const [first] = rows();
    const component = fixture.componentInstance;
    component.items = [{ id: 1, name: 'renamed' }, ...component.items!.slice(1)];
    renderFixture(fixture);

    expect(rows()[0]).toBe(first);
    expect(texts()[0]).toBe('renamed|0|3|true|false|true|false');
  });

  it('renders nothing for null items', () => {
    fixture.componentInstance.items = null;
    renderFixture(fixture);

    expect(rows().length).toBe(0);
  });

  it('picks up in-place mutations of the same array', () => {
    fixture.componentInstance.items!.push({ id: 4, name: 'd' });
    renderFixture(fixture);

    expect(texts()).toEqual([
      'a|0|4|true|false|true|false',
      'b|1|4|false|false|false|true',
      'c|2|4|false|false|true|false',
      'd|3|4|false|true|false|true',
    ]);
  });
});
