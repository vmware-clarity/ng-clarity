/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, signal, viewChild, viewChildren } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClrIcon } from '@clr/angular/icon';
import { delay } from '@clr/angular/testing';
import { ClrCommonStringsService, commonStringsDefault } from '@clr/angular/utils';

import { ClrVerticalNav } from './vertical-nav';
import { ClrVerticalNavGroup } from './vertical-nav-group';
import { ClrVerticalNavModule } from './vertical-nav.module';

/**
 * OnPush host that drives the nav only through signals and template events. Nothing here calls `markForCheck()`
 * or `detectChanges()`: the views are refreshed only because the nav state is held in signals.
 */
@Component({
  template: `
    <clr-vertical-nav [clrVerticalNavCollapsible]="collapsible()" [(clrVerticalNavCollapsed)]="collapsed">
      <a clrVerticalNavLink href="#" (click)="$event.preventDefault()">
        @if (icons()) {
          <cds-icon shape="home" clrVerticalNavIcon></cds-icon>
        }
        <span class="link-label">{{ label() }}</span>
      </a>
      @if (groups()) {
        <clr-vertical-nav-group [(clrVerticalNavGroupExpanded)]="groupExpanded">
          <a clrVerticalNavLink href="#" class="group-link" (click)="$event.preventDefault()">Group link</a>
          @if (icons()) {
            <cds-icon shape="folder" clrVerticalNavIcon></cds-icon>
          }
          Group
          <clr-vertical-nav-group-children *clrIfExpanded>
            <a clrVerticalNavLink href="#" class="child-link">{{ label() }} child</a>
          </clr-vertical-nav-group-children>
        </clr-vertical-nav-group>
        <clr-vertical-nav-group>
          Second group
          <clr-vertical-nav-group-children *clrIfExpanded>
            <a clrVerticalNavLink href="#" class="second-child-link">Second child</a>
          </clr-vertical-nav-group-children>
        </clr-vertical-nav-group>
      }
    </clr-vertical-nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
class OnPushVerticalNavHost {
  readonly collapsible = signal(true);
  readonly collapsed = signal(false);
  readonly groupExpanded = signal(false);
  readonly icons = signal(false);
  readonly groups = signal(false);
  readonly label = signal('Home');

  readonly nav = viewChild.required(ClrVerticalNav);
  readonly navGroups = viewChildren(ClrVerticalNavGroup);
}

/**
 * OnPush host with no output bindings, so that no output can refresh it: a change made through the component API is
 * rendered only if the state it writes is a signal.
 */
@Component({
  template: `
    <clr-vertical-nav [clrVerticalNavCollapsible]="true">
      <a clrVerticalNavLink href="#">Home</a>
      <clr-vertical-nav-group>
        Group
        <clr-vertical-nav-group-children *clrIfExpanded>
          <a clrVerticalNavLink href="#">Child</a>
        </clr-vertical-nav-group-children>
      </clr-vertical-nav-group>
    </clr-vertical-nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
class OnPushVerticalNavApiHost {
  readonly nav = viewChild.required(ClrVerticalNav);
  readonly navGroup = viewChild.required(ClrVerticalNavGroup);
}

/**
 * OnPush component projected into the nav that adds and removes a group and an icon from its own view. Its view is
 * refreshed on its own, and after the nav's host bindings when its parent is refreshed too, so the nav renders
 * `has-nav-groups` and `has-icons` only because the registration counts are signals read by those host bindings.
 */
@Component({
  selector: 'onpush-nav-section',
  template: `
    @if (icons()) {
      <a clrVerticalNavLink href="#" class="section-link">
        <cds-icon shape="user" clrVerticalNavIcon></cds-icon>
        Section link
      </a>
    }
    @if (groups()) {
      <clr-vertical-nav-group>
        Section group
        <clr-vertical-nav-group-children *clrIfExpanded="groupExpanded()">
          <a clrVerticalNavLink href="#" class="section-child-link">Section child</a>
        </clr-vertical-nav-group-children>
      </clr-vertical-nav-group>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
class OnPushNavSection {
  readonly icons = signal(false);
  readonly groups = signal(false);
  readonly groupExpanded = signal(false);
}

@Component({
  template: `
    <clr-vertical-nav [clrVerticalNavCollapsible]="true" [clrVerticalNavCollapsed]="collapsed()">
      <a clrVerticalNavLink href="#">Home</a>
      <onpush-nav-section></onpush-nav-section>
    </clr-vertical-nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
class OnPushNavSectionHost {
  readonly collapsed = signal(false);
  readonly section = viewChild.required(OnPushNavSection);
}

describe('ClrVerticalNav (groups and icons registered from a projected OnPush component)', () => {
  let fixture: ComponentFixture<OnPushNavSectionHost>;
  let section: OnPushNavSection;

  function nav(): HTMLElement {
    return fixture.nativeElement.querySelector('clr-vertical-nav');
  }

  function navClasses(): string[] {
    return ['is-collapsed', 'has-nav-groups', 'has-icons'].filter(name => nav().classList.contains(name));
  }

  function sectionGroupState(): string {
    const group = nav().querySelector('clr-vertical-nav-group')!;
    return (
      `${group.classList.contains('is-expanded')}/` +
      `${group.querySelector('.nav-group-trigger')!.getAttribute('aria-expanded')}/` +
      `${!!group.querySelector('clr-vertical-nav-group-children')}`
    );
  }

  async function create(configure?: (host: OnPushNavSectionHost) => void) {
    TestBed.configureTestingModule({
      imports: [ClrVerticalNavModule, ClrIcon],
      declarations: [OnPushNavSectionHost, OnPushNavSection],
    });
    fixture = TestBed.createComponent(OnPushNavSectionHost);
    configure?.(fixture.componentInstance);
    await fixture.whenStable();
    section = fixture.componentInstance.section();
  }

  afterEach(() => {
    fixture.destroy();
  });

  it('adds and removes the icon and group classes as the component adds and removes them', async () => {
    await create();
    expect(navClasses()).toEqual([]);

    section.icons.set(true);
    await fixture.whenStable();

    expect(navClasses()).toEqual(['has-icons']);
    expect(() => fixture.detectChanges()).not.toThrow();

    section.groups.set(true);
    await fixture.whenStable();

    expect(navClasses()).toEqual(['has-nav-groups', 'has-icons']);
    expect(() => fixture.detectChanges()).not.toThrow();

    section.icons.set(false);
    section.groups.set(false);
    await fixture.whenStable();

    expect(navClasses()).toEqual([]);
    expect(() => fixture.detectChanges()).not.toThrow();
  });

  it('expands the collapsed nav for a group the component opens', async () => {
    await create(host => host.collapsed.set(true));
    section.groups.set(true);
    await fixture.whenStable();

    expect(navClasses()).toEqual(['is-collapsed', 'has-nav-groups']);
    expect(sectionGroupState()).toEqual('false/false/false');

    section.groupExpanded.set(true);
    await fixture.whenStable();

    expect(navClasses()).toEqual(['has-nav-groups']);
    expect(sectionGroupState()).toEqual('true/true/true');
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});

/**
 * Eager host that registers its groups and icons from nested embedded views (an `@if` inside an `@for` inside an
 * `@if`). These views are created and refreshed before the nav's host bindings in the same refresh of this view, so the
 * spec covers the registration bookkeeping across nested views and the dev mode checkNoChanges pass of an Eager
 * consumer, not the registration signals: see `OnPushNavSection` for the case those are for.
 */
@Component({
  template: `
    <clr-vertical-nav>
      @if (outer()) {
        @for (item of items; track item) {
          @if (inner()) {
            <cds-icon shape="home" clrVerticalNavIcon></cds-icon>
            <clr-vertical-nav-group>
              Group {{ item }}
              <clr-vertical-nav-group-children *clrIfExpanded>
                <a clrVerticalNavLink href="#">Child {{ item }}</a>
              </clr-vertical-nav-group-children>
            </clr-vertical-nav-group>
          }
        }
      }
    </clr-vertical-nav>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class NestedEmbeddedViewHost {
  readonly outer = signal(false);
  readonly inner = signal(false);
  readonly items = [1, 2];
}

describe('ClrVerticalNav (groups and icons registered from nested embedded views)', () => {
  let fixture: ComponentFixture<NestedEmbeddedViewHost>;

  function navClasses(): string[] {
    const nav: HTMLElement = fixture.nativeElement.querySelector('clr-vertical-nav');
    return ['has-nav-groups', 'has-icons'].filter(name => nav.classList.contains(name));
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ClrVerticalNavModule, ClrIcon],
      declarations: [NestedEmbeddedViewHost],
    });
    fixture = TestBed.createComponent(NestedEmbeddedViewHost);
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('updates the host classes without ExpressionChangedAfterItHasBeenChecked as nested views come and go', async () => {
    expect(navClasses()).toEqual([]);

    fixture.componentInstance.outer.set(true);
    await fixture.whenStable();

    expect(navClasses()).toEqual([]);

    fixture.componentInstance.inner.set(true);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('clr-vertical-nav-group').length).toBe(2);
    expect(navClasses()).toEqual(['has-nav-groups', 'has-icons']);
    expect(() => fixture.detectChanges()).not.toThrow();

    fixture.componentInstance.inner.set(false);
    await fixture.whenStable();

    expect(navClasses()).toEqual([]);
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});

describe('ClrVerticalNav (zoneless, OnPush host)', () => {
  let fixture: ComponentFixture<unknown>;
  let host: OnPushVerticalNavHost;

  function nav(): HTMLElement {
    return fixture.nativeElement.querySelector('clr-vertical-nav');
  }

  function navClasses(): string[] {
    return ['is-collapsed', 'has-nav-groups', 'has-icons'].filter(name => nav().classList.contains(name));
  }

  function trigger(): HTMLButtonElement {
    return nav().querySelector('.nav-trigger')!;
  }

  function groups(): HTMLElement[] {
    return Array.from(nav().querySelectorAll('clr-vertical-nav-group'));
  }

  function groupStates(): string[] {
    return groups().map(
      group =>
        `${group.classList.contains('is-expanded')}/` +
        `${group.querySelector('.nav-group-trigger')!.getAttribute('aria-expanded')}/` +
        `${!!group.querySelector('clr-vertical-nav-group-children')}`
    );
  }

  function clickGroupTrigger(index: number) {
    groups()[index].querySelector<HTMLButtonElement>('.nav-group-trigger')!.click();
  }

  async function create() {
    TestBed.configureTestingModule({
      imports: [ClrVerticalNavModule, ClrIcon],
      declarations: [OnPushVerticalNavHost],
    });
    const hostFixture = TestBed.createComponent(OnPushVerticalNavHost);
    fixture = hostFixture;
    host = hostFixture.componentInstance;
    await fixture.whenStable();
  }

  afterEach(() => {
    fixture.destroy();
  });

  describe('collapse', () => {
    beforeEach(create);

    it('renders the expanded collapsible nav', () => {
      expect(navClasses()).toEqual([]);
      expect(trigger().getAttribute('aria-expanded')).toBe('true');
      expect(nav().querySelector('.nav-btn')).toBeNull();
    });

    it('collapses and expands through the toggle button, updating the host binding', async () => {
      trigger().click();
      await fixture.whenStable();

      expect(host.collapsed()).toBe(true);
      expect(navClasses()).toEqual(['is-collapsed']);
      expect(trigger().getAttribute('aria-expanded')).toBe('false');
      expect(trigger().classList).toContain('on-collapse');
      expect(nav().querySelector('.nav-btn')).not.toBeNull();

      nav().querySelector<HTMLButtonElement>('.nav-btn')!.click();
      await fixture.whenStable();

      expect(host.collapsed()).toBe(false);
      expect(navClasses()).toEqual([]);
      expect(trigger().getAttribute('aria-expanded')).toBe('true');
      expect(nav().querySelector('.nav-btn')).toBeNull();
    });

    it('follows the collapsed and collapsible inputs', async () => {
      host.collapsed.set(true);
      await fixture.whenStable();

      expect(navClasses()).toEqual(['is-collapsed']);
      expect(trigger().getAttribute('aria-expanded')).toBe('false');

      host.collapsible.set(false);
      await fixture.whenStable();

      expect(navClasses()).toEqual([]);
      expect(trigger()).toBeNull();
      expect(nav().querySelector('.nav-btn')).toBeNull();
    });

    it('follows the strings localized after the first render', async () => {
      const commonStrings = TestBed.inject(ClrCommonStringsService);
      host.collapsed.set(true);
      await fixture.whenStable();

      commonStrings.localize({ verticalNavToggle: 'Navigation umschalten' });
      await fixture.whenStable();

      expect(trigger().getAttribute('aria-label')).toBe('Navigation umschalten');
      expect(nav().querySelector('.nav-btn')!.getAttribute('aria-label')).toBe('Navigation umschalten');
      commonStrings.localize(commonStringsDefault);
    });

    it('keeps refreshing projected content', async () => {
      host.label.set('Dashboard');
      await fixture.whenStable();

      expect(nav().querySelector('.link-label')!.textContent).toBe('Dashboard');
    });
  });

  // Groups and icons declared in the host template register before the nav's host bindings of the same refresh; the
  // projected OnPush component specs above cover registrations from a view refreshed on its own.
  describe('late children', () => {
    beforeEach(create);

    it('adds and removes the icon and group classes as icons and groups come and go', async () => {
      host.icons.set(true);
      await fixture.whenStable();

      expect(navClasses()).toEqual(['has-icons']);

      host.groups.set(true);
      await fixture.whenStable();

      expect(navClasses()).toEqual(['has-nav-groups', 'has-icons']);
      expect(groupStates()).toEqual(['false/false/false', 'false/false/false']);

      host.icons.set(false);
      await fixture.whenStable();

      expect(navClasses()).toEqual(['has-nav-groups']);

      host.groups.set(false);
      await fixture.whenStable();

      expect(navClasses()).toEqual([]);
      expect(groups()).toEqual([]);
    });
  });

  describe('groups', () => {
    beforeEach(async () => {
      await create();
      host.groups.set(true);
      await fixture.whenStable();
    });

    it('expands and collapses a group through its trigger, updating the two-way binding', async () => {
      clickGroupTrigger(0);
      await fixture.whenStable();

      expect(groupStates()).toEqual(['true/true/true', 'false/false/false']);
      expect(host.groupExpanded()).toBe(true);
      expect(nav().querySelector('.child-link')!.textContent).toBe('Home child');

      host.label.set('Dashboard');
      await fixture.whenStable();

      expect(nav().querySelector('.child-link')!.textContent).toBe('Dashboard child');

      clickGroupTrigger(0);
      await fixture.whenStable();

      expect(groupStates()).toEqual(['false/false/false', 'false/false/false']);
      expect(host.groupExpanded()).toBe(false);
    });

    it('follows the expanded input', async () => {
      host.groupExpanded.set(true);
      await fixture.whenStable();

      expect(groupStates()).toEqual(['true/true/true', 'false/false/false']);

      host.groupExpanded.set(false);
      await fixture.whenStable();

      expect(groupStates()).toEqual(['false/false/false', 'false/false/false']);
    });

    it('expands a group when one of its links is clicked', async () => {
      nav().querySelector<HTMLElement>('.group-link')!.click();
      await fixture.whenStable();

      expect(groupStates()).toEqual(['true/true/true', 'false/false/false']);
      expect(host.groupExpanded()).toBe(true);
    });

    it('closes the open groups while collapsed and reopens them when the nav expands', async () => {
      clickGroupTrigger(0);
      await fixture.whenStable();

      trigger().click();
      await fixture.whenStable();

      expect(navClasses()).toEqual(['is-collapsed', 'has-nav-groups']);
      expect(groupStates()).toEqual(['false/false/false', 'false/false/false']);
      expect(host.groupExpanded()).toBe(false);

      trigger().click();
      await fixture.whenStable();

      expect(navClasses()).toEqual(['has-nav-groups']);
      expect(groupStates()).toEqual(['true/true/true', 'false/false/false']);
      expect(host.groupExpanded()).toBe(true);
    });

    it('expands the collapsed nav when a group is opened', async () => {
      host.collapsed.set(true);
      await fixture.whenStable();

      clickGroupTrigger(1);
      await fixture.whenStable();

      expect(navClasses()).toEqual(['has-nav-groups']);
      expect(host.collapsed()).toBe(false);
      expect(groupStates()).toEqual(['false/false/false', 'true/true/true']);
    });

    it('leaves the nav working once its groups are removed', async () => {
      clickGroupTrigger(0);
      await fixture.whenStable();
      host.groups.set(false);
      await fixture.whenStable();

      expect(navClasses()).toEqual([]);

      // The removed groups no longer follow the nav collapse.
      trigger().click();
      await fixture.whenStable();
      trigger().click();
      await fixture.whenStable();

      expect(navClasses()).toEqual([]);
      expect(groups()).toEqual([]);
      expect(host.groupExpanded()).toBe(true);
    });
  });

  describe('component API and inputs written from code, outside of any template event', () => {
    let api: OnPushVerticalNavApiHost;

    beforeEach(async () => {
      TestBed.configureTestingModule({
        imports: [ClrVerticalNavModule],
        declarations: [OnPushVerticalNavApiHost],
      });
      const apiFixture = TestBed.createComponent(OnPushVerticalNavApiHost);
      fixture = apiFixture;
      api = apiFixture.componentInstance;
      await fixture.whenStable();
    });

    // Writing the inputs from code is supported API: they are backed by signals, so the OnPush views render the writes.
    it('renders the collapsed and collapsible inputs written from code, and toggleByButton()', async () => {
      api.nav().collapsed = true;
      await fixture.whenStable();

      expect(navClasses()).toEqual(['is-collapsed', 'has-nav-groups']);
      expect(trigger().getAttribute('aria-expanded')).toBe('false');
      expect(nav().querySelector('.nav-btn')).not.toBeNull();

      api.nav().toggleByButton();
      await fixture.whenStable();

      expect(navClasses()).toEqual(['has-nav-groups']);
      expect(trigger().getAttribute('aria-expanded')).toBe('true');
      expect(nav().querySelector('.nav-btn')).toBeNull();

      api.nav().toggleByButton();
      await fixture.whenStable();

      expect(navClasses()).toEqual(['is-collapsed', 'has-nav-groups']);

      api.nav().collapsible = false;
      await fixture.whenStable();

      expect(navClasses()).toEqual(['has-nav-groups']);
      expect(trigger()).toBeNull();
      expect(nav().querySelector('.nav-btn')).toBeNull();
    });

    it('renders the toggle label input written from code', async () => {
      api.nav().collapsed = true;
      await fixture.whenStable();

      api.nav().toggleLabel = 'Toggle the menu';
      await fixture.whenStable();

      expect(trigger().getAttribute('aria-label')).toBe('Toggle the menu');
      expect(nav().querySelector('.nav-btn')!.getAttribute('aria-label')).toBe('Toggle the menu');

      api.nav().toggleLabel = undefined;
      await fixture.whenStable();

      expect(trigger().getAttribute('aria-label')).toBe(commonStringsDefault.verticalNavToggle);
    });

    it('renders the group expanded input written from code', async () => {
      api.navGroup().userExpandedInput = true;
      await fixture.whenStable();

      expect(groupStates()).toEqual(['true/true/true']);

      api.navGroup().userExpandedInput = false;
      await fixture.whenStable();

      expect(groupStates()).toEqual(['false/false/false']);
    });

    it('renders expandGroup(), toggleExpand() and collapseGroup(), and the nav collapse closing the group', async () => {
      const { nav: navComponent, navGroup } = api;
      navGroup().expandGroup();
      await fixture.whenStable();

      expect(groupStates()).toEqual(['true/true/true']);

      navComponent().collapsed = true;
      await fixture.whenStable();

      expect(navClasses()).toEqual(['is-collapsed', 'has-nav-groups']);
      expect(groupStates()).toEqual(['false/false/false']);

      navGroup().toggleExpand();
      await fixture.whenStable();

      // Opening a group expands the nav first.
      expect(navClasses()).toEqual(['has-nav-groups']);
      expect(groupStates()).toEqual(['true/true/true']);

      navGroup().collapseGroup();
      await fixture.whenStable();

      expect(groupStates()).toEqual(['false/false/false']);
    });
  });

  describe('with animations', () => {
    beforeEach(async () => {
      TestBed.configureTestingModule({
        imports: [ClrVerticalNavModule, ClrIcon],
        declarations: [OnPushVerticalNavHost],
        animationsEnabled: true,
      });
      const hostFixture = TestBed.createComponent(OnPushVerticalNavHost);
      fixture = hostFixture;
      host = hostFixture.componentInstance;
      host.groups.set(true);
      await fixture.whenStable();
    });

    function finishAnimations() {
      nav()
        .querySelectorAll('.nav-group-children')
        .forEach(children => children.getAnimations().forEach(animation => animation.finish()));
    }

    it('closes the group once its children have collapsed', async () => {
      clickGroupTrigger(0);
      await fixture.whenStable();
      finishAnimations();

      clickGroupTrigger(0);
      await fixture.whenStable();

      // Still open while the children collapse.
      expect(groupStates()).toEqual(['true/true/true', 'false/false/false']);

      finishAnimations();
      // The group closes when the animation's `finished` promise resolves, after the current task.
      await delay();
      await fixture.whenStable();

      expect(groupStates()).toEqual(['false/false/false', 'false/false/false']);
      expect(host.groupExpanded()).toBe(false);
    });
  });
});
