---
name: clr-navigation
description: Make Clarity navigation responsive with `[clr-nav-level]` (levels 1 and 2; hamburger and overflow triggers rendered by `clr-header` inside `clr-main-container`) and choose the navigation pattern (header nav, subnav, vertical nav as primary or secondary) from `@clr/angular`. Use when navigation must collapse on small screens, when the hamburger or overflow toggle does not appear, or when deciding which navigation levels an app uses. For the header markup use `clr-header`, for side navigation `clr-vertical-nav`, for the shell `clr-app-layout`.
metadata:
  docs: /documentation/navigation
  guidance-105: '2024-12-03'
  guidance-1038: '2024-10-30'
---

# Clarity responsive navigation

## When to use

- Any app whose navigation must stay usable on small screens: mark each navigation element with `[clr-nav-level]` and Clarity renders the triggers.
- Pick one secondary navigation: a subnav **or** a vertical nav below the header, not both ([vertical nav guidance](https://guidance.clarity.design/1038)).
- See the [navigation guidance](https://guidance.clarity.design/105) for choosing between the patterns.

## Setup

```ts
import { ClrMainContainerModule } from '@clr/angular/layout/main-container';
import { ClrNavigationModule } from '@clr/angular/layout/nav';
import { ClrVerticalNavModule } from '@clr/angular/layout/vertical-nav';

@Component({ imports: [ClrMainContainerModule, ClrNavigationModule, ClrVerticalNavModule] /* ... */ })
```

- `ClrMainContainerModule` is required: with `ClrNavigationModule` alone, `clr-main-container` still compiles but never gets the hamburger and overflow classes, so the toggles do nothing. `ClrVerticalNavModule` is only needed for a `clr-vertical-nav` level.

`[clr-nav-level]` only works inside `clr-main-container` with `clr-header` (not a plain `header.header`). The shell is the `clr-app-layout` guide; the header markup is the `clr-header` guide.

## Usage

Levels: `1` is the primary navigation, `2` the secondary. Level 1 collapses into the hamburger on the left, level 2 into the overflow menu at the right of the header. `clr-header` renders both toggle buttons automatically.

```html
<clr-main-container>
  <clr-header>
    <div class="branding">...</div>
    <div class="header-nav" [clr-nav-level]="1">...</div>
  </clr-header>

  <nav class="subnav" [clr-nav-level]="2">...</nav>

  <div class="content-container">
    <main class="content-area">...</main>
  </div>
</clr-main-container>
```

The three combinations the documentation shows:

| Pattern                                | Level 1      | Level 2            |
| -------------------------------------- | ------------ | ------------------ |
| Header navigation plus subnav          | `header-nav` | `nav.subnav`       |
| Header navigation plus vertical nav    | `header-nav` | `clr-vertical-nav` |
| Subnav primary, vertical nav secondary | `nav.subnav` | `clr-vertical-nav` |

```html
<clr-vertical-nav [clr-nav-level]="2" closeAriaLabel="Close navigation">...</clr-vertical-nav>
```

## Rules

- `[clr-nav-level]` accepts only the numbers `1` and `2`; use the binding `[clr-nav-level]="1"`, not the attribute `clr-nav-level="1"`. Any other value logs an error and gets no toggle, but the element is still hidden below the large breakpoint, so users can't reach it on small screens.
- Do not hand-build hamburger or overflow toggles; let `clr-header` + `[clr-nav-level]` create them.
- The close button of a `[clr-nav-level]` element reads the `responsiveNavToggleClose` (level 1) or `responsiveNavOverflowClose` (level 2) common string and follows `ClrCommonStringsService.localize()`. Set `closeAriaLabel` only to override it.
- Read which level is open from `ResponsiveNavigationService.openNavLevel()`, a read-only signal (`null` when none is). Open and close navs with `clr-header`'s `openNav(level)` and `closeOpenNav()`, or with `ResponsiveNavigationService.closeAllNavs()`, so the header triggers, the nav levels and `clr-main-container` stay in sync. A nav level that is destroyed while open closes itself.
- Use the same level on only one element per level; two elements claiming level 1 is not a supported layout.
- A vertical nav goes inside `div.content-container`, next to `content-area` — guide `clr-vertical-nav`.

## References

- Design guidance: https://guidance.clarity.design/105, https://guidance.clarity.design/1038
- Public API: `@clr/angular/types/clr-angular-layout-nav.d.ts` (`ClrNavLevel`)
- Styles: `@clr/ui/layout/nav/_responsive-nav.clarity.scss`
