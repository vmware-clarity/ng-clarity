/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ListRange } from '@angular/cdk/collections';
import { ChangeDetectionStrategy, Component, SimpleChange, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { delay } from '@clr/angular/testing';
import { renderFixture } from '@clr/angular/utils/testing';
import { Subject } from 'rxjs';

import { ClrDatagrid } from './datagrid';
import { ClrDatagridCell } from './datagrid-cell';
import { ClrDatagridRow } from './datagrid-row';
import { ClrDatagridModule } from './datagrid.module';
import { SelectionType } from './enums/selection-type';
import { ClrDatagridVirtualScrollRangeInterface } from './interfaces/virtual-scroll-data-range.interface';
import { Page } from './providers/page';
import { DatagridTreeService } from './providers/tree.service';

interface Folder {
  id: string;
  children?: number;
}

type LoaderKind = 'observable' | 'promise' | 'sync' | 'throw';

@Component({
  template: `
    <clr-datagrid
      [clrDgSelectionType]="selectionType"
      [(clrDgSelected)]="selected"
      [clrDgItemsIdentityFn]="identity"
      [clrLoadingMoreItems]="loadingMore"
    >
      <clr-dg-column [clrDgTreeToggle]="toggleOnName">Name</clr-dg-column>
      <clr-dg-column [clrDgPinned]="pinSize" [clrDgTreeToggle]="toggleOnSize">Size</clr-dg-column>
      <clr-dg-row
        *clrDgTreeItems="let folder of roots; getChildren: getChildren; cascadeSelection: cascade"
        [clrDgItem]="folder"
        [clrDgTreeExpandable]="!!folder.children"
        [(clrDgExpanded)]="expanded[folder.id]"
        [clrDgSelectable]="!locked.includes(folder.id)"
        (clrDgExpandedChange)="expandedChanges.push({ id: folder.id, expanded: $event })"
      >
        <clr-dg-action-overflow>
          <button type="button" class="action-item">Rename</button>
        </clr-dg-action-overflow>
        <clr-dg-cell>{{ folder.id }}</clr-dg-cell>
        <clr-dg-cell>{{ folder.children || 0 }}</clr-dg-cell>
        <clr-dg-row-detail *clrIfExpanded>Never shown in a tree</clr-dg-row-detail>
      </clr-dg-row>
    </clr-datagrid>
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TreeTest {
  @ViewChild(ClrDatagrid) datagrid!: ClrDatagrid<Folder>;

  selectionType = SelectionType.Multi;
  selected: Folder[] = [];
  roots: Folder[] = [{ id: 'a', children: 2 }, { id: 'b', children: 5 }, { id: 'c' }];
  requests: string[] = [];
  cascade: boolean | undefined = true;
  pinSize = false;
  toggleOnName = false;
  toggleOnSize = false;
  loader: LoaderKind = 'observable';
  expanded: Record<string, boolean> = {};
  locked: string[] = [];
  loadingMore = false;
  expandedChanges: { id: string; expanded: boolean }[] = [];
  // One result channel per parent, like separate requests to a server.
  private observables = new Map<string, Subject<Folder[] | null | undefined>>();
  private promises = new Map<string, (children: Folder[]) => void>();

  identity = (folder: Folder) => folder.id;
  getChildren = (folder: Folder) => {
    this.requests.push(folder.id);
    switch (this.loader) {
      case 'sync':
        return this.childrenOf(folder.id, folder.children ?? 0);
      case 'throw':
        throw new Error('offline');
      case 'promise':
        return new Promise<Folder[]>(resolve => this.promises.set(folder.id, resolve));
      default: {
        const result = new Subject<Folder[] | null | undefined>();
        this.observables.set(folder.id, result);
        return result;
      }
    }
  };

  respond(parent: string, count: number, { now } = { now: true }) {
    const children = this.childrenOf(parent, count);
    if (this.loader === 'promise') {
      this.promises.get(parent)!(children);
    } else if (now) {
      applyNow(() => this.observables.get(parent)!.next(children));
    } else {
      this.observables.get(parent)!.next(children);
    }
  }

  end(parent: string) {
    applyNow(() => this.observables.get(parent)!.complete());
  }

  fail(parent: string) {
    applyNow(() => this.observables.get(parent)!.error(new Error('offline')));
  }

  private childrenOf(parent: string, count: number): Folder[] {
    return Array.from({ length: count }, (_, i) => ({ id: `${parent}${i + 1}` }));
  }
}

/**
 * The datagrid applies the results of the loaders on the next frame; this runs that frame once `emit`
 * returns, then the frame Angular asks for to render the change. Running a frame inside the request
 * for it would render in the middle of applying the results.
 */
function applyNow(emit: () => void) {
  const { requestAnimationFrame, cancelAnimationFrame } = window;
  const frames = new Map<number, FrameRequestCallback>();
  let lastId = 0;
  // Negative ids, so cancelling one never cancels a real frame.
  window.requestAnimationFrame = callback => {
    frames.set(--lastId, callback);
    return lastId;
  };
  window.cancelAnimationFrame = id => frames.delete(id);
  try {
    emit();
    for (const [id, callback] of frames) {
      frames.delete(id);
      callback(performance.now());
    }
  } finally {
    Object.assign(window, { requestAnimationFrame, cancelAnimationFrame });
  }
}

@Component({
  template: `
    <clr-datagrid [clrDgItemsIdentityFn]="identity" style="height: 20rem">
      <clr-dg-column>Name</clr-dg-column>
      <clr-dg-column>Actions</clr-dg-column>
      <ng-template
        ClrVirtualScroll
        let-folder
        [clrVirtualTreeOf]="roots"
        [clrVirtualTreeGetChildren]="getChildren"
        [clrVirtualRowsItemSize]="25"
      >
        <clr-dg-row [clrDgItem]="folder" [clrDgTreeExpandable]="!!folder.children">
          <clr-dg-cell>{{ folder.id }}</clr-dg-cell>
          <clr-dg-cell>
            <button type="button" class="open">Open</button>
            <button type="button" class="share">Share</button>
          </clr-dg-cell>
        </clr-dg-row>
      </ng-template>
    </clr-datagrid>
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
class VirtualTreeTest {
  roots: Folder[] = [{ id: 'a', children: 2 }, { id: 'b' }];

  identity = (folder: Folder) => folder.id;
  getChildren = (folder: Folder) =>
    Array.from({ length: folder.children ?? 0 }, (_, i) => ({ id: `${folder.id}${i + 1}` }));
}

@Component({
  template: `
    <clr-datagrid [clrDgItemsIdentityFn]="identity" style="height: 20rem">
      <clr-dg-column>Name</clr-dg-column>
      <ng-template
        ClrVirtualScroll
        let-folder
        [clrVirtualTreeDataRange]="range"
        [clrVirtualTreeGetChildren]="getChildren"
        [clrVirtualRowsItemSize]="25"
        (clrVirtualTreeRenderedRootsChange)="onRendered($event)"
      >
        <clr-dg-row [clrDgItem]="folder" [clrDgTreeExpandable]="!!folder?.children" [clrDgSkeletonLoading]="!folder">
          <clr-dg-cell>{{ folder?.id }}</clr-dg-cell>
        </clr-dg-row>
      </ng-template>
    </clr-datagrid>
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
class VirtualRangeTreeTest {
  range: ClrDatagridVirtualScrollRangeInterface<Folder> = { total: 1000, skip: 0, data: roots(0, 20) };
  rendered: ListRange[] = [];
  // Like an app that loads the roots it is told are rendered.
  loadRendered = false;

  // The rows of roots not loaded yet have no item.
  identity = (folder: Folder) => folder?.id;
  getChildren = (folder: Folder) =>
    Array.from({ length: folder.children ?? 0 }, (_, i) => ({ id: `${folder.id}-${i + 1}` }));

  load(skip: number, count: number) {
    this.range = { total: 1000, skip, data: roots(skip, count) };
  }

  onRendered(range: ListRange) {
    this.rendered.push(range);
    if (this.loadRendered) {
      this.load(range.start, range.end - range.start);
    }
  }
}

// Roots r<start> to r<start + count - 1>, each with two children.
function roots(start: number, count: number): Folder[] {
  return Array.from({ length: count }, (_, i) => ({ id: `r${start + i}`, children: 2 }));
}

@Component({
  template: `
    <clr-datagrid>
      <clr-dg-column>Name</clr-dg-column>
      <clr-dg-row *ngFor="let folder of roots" [clrDgItem]="folder">
        <clr-dg-cell [attr.id]="'cell-' + folder.id">{{ folder.id }}</clr-dg-cell>
      </clr-dg-row>
    </clr-datagrid>
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
class FlatTest {
  roots: Folder[] = [{ id: 'a' }, { id: 'b' }];
}

describe('Datagrid', () => {
  describe('Components', () => {
    describe('ClrDatagridTreeItems', function () {
      let fixture: ComponentFixture<TreeTest>;
      let context: TreeTest;
      let element: HTMLElement;

      // The rows themselves, whichever container the datagrid's render cycle has put them in at this point.
      function rows(): HTMLElement[] {
        return Array.from(element.querySelectorAll('clr-dg-row:not(.datagrid-row-loading)'));
      }

      // The visible text of the first cell, without the hidden label of the toggle.
      function rowNames() {
        return rows().map(row => row.querySelector<HTMLElement>('.datagrid-tree-cell-text')!.innerText.trim());
      }

      function masterRow(index: number) {
        return rows()[index].querySelector('[role=row]')!;
      }

      function toggleButton(index: number) {
        return rows()[index].querySelector<HTMLButtonElement>('.datagrid-tree-toggle');
      }

      function toggle(index: number) {
        toggleButton(index)!.click();
        renderFixture(fixture);
      }

      function press(index: number, key: string) {
        toggleButton(index)!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
        renderFixture(fixture);
      }

      beforeEach(function () {
        TestBed.configureTestingModule({
          imports: [ClrDatagridModule, NoopAnimationsModule],
          declarations: [TreeTest, VirtualTreeTest, VirtualRangeTreeTest, FlatTest],
        });
        fixture = TestBed.createComponent(TreeTest);
        context = fixture.componentInstance;
        element = fixture.nativeElement;
        renderFixture(fixture);
      });

      afterEach(() => fixture.destroy());

      describe('View', function () {
        it('renders the roots as a treegrid with their level', function () {
          expect(rowNames()).toEqual(['a', 'b', 'c']);
          expect(element.querySelector('[role=treegrid]')).not.toBeNull();
          expect(masterRow(0).getAttribute('aria-level')).toBe('1');
          expect(masterRow(0).getAttribute('aria-expanded')).toBe('false');
          expect(masterRow(0).getAttribute('aria-setsize')).toBe('3');
        });

        it('puts the toggle in the indented first cell and leaves no room for expandable rows', function () {
          expect(element.querySelector('.datagrid-header .datagrid-expandable-caret')).toBeNull();
          rows().forEach(row => {
            expect(row.querySelector('.datagrid-row-master .datagrid-expandable-caret')).toBeNull();
          });
          expect(rows()[0].querySelector('.datagrid-tree-cell .datagrid-tree-toggle')).not.toBeNull();
        });

        // The cell of a column, wherever the column is on screen.
        function cellOf(row: number, text: RegExp) {
          return Array.from(rows()[row].querySelectorAll<HTMLElement>('clr-dg-cell')).find(cell =>
            text.test(cell.innerText.trim())
          );
        }

        it('keeps the toggle in its column when another column is pinned', async function () {
          context.pinSize = true;
          renderFixture(fixture);
          await fixture.whenStable();
          expect(cellOf(0, /^a$/)!.querySelector('.datagrid-tree-toggle')).not.toBeNull();
          expect(cellOf(0, /^2$/)!.querySelector('.datagrid-tree-toggle')).toBeNull();
        });

        it('puts the toggle in the columns marked with clrDgTreeToggle', function () {
          context.toggleOnSize = true;
          renderFixture(fixture);
          expect(cellOf(0, /^a$/)!.querySelector('.datagrid-tree-toggle')).toBeNull();
          expect(cellOf(0, /^2$/)!.querySelector('.datagrid-tree-toggle')).not.toBeNull();
          expect(cellOf(0, /^2$/)!.classList).toContain('datagrid-tree-cell');

          context.toggleOnName = true;
          renderFixture(fixture);
          expect(rows()[0].querySelectorAll('.datagrid-tree-toggle').length).toBe(2);
        });

        it('counts the roots across pages once the total comes in', function () {
          fixture.debugElement.query(By.directive(ClrDatagrid)).injector.get(Page).totalItems = 23;
          renderFixture(fixture);
          expect(masterRow(0).getAttribute('aria-posinset')).toBe('1');
          expect(masterRow(0).getAttribute('aria-setsize')).toBe('23');
        });

        it('only offers the toggle on expandable rows', function () {
          expect(rows().map(row => !!row.querySelector('.datagrid-tree-toggle'))).toEqual([true, true, false]);
        });

        it('names the toggle with the action and the leading cell of its row', function () {
          const button = toggleButton(0);
          const [action, cell] = button!.getAttribute('aria-labelledby')!.split(' ');
          expect(document.getElementById(action)!.textContent.trim()).toBe('Expand');
          expect(document.getElementById(cell)).toBe(rows()[0].querySelector<HTMLElement>('clr-dg-cell'));
        });

        it('names the toggle of another column after the leading cell too, a pinned one first', async function () {
          context.toggleOnSize = true;
          renderFixture(fixture);
          const labelCell = () =>
            document.getElementById(toggleButton(0)!.getAttribute('aria-labelledby')!.split(' ')[1]);
          expect(labelCell()).toBe(cellOf(0, /^a$/));

          context.pinSize = true;
          renderFixture(fixture);
          await fixture.whenStable();
          expect(labelCell()).toBe(cellOf(0, /^2$/));
        });

        it('indents the content inside the cell, which keeps the padding of its header', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          const text = (index: number) =>
            rows()[index].querySelector<HTMLElement>('.datagrid-tree-cell-text')!.getBoundingClientRect();
          expect(text(1).left - text(0).left).toBeGreaterThan(0);
          expect(getComputedStyle(cellOf(0, /^a$/)!).paddingLeft).toBe(
            getComputedStyle(cellOf(1, /^a1$/)!).paddingLeft
          );
          // The toggle comes before the text, in the content.
          expect(toggleButton(0)!.getBoundingClientRect().right).toBeLessThanOrEqual(text(0).left);
        });

        it('centres the toggle on the first line of the text, whatever its line height', function () {
          const text = rows()[0].querySelector<HTMLElement>('.datagrid-tree-cell-text')!;
          const centre = (rect: DOMRect) => rect.top + rect.height / 2;
          const firstLine = () => {
            const range = document.createRange();
            range.selectNodeContents(text);
            return centre(range.getClientRects()[0]);
          };
          for (const lineHeight of ['16px', '32px']) {
            rows()[0].querySelector<HTMLElement>('.datagrid-tree-cell-content')!.style.lineHeight = lineHeight;
            expect(centre(toggleButton(0)!.getBoundingClientRect())).toBeCloseTo(firstLine(), 0);
          }
        });

        it('shows the rows of items loading at the end, which have no item', function () {
          // Without selection: with it, the rows that have no item fail on next too, in the lock of their checkbox.
          context.selectionType = SelectionType.None;
          context.loadingMore = true;
          expect(() => renderFixture(fixture)).not.toThrow();
          expect(element.querySelectorAll('.datagrid-row-loading').length).toBeGreaterThan(0);
          expect(rowNames()).toEqual(['a', 'b', 'c']);
        });

        it('works out the tree of a row only when it changes, however many times its cells read it', function () {
          const rowComponents = fixture.debugElement
            .queryAll(By.directive(ClrDatagridRow))
            .map(row => row.componentInstance as ClrDatagridRow);
          const spies = rowComponents.map(row => vi.spyOn(row as any, 'workOutTreeCells'));
          renderFixture(fixture);
          rowComponents.forEach(row => [row._tree, row._tree, row._tree]);
          spies.forEach(spy => expect(spy).not.toHaveBeenCalled());
        });

        it('leaves the cells of other datagrids alone', function () {
          const flat = TestBed.createComponent(FlatTest);
          renderFixture(flat);
          const cells = flat.debugElement.queryAll(By.directive(ClrDatagridCell));
          expect(cells.length).toBe(2);
          expect(flat.nativeElement.querySelector('.datagrid-tree-cell')).toBeNull();
          expect(cells.map(cell => cell.nativeElement.id)).toEqual(['cell-a', 'cell-b']);
          flat.destroy();
        });
      });

      describe('Loading children', function () {
        it('fetches the children on expand and shows them below their parent', function () {
          toggle(0);
          expect(context.requests).toEqual(['a']);
          expect(rowNames()).toEqual(['a', 'b', 'c']);
          expect(masterRow(0).getAttribute('aria-busy')).toBe('true');
          // The toggle stays, with a spinner in place of its icon.
          expect(toggleButton(0)!.querySelector('.spinner')).not.toBeNull();
          expect(toggleButton(0)!.querySelector('cds-icon')).toBeNull();

          context.respond('a', 2);
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'c']);
          expect(masterRow(0).getAttribute('aria-busy')).toBeNull();
          expect(toggleButton(0)!.querySelector('.spinner')).toBeNull();
          expect(toggleButton(0)!.querySelector('cds-icon')).not.toBeNull();
          expect(masterRow(1).getAttribute('aria-level')).toBe('2');
          expect(masterRow(1).getAttribute('aria-posinset')).toBe('1');
          expect(masterRow(1).getAttribute('aria-setsize')).toBe('2');
        });

        it('is no longer busy when the row is collapsed before its children come in', function () {
          toggle(0);
          expect(masterRow(0).getAttribute('aria-busy')).toBe('true');
          toggle(0);
          expect(masterRow(0).getAttribute('aria-busy')).toBeNull();
          context.respond('a', 2);
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'b', 'c']);
        });

        it('uses the first result of a loader only', function () {
          toggle(0);
          context.respond('a', 2);
          context.respond('a', 4);
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'c']);
        });

        it('accepts a Promise', async function () {
          context.loader = 'promise';
          toggle(0);
          context.respond('a', 1);
          await fixture.whenStable();
          // The result is applied on the next frame.
          await new Promise(resolve => requestAnimationFrame(resolve));
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'b', 'c']);
        });

        it('accepts children returned directly', function () {
          context.loader = 'sync';
          toggle(0);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'c']);
          expect(masterRow(0).getAttribute('aria-busy')).toBeNull();
        });

        it('applies the results that come in together on the next frame, at once', async function () {
          context.datagrid.expandAllTreeRows();
          renderFixture(fixture);
          context.respond('a', 2, { now: false });
          context.respond('b', 1, { now: false });
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'b', 'c']);

          await new Promise(resolve => requestAnimationFrame(resolve));
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'b1', 'c']);
        });

        it('closes the row again when the loader ends without children', function () {
          toggle(0);
          context.end('a');
          renderFixture(fixture);
          expect(masterRow(0).getAttribute('aria-expanded')).toBe('false');
          expect(masterRow(0).getAttribute('aria-busy')).toBeNull();
        });

        it('closes the row again when loading fails, and reports it', function () {
          toggle(0);
          context.fail('a');
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'b', 'c']);
          expect(masterRow(0).getAttribute('aria-expanded')).toBe('false');
          expect(masterRow(0).getAttribute('aria-busy')).toBeNull();
          expect(context.expandedChanges).toEqual([
            { id: 'a', expanded: true },
            { id: 'a', expanded: false },
          ]);

          toggle(0);
          expect(context.requests).toEqual(['a', 'a']);
        });

        it('collapses without fetching again, and keeps the selection of hidden rows', async function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);

          context.datagrid.selection.setSelected({ id: 'a1' }, true);
          await fixture.whenStable();
          renderFixture(fixture);
          toggle(0);
          // Selection emits through an RxJS zero-delay timer, outside Angular rendering stability.
          await delay();
          await fixture.whenStable();
          expect(rowNames()).toEqual(['a', 'b', 'c']);
          expect(context.selected.map(f => f.id)).toEqual(['a1']);

          toggle(0);
          expect(context.requests.length).toBe(1);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'c']);
        });

        it('keeps rows expanded when the roots are replaced', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);

          context.roots = context.roots.map(folder => ({ ...folder }));
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'c']);
          expect(context.requests.length).toBe(1);
        });

        it('renders the roots pushed, removed or sorted in place', function () {
          context.roots.push({ id: 'd' });
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'b', 'c', 'd']);

          context.roots.reverse();
          context.roots.splice(1, 1);
          renderFixture(fixture);
          expect(rowNames()).toEqual(['d', 'b', 'a']);
        });

        it('treats a loader that throws like a failed request', function () {
          context.loader = 'throw';
          renderFixture(fixture);
          toggle(0);
          expect(masterRow(0).getAttribute('aria-expanded')).toBe('false');
          expect(context.expandedChanges.map(change => change.expanded)).toEqual([true, false]);
        });

        it('keeps the children of a row that goes away, e.g. to another page, for when it comes back', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);

          const page = context.roots;
          context.roots = [{ id: 'd' }];
          renderFixture(fixture);
          context.roots = page.map(folder => ({ ...folder }));
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'c']);
          expect(context.requests).toEqual(['a']);
        });

        it('drops a failure that came in before its row was reloaded', async function () {
          toggle(0);
          context['observables'].get('a')!.error(new Error('offline'));
          context.datagrid.reloadTreeChildren(context.roots[0]);
          renderFixture(fixture);
          await new Promise(resolve => requestAnimationFrame(resolve));
          renderFixture(fixture);
          expect(masterRow(0).getAttribute('aria-expanded')).toBe('true');
          expect(masterRow(0).getAttribute('aria-busy')).toBe('true');

          context.respond('a', 1);
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'b', 'c']);
        });

        it('fetches the children of an open child again when it comes back from another page', function () {
          toggle(0);
          applyNow(() => context['observables'].get('a')!.next([{ id: 'a1', children: 1 }]));
          renderFixture(fixture);
          toggle(1); // a1, still loading when its page goes away
          expect(context.requests).toEqual(['a', 'a1']);

          const page = context.roots;
          context.roots = [{ id: 'd' }];
          renderFixture(fixture);
          context.roots = page;
          renderFixture(fixture);
          expect(context.requests).toEqual(['a', 'a1', 'a1']);
          context.respond('a1', 1);
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a11', 'b', 'c']);
        });

        it('fetches the children of rows on other pages again after a reload of the whole tree', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          const page = context.roots;
          context.roots = [{ id: 'd' }];
          renderFixture(fixture);

          context.datagrid.reloadTreeChildren();
          context.roots = page;
          renderFixture(fixture);
          expect(context.requests).toEqual(['a', 'a']);
        });

        it('fetches the children of a row on another page again after a reload of that row', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          const page = context.roots;
          context.roots = [{ id: 'd' }];
          renderFixture(fixture);

          context.datagrid.reloadTreeChildren(page[0]);
          context.roots = page;
          renderFixture(fixture);
          expect(context.requests).toEqual(['a', 'a']);
        });

        it('keeps the rows when the roots are replaced by copies', function () {
          const before = rows();
          context.roots = context.roots.map(folder => ({ ...folder }));
          renderFixture(fixture);
          expect(rows()).toEqual(before);
        });

        it('drops the toggle of a row whose children are empty, also after the roots are replaced', function () {
          toggle(1);
          context.respond('b', 0);
          renderFixture(fixture);
          expect(toggleButton(1)).toBeNull();
          expect(masterRow(1).getAttribute('aria-expanded')).toBeNull();

          context.roots = context.roots.map(folder => ({ ...folder }));
          renderFixture(fixture);
          expect(toggleButton(1)).toBeNull();
        });

        it('gives the focus to the cell when the focused toggle goes away', function () {
          toggleButton(1)!.focus();
          toggle(1);
          context.respond('b', 0);
          renderFixture(fixture);
          expect(document.activeElement).toBe(rows()[1].querySelector('clr-dg-cell'));
        });

        it('fetches the children of one row again', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);

          context.datagrid.reloadTreeChildren(context.roots[0]);
          renderFixture(fixture);
          expect(context.requests).toEqual(['a', 'a']);
          context.respond('a', 3);
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'a3', 'b', 'c']);
        });

        it('drops a result that came in before its row was reloaded', async function () {
          toggle(0);
          context.respond('a', 2, { now: false });
          context.datagrid.reloadTreeChildren(context.roots[0]);
          renderFixture(fixture);
          await new Promise(resolve => requestAnimationFrame(resolve));
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'b', 'c']);
          expect(masterRow(0).getAttribute('aria-busy')).toBe('true');

          context.respond('a', 3);
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'a3', 'b', 'c']);
        });

        it('fetches the open rows again, and the closed ones when they open', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          toggle(3); // b
          context.respond('b', 1);
          renderFixture(fixture);
          toggle(3); // b, closed again
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'c']);
          expect(context.requests).toEqual(['a', 'b']);

          context.datagrid.reloadTreeChildren();
          renderFixture(fixture);
          expect(context.requests).toEqual(['a', 'b', 'a']);

          toggle(1); // b, now that a's children are not loaded yet
          expect(context.requests).toEqual(['a', 'b', 'a', 'b']);
        });
      });

      describe('Focus', function () {
        it('goes to the parent when the parent of the row that had it is reloaded', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          const cell = rows()[1].querySelector<HTMLElement>('clr-dg-cell');
          context.datagrid.keyNavigation.setActiveCell(cell!);
          cell!.focus();

          context.datagrid.reloadTreeChildren(context.roots[0]);
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'b', 'c']);
          expect(rows()[0].contains(document.activeElement)).toBe(true);
        });

        it('keeps the tab stop of the grid in the rows when the row that had it is hidden', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          context.datagrid.keyNavigation.setActiveCell(rows()[1].querySelector<HTMLElement>('clr-dg-cell')!);
          const outside = document.createElement('button');
          document.body.appendChild(outside);
          outside.focus();

          toggle(0);
          expect(rows()[0].querySelector('[tabindex="0"]')).not.toBeNull();
          expect(document.activeElement).toBe(outside);
          outside.remove();
        });

        it('goes to the collapsed row when the row that had it is hidden', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          const cell = rows()[1].querySelector<HTMLElement>('clr-dg-cell');
          cell!.setAttribute('tabindex', '-1');
          cell!.focus();

          context.expanded = { a: false };
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'b', 'c']);
          expect(document.activeElement).toBe(toggleButton(0));
        });
      });

      describe('Template API', function () {
        it('expands and collapses rows with clrDgExpanded, without reporting it back', function () {
          context.expanded = { a: true };
          renderFixture(fixture);
          expect(context.requests).toEqual(['a']);
          context.respond('a', 2);
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'c']);
          expect(context.datagrid.rows.first.expanded).toBe(true);

          context.expanded = { a: false };
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'b', 'c']);
          expect(context.expandedChanges).toEqual([]);
        });

        it('reports with clrDgExpandedChange the rows the user expands and collapses', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          toggle(0);
          expect(context.expandedChanges).toEqual([
            { id: 'a', expanded: true },
            { id: 'a', expanded: false },
          ]);
        });

        it('reports that a row clrDgExpanded opened closed again, as its children came back empty', function () {
          context.expanded = { a: true };
          renderFixture(fixture);
          context.respond('a', 0);
          renderFixture(fixture);
          expect(masterRow(0).getAttribute('aria-expanded')).toBeNull();
          expect(context.expandedChanges).toEqual([{ id: 'a', expanded: false }]);
        });

        it('expands a row that clrDgTreeExpandable and clrDgExpanded turn on together', function () {
          context.roots[2].children = 1;
          context.expanded = { c: true };
          renderFixture(fixture);
          expect(context.requests).toEqual(['c']);
          expect(masterRow(2).getAttribute('aria-expanded')).toBe('true');
        });

        it('collapses a row when clrDgTreeExpandable turns false, and reports it after the check', async function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);

          context.roots = [{ id: 'a' }, ...context.roots.slice(1)];
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'b', 'c']);
          expect(toggleButton(0)).toBeNull();
          await fixture.whenStable();
          expect(context.expandedChanges.at(-1)).toEqual({ id: 'a', expanded: false });
          expect(context.expanded['a']).toBe(false);
        });

        it('declares a row to the tree only when one of its tree inputs changes', function () {
          const tree = fixture.debugElement.query(By.directive(ClrDatagrid)).injector.get(DatagridTreeService);
          const declared = vi.spyOn(tree, 'rowDeclared');
          const row = context.datagrid.rows.first;

          row.ngOnChanges({ detailHidden: new SimpleChange(false, true, false) });
          expect(declared).not.toHaveBeenCalled();

          context.roots[0].children = 0;
          renderFixture(fixture);
          expect(declared).toHaveBeenCalledTimes(1);
        });
      });

      describe('Expand and collapse all', function () {
        function expandAll() {
          context.datagrid.expandAllTreeRows();
          renderFixture(fixture);
        }

        function collapseAll() {
          context.datagrid.collapseAllTreeRows();
          renderFixture(fixture);
        }

        it('expands every row that can be expanded and fetches its children', function () {
          expandAll();
          expect(context.requests).toEqual(['a', 'b']);
          context.respond('a', 2);
          context.respond('b', 1);
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'b1', 'c']);
          expect(toggleButton(5)).toBeNull();
          // The new rows say they have no children before any is asked for.
          expect(context.requests).toEqual(['a', 'b']);
          expect(context.expandedChanges).toEqual([
            { id: 'a', expanded: true },
            { id: 'b', expanded: true },
          ]);
        });

        it('expands every level, and reports the rows it opens as they are shown', async function () {
          context.loader = 'sync';
          context.getChildren = (folder: Folder) => {
            context.requests.push(folder.id);
            return folder.id.length < 3 ? [{ id: `${folder.id}1`, children: 1 }] : [{ id: `${folder.id}1` }];
          };
          context.roots = [{ id: 'a', children: 1 }];
          renderFixture(fixture);

          expandAll();
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a11', 'a111']);
          expect(context.requests).toEqual(['a', 'a1', 'a11']);
          await fixture.whenStable();
          expect(context.expandedChanges).toEqual([
            { id: 'a', expanded: true },
            { id: 'a1', expanded: true },
            { id: 'a11', expanded: true },
          ]);
        });

        it('expands the rows that come in afterwards, until a row is collapsed', function () {
          expandAll();
          context.roots = [{ id: 'd', children: 1 }];
          renderFixture(fixture);
          expect(context.requests).toEqual(['a', 'b', 'd']);
          expect(masterRow(0).getAttribute('aria-expanded')).toBe('true');

          toggle(0);
          context.roots = [{ id: 'e', children: 1 }];
          renderFixture(fixture);
          expect(masterRow(0).getAttribute('aria-expanded')).toBe('false');
        });

        it('collapses every row, also on other pages', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          const page = context.roots;
          context.roots = [{ id: 'd', children: 1 }];
          renderFixture(fixture);
          toggle(0);
          context.roots = page;
          renderFixture(fixture);
          context.expandedChanges = [];

          collapseAll();
          expect(rowNames()).toEqual(['a', 'b', 'c']);
          expect(context.expandedChanges).toEqual([{ id: 'a', expanded: false }]);
          context.roots = [{ id: 'd', children: 1 }];
          renderFixture(fixture);
          expect(masterRow(0).getAttribute('aria-expanded')).toBe('false');
        });

        it('collapses the rows under a collapsed row too, and updates their binding when they are shown', async function () {
          context.loader = 'sync';
          context.getChildren = (folder: Folder) => [{ id: `${folder.id}1`, children: 1 }];
          context.roots = [{ id: 'a', children: 1 }];
          renderFixture(fixture);
          toggle(0);
          toggle(1);
          toggle(0);
          expect(context.expanded['a1']).toBe(true);

          collapseAll();
          toggle(0);
          expect(rowNames()).toEqual(['a', 'a1']);
          await fixture.whenStable();
          expect(context.expanded['a1']).toBe(false);
        });

        it('keeps a bound row it collapsed on another page closed, and updates its binding', async function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          const page = context.roots;
          context.roots = [{ id: 'd' }];
          renderFixture(fixture);
          collapseAll();
          context.expandedChanges = [];

          context.roots = page;
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'b', 'c']);
          await fixture.whenStable();
          renderFixture(fixture);
          expect(context.expandedChanges).toEqual([{ id: 'a', expanded: false }]);
          expect(context.expanded['a']).toBe(false);

          // The binding works again.
          context.expanded['a'] = true;
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'c']);
        });

        it('reports nothing for a row expand all and collapse all both changed while it was not shown', async function () {
          const page = context.roots;
          context.roots = [{ id: 'd' }];
          renderFixture(fixture);
          expandAll();
          collapseAll();
          context.roots = page;
          renderFixture(fixture);
          await fixture.whenStable();
          expect(context.expandedChanges).toEqual([]);
          expect(rowNames()).toEqual(['a', 'b', 'c']);
        });

        it('moves the focus out of the rows it hides', function () {
          expandAll();
          context.respond('a', 2);
          renderFixture(fixture);
          element.querySelectorAll('[tabindex="0"]').forEach(cell => cell.setAttribute('tabindex', '-1'));
          const childCell = rows()[1].querySelector<HTMLElement>('clr-dg-cell')!;
          childCell.setAttribute('tabindex', '0');
          childCell.focus();

          collapseAll();
          expect(rows()[0].contains(document.activeElement)).toBe(true);
          expect(element.querySelector('[role=row][aria-level] [tabindex="0"]')).not.toBe(childCell);
        });
      });

      describe('Keyboard', function () {
        it('leaves Right and Left on the toggle to the navigation between cells', function () {
          toggleButton(0)!.focus();
          press(0, 'ArrowRight');
          press(0, 'ArrowLeft');
          expect(context.requests).toEqual([]);
          expect(masterRow(0).getAttribute('aria-expanded')).toBe('false');
        });

        it('keeps the focus on the toggle when the children come in', function () {
          toggleButton(0)!.focus();
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'c']);
          expect(document.activeElement).toBe(toggleButton(0));
        });
      });

      describe('Selection', function () {
        it('gives child rows their own actions and selection', function () {
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          expect(rows()[1].querySelector('clr-dg-action-overflow')).not.toBeNull();
          expect(rows()[1].querySelector('input[type=checkbox]')).not.toBeNull();
        });

        it('selects only the row itself by default', async function () {
          context.cascade = undefined;
          renderFixture(fixture);
          toggle(0);
          context.respond('a', 2);
          renderFixture(fixture);
          await fixture.whenStable();
          rows()[0].querySelector<HTMLLabelElement>('.datagrid-select label')!.click();
          renderFixture(fixture);
          await fixture.whenStable();
          expect(context.datagrid.selection.current!.map(folder => folder.id)).toEqual(['a']);
          expect(rows()[0].querySelector<HTMLInputElement>('.datagrid-select input')!.indeterminate).toBe(false);
        });

        describe('of descendants', function () {
          function checkbox(index: number) {
            return rows()[index].querySelector<HTMLInputElement>('.datagrid-select input')!;
          }

          function selectedIds() {
            return context.datagrid.selection.current!.map(folder => folder.id).sort();
          }

          // Through the label, like a user: it is what covers the checkbox.
          async function click(index: number) {
            rows()[index].querySelector<HTMLLabelElement>('.datagrid-select label')!.click();
            renderFixture(fixture);
            // Selection emits through an RxJS zero-delay timer, outside Angular rendering stability.
            await delay();
            await fixture.whenStable();
            renderFixture(fixture);
          }

          beforeEach(async function () {
            toggle(0);
            context.respond('a', 2);
            renderFixture(fixture);
            // Lets the checkboxes take their initial value before the tests click them.
            await fixture.whenStable();
            // a, a1, a2, b, c
          });

          it('selects and deselects a parent with its loaded descendants', async function () {
            await click(0);
            expect(selectedIds()).toEqual(['a', 'a1', 'a2']);
            expect(context.selected.map(folder => folder.id).sort()).toEqual(['a', 'a1', 'a2']);

            await click(0);
            expect(selectedIds()).toEqual([]);
          });

          it('makes a parent indeterminate when only some children are selected', async function () {
            await click(1);
            expect(selectedIds()).toEqual(['a1']);
            expect(checkbox(0).indeterminate).toBe(true);
            expect(checkbox(0).checked).toBe(false);

            await click(2);
            expect(selectedIds()).toEqual(['a', 'a1', 'a2']);
            expect(checkbox(0).indeterminate).toBe(false);
            expect(checkbox(0).checked).toBe(true);
          });

          it('deselects the parent when one of its children is deselected', async function () {
            await click(0);
            await click(2);
            expect(selectedIds()).toEqual(['a1']);
            expect(checkbox(0).indeterminate).toBe(true);
          });

          it('selects children that load after their parent was selected', async function () {
            await click(3); // b, not loaded yet
            toggle(3);
            context.respond('b', 2);
            renderFixture(fixture);
            await fixture.whenStable();
            // Lets the two-way [(clrDgSelected)] binding catch up, as the application would.
            renderFixture(fixture);
            expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'b1', 'b2', 'c']);
            expect(selectedIds()).toEqual(['b', 'b1', 'b2']);
          });

          it('leaves out the children that load after their parent was selected but cannot be selected', async function () {
            context.locked = ['b2'];
            renderFixture(fixture);
            await click(3);
            toggle(3);
            context.respond('b', 2);
            renderFixture(fixture);
            // Selection emits through an RxJS zero-delay timer, outside Angular rendering stability.
            await delay();
            await fixture.whenStable();
            renderFixture(fixture);
            expect(selectedIds()).toEqual(['b', 'b1']);
            expect(context.selected.map(folder => folder.id).sort()).toEqual(['b', 'b1']);
          });

          it('leaves out the children that cannot be selected when their parent is selected while they are hidden', async function () {
            context.locked = ['a2'];
            renderFixture(fixture);
            toggle(0);
            await fixture.whenStable();
            await click(0);
            expect(selectedIds()).toEqual(['a', 'a1']);

            toggle(0);
            await fixture.whenStable();
            renderFixture(fixture);
            expect(selectedIds()).toEqual(['a', 'a1']);
          });

          it('reloads a selected row whose open children load their own children right away', async function () {
            context.getChildren = (folder: Folder) =>
              folder.id === 'b' ? [{ id: 'b1', children: 1 }] : [{ id: `${folder.id}1` }];
            renderFixture(fixture);
            toggle(3); // b
            toggle(4); // b1
            await click(3);
            expect(selectedIds()).toEqual(['b', 'b1', 'b11']);

            context.datagrid.reloadTreeChildren(context.roots[1]);
            renderFixture(fixture);
            expect(rowNames()).toEqual(['a', 'a1', 'a2', 'b', 'b1', 'b11', 'c']);
            expect(selectedIds()).toEqual(['b', 'b1', 'b11']);
          });

          it('takes the loaded descendants of rows selected on their own when the mode changes', async function () {
            context.cascade = false;
            renderFixture(fixture);
            await click(0);
            expect(selectedIds()).toEqual(['a']);

            context.cascade = true;
            renderFixture(fixture);
            await fixture.whenStable();
            expect(selectedIds()).toEqual(['a', 'a1', 'a2']);
          });

          it('selects everything loaded from the header checkbox', async function () {
            element.querySelector<HTMLLabelElement>('.datagrid-header .datagrid-select label')!.click();
            renderFixture(fixture);
            await fixture.whenStable();
            expect(selectedIds()).toEqual(['a', 'a1', 'a2', 'b', 'c']);
          });
        });
      });

      describe('Virtual scroll', function () {
        let virtual: ComponentFixture<VirtualTreeTest>;
        let host: HTMLElement;

        // Renders the grid, after `setup` changed the inputs if given, and lets the virtual scroll render its rows.
        async function render(setup?: (test: VirtualTreeTest) => void) {
          virtual = TestBed.createComponent(VirtualTreeTest);
          host = virtual.nativeElement;
          setup?.(virtual.componentInstance);
          await settle();
        }

        async function settle() {
          renderFixture(virtual);
          await delay();
          renderFixture(virtual);
        }

        function virtualRows() {
          return Array.from(host.querySelectorAll<HTMLElement>('.datagrid-rows clr-dg-row'));
        }

        function names() {
          return virtualRows().map(row => row.querySelector<HTMLElement>('clr-dg-cell')!.innerText.trim());
        }

        function grid(): ClrDatagrid {
          return virtual.debugElement.query(By.directive(ClrDatagrid)).componentInstance;
        }

        // The first cell of the row that has the focus.
        function focusedName() {
          return document.activeElement!.closest('clr-dg-row')!.querySelector('clr-dg-cell')!.textContent.trim();
        }

        afterEach(() => virtual?.destroy());

        it('expands a root that was removed and added back', async function () {
          await render(test => {
            test.roots = [{ id: 'x' }, { id: 'a', children: 2 }];
          });
          const [x, a] = virtual.componentInstance.roots;
          virtual.componentInstance.roots = [x];
          await settle();
          virtual.componentInstance.roots = [x, a];
          await settle();
          expect(names()).toEqual(['x', 'a']);

          virtualRows()[1].querySelector<HTMLButtonElement>('.datagrid-tree-toggle')!.click();
          await settle();
          expect(names()).toEqual(['x', 'a', 'a1', 'a2']);
        });

        it('renders the expanded tree as one list', async function () {
          await render();
          expect(names()).toEqual(['a', 'b']);
          expect(host.querySelector('[role=treegrid]')!.getAttribute('aria-rowcount')).toBe('2');

          host.querySelector<HTMLButtonElement>('.datagrid-tree-toggle')!.click();
          await settle();
          expect(names()).toEqual(['a', 'a1', 'a2', 'b']);
          expect(host.querySelector('[role=treegrid]')!.getAttribute('aria-rowcount')).toBe('4');
        });

        it('expands all rows, fetching the children of the rendered ones only', async function () {
          const requests: string[] = [];
          await render(test => {
            test.roots = Array.from({ length: 100 }, (_, i) => ({ id: `r${i}`, children: 1 }));
            test.getChildren = (folder: Folder) => {
              requests.push(folder.id);
              return [{ id: `${folder.id}-1` }];
            };
          });

          grid().expandAllTreeRows();
          await settle();
          expect(requests.length).toBeGreaterThan(0);
          expect(requests.length).toBeLessThan(100);
          expect(host.querySelector('.datagrid-rows [role=row][aria-level="2"]')).not.toBeNull();
        });

        it('keeps the rows expanded when it reuses them for other items', async function () {
          // Every other row can have children, so a reused row changes whether it can be expanded.
          await render(test => {
            test.roots = Array.from({ length: 100 }, (_, i) => ({ id: `r${i}`, children: i % 2 ? 0 : 1 }));
            test.getChildren = (folder: Folder) => [{ id: `${folder.id}-1` }];
          });
          grid().expandAllTreeRows();
          renderFixture(virtual);

          grid().virtualScroll!.scrollToIndex(120);
          await delay(50);
          renderFixture(virtual);
          await delay(50);
          renderFixture(virtual);
          const expandable = Array.from(host.querySelectorAll('.datagrid-rows [role=row][aria-expanded]'));
          expect(expandable.length).toBeGreaterThan(0);
          expect(expandable.every(row => row.getAttribute('aria-expanded') === 'true')).toBe(true);
        });

        it('keeps the focus on its item when rows are inserted above it', async function () {
          await render();
          const cell = virtualRows()[1].querySelector<HTMLElement>('clr-dg-cell')!;
          cell.setAttribute('tabindex', '-1');
          cell.focus();

          virtualRows()[0].querySelector<HTMLButtonElement>('.datagrid-tree-toggle')!.click();
          await settle();
          await delay();
          expect(focusedName()).toBe('b');
        });

        it('gives the focus back to the element of the cell that had it', async function () {
          await render();
          virtualRows()[1].querySelector<HTMLButtonElement>('.share')!.focus();

          virtualRows()[0].querySelector<HTMLButtonElement>('.datagrid-tree-toggle')!.click();
          await settle();
          await delay();
          expect(document.activeElement!.classList).toContain('share');
          expect(focusedName()).toBe('b');
        });

        it('leaves the focus where the user moved it before the rows were rendered', async function () {
          await render();
          const outside = document.createElement('button');
          document.body.appendChild(outside);
          virtualRows()[1].querySelector<HTMLButtonElement>('.share')!.focus();

          host.querySelector<HTMLButtonElement>('.datagrid-tree-toggle')!.click();
          outside.focus();
          await settle();
          await delay();
          expect(document.activeElement).toBe(outside);
          outside.remove();
        });

        it('keeps the tab stop of the grid in the rows when the row that had it is hidden', async function () {
          await render();
          host.querySelector<HTMLButtonElement>('.datagrid-tree-toggle')!.click();
          await settle();
          grid().keyNavigation.setActiveCell(virtualRows()[1].querySelector<HTMLElement>('clr-dg-cell')!);

          grid().collapseAllTreeRows();
          await settle();
          expect(names()).toEqual(['a', 'b']);
          expect(virtualRows()[0].querySelector('[tabindex="0"]')).not.toBeNull();
        });

        it('does not throw when the focused row goes away with its ancestors', async function () {
          await render();
          const cell = virtualRows()[1].querySelector<HTMLElement>('clr-dg-cell')!;
          cell.setAttribute('tabindex', '-1');
          cell.focus();

          virtual.componentInstance.roots = [{ id: 'a', children: 2 }];
          expect(() => renderFixture(virtual)).not.toThrow();
          await delay();
        });
      });

      describe('Virtual scroll with roots loaded by range', function () {
        let fixture: ComponentFixture<VirtualRangeTreeTest>;
        let host: HTMLElement;

        async function settle() {
          renderFixture(fixture);
          await delay(20);
          renderFixture(fixture);
        }

        function rows() {
          return Array.from(host.querySelectorAll<HTMLElement>('.datagrid-rows clr-dg-row'));
        }

        function rowOf(id: string) {
          return rows().find(row => row.querySelector<HTMLElement>('clr-dg-cell')!.innerText.trim() === id);
        }

        function rowCount() {
          return host.querySelector('[role=treegrid]')!.getAttribute('aria-rowcount');
        }

        function lastRendered() {
          return fixture.componentInstance.rendered[fixture.componentInstance.rendered.length - 1];
        }

        function grid(): ClrDatagrid {
          return fixture.debugElement.query(By.directive(ClrDatagrid)).componentInstance;
        }

        beforeEach(async function () {
          fixture = TestBed.createComponent(VirtualRangeTreeTest);
          host = fixture.nativeElement;
          await settle();
        });

        afterEach(() => fixture.destroy());

        it('shows the roots not loaded yet as rows without an item, and reports the rendered roots', function () {
          expect(rowCount()).toBe('1000');
          expect(rowOf('r0')!.querySelector('[role=row]')!.getAttribute('aria-setsize')).toBe('1000');
          expect(lastRendered().start).toBe(0);
          expect(lastRendered().end).toBeGreaterThan(0);
        });

        it('shows the roots of a range in the same change detection that brings them', async function () {
          fixture.componentInstance.range = { total: 500, skip: 0, data: [] };
          await settle();
          expect(rowOf('r0')).toBeUndefined();

          fixture.componentInstance.load(0, 20);
          renderFixture(fixture);
          expect(rowOf('r0')).toBeDefined();
        });

        it('shows the roots the app loads when it is told which roots are rendered, without a forced render', async function () {
          fixture.componentInstance.loadRendered = true;
          grid().virtualScroll!.scrollToIndex(600);
          await delay(50);
          await fixture.whenStable();
          // Past the roots loaded at first.
          expect(lastRendered().start).toBeGreaterThan(19);
          expect(rowOf(`r${lastRendered().start}`)).toBeDefined();
        });

        it('counts the children of loaded roots in the rows, and keeps them when other roots load', async function () {
          rowOf('r0')!.querySelector<HTMLButtonElement>('.datagrid-tree-toggle')!.click();
          await settle();
          expect(rowCount()).toBe('1002');

          fixture.componentInstance.load(500, 20);
          await settle();
          expect(rowCount()).toBe('1002');
          expect(rowOf('r0-1')).toBeDefined();
        });

        it('reports the roots it scrolls to, past the children of the expanded ones', async function () {
          rowOf('r0')!.querySelector<HTMLButtonElement>('.datagrid-tree-toggle')!.click();
          await settle();

          // Row 600 is root 598, after the two children of the first root.
          grid().virtualScroll!.scrollToIndex(600);
          await delay(50);
          await settle();
          expect(lastRendered().start).toBeLessThanOrEqual(598);
          expect(lastRendered().end).toBeGreaterThan(598);

          fixture.componentInstance.load(lastRendered().start, lastRendered().end - lastRendered().start);
          await settle();
          const root = rowOf('r598')!.querySelector('[role=row]')!;
          expect(root.getAttribute('aria-posinset')).toBe('599');
          expect(root.getAttribute('aria-level')).toBe('1');
        });

        it('loads a root again at its old place when a range moves it', async function () {
          fixture.componentInstance.range = { total: 1000, skip: 30, data: [{ id: 'r0', children: 2 }] };
          await settle();
          expect(rowOf('r0')!.querySelector('[role=row]')!.getAttribute('aria-posinset')).toBe('31');
          expect(rows()[0].querySelector<HTMLElement>('clr-dg-cell')!.innerText.trim()).toBe('');
        });
      });
    });
  });
});
