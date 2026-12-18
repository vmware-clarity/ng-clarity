---
title: Update v18 to v19
addLevel3HeadingsToToc: true
---

# Update v18 to v19

Clarity v19 upgrades its build toolchain to Angular 22 and TypeScript 6.

## Node.js requirements

Before updating to Clarity v19, use a Node.js version supported by Angular 22 (`^22.22.3 || ^24.15.0 || >=26.0.0`).
See the [Angular 22 Node.js requirements](https://angular.dev/reference/versions).

## Angular and package requirements

Clarity v19 requires Angular 22. Angular 21 applications must upgrade Angular before installing Clarity v19.
Angular framework and CDK peer dependencies are bounded to `^22.0.0`.

`@clr/angular` declares its Angular CDK, common, core, forms, platform-browser and router peers,
along with RxJS `^7.8.0`.

`@clr/ui`, `@clr/angular` and `@clr/addons` are released together with the same version number. Published releases
pin `@clr/angular`'s `@clr/ui` peer and `@clr/addons`' `@clr/angular` peer to that exact version, including
prereleases. Always update the three packages together to the same version; mixing versions fails peer dependency
resolution.

Both libraries declare `tslib` as a runtime dependency. `@clr/addons` also declares `reflect-metadata`, used by
its workflow input and output mappings. These runtime dependencies are installed with the packages.

The certificate viewer in `@clr/addons` needs `asn1js` `^3.0.6` and `pkijs` `^3.2.5`. They are optional peer
dependencies of `@clr/addons`, so install them only if your application uses the certificate viewer.

## Update steps

Update Angular to v22 first. Then update the Clarity packages in one command, because `ng update @clr/angular` does not
update `@clr/ui` and `@clr/addons` with it. Leave out `@clr/addons` if your application doesn't use it:

```bash
ng update @clr/ui@19 @clr/angular@19 @clr/addons@19
```

`ng update` runs the v19 migration of `@clr/angular`, described in the sections below. The other changes on this page
are manual.

## Angular 22 template changes

Two Angular 22 compiler defaults change how your own templates compile. See the
[Angular update guide](https://angular.dev/update-guide) for details.

- `strictTemplates` is on by default. `ng update @angular/core` adds `strictTemplates: false` to projects that did not
  set it. With it on, templates that compiled before can report type errors, for example a `string | null` value bound
  to an input typed `string`.
- `?.` in templates returns `undefined` instead of `null` when the value before it is `null` or `undefined`, as in
  TypeScript. `ng update @angular/core` wraps the expressions whose result depends on it in
  `$safeNavigationMigration(...)`, which keeps the old `null` result. Remove the wrapper once your code handles
  `undefined`.

## Change detection

Most Clarity components now use `ChangeDetectionStrategy.OnPush` and keep their state in signals. They work in
zoneless applications (`provideZonelessChangeDetection()`) as well as with Zone.js. A few components that render
objects your application changes in place keep eager change detection, for example the datagrid page size and the
`@clr/addons` wizard, stepper and tabs.

What this means for your code:

- Set inputs through template bindings or the component's public properties. Many public fields became accessors so
  that values written from code still update the view. This is source compatible, but a subclass that redeclares one
  of them as a field fails to compile (TS2610). The sections below list them per component.
- Where a section below says so, assign a new array or object instead of changing it in place.
- `ChangeDetectorRef` arguments and lifecycle methods that the components no longer need have been removed. Remove the
  matching `super(...)` arguments and `super.ngOnInit()`, `super.ngOnDestroy()` or similar calls from subclasses.

## CDK constructor changes

Clarity v19 uses CDK 22 constructor signatures. Since v18.4.0, the exported `CdkDragModule_CdkDrag`,
`CdkTrapFocusModule_CdkTrapFocus` and `ClrStandaloneCdkTrapFocus` wrappers have zero-argument constructors.
Their CDK base classes resolve dependencies through Angular injection. If you subclass these wrappers,
call `super()` without arguments and let Angular create the directive. Tests should create directives
through `TestBed` rather than manually passing dependencies to their constructors.

This is a public TypeScript API change for code that constructs or extends the wrappers. Applications
that use the directives through templates do not need to change those bindings.

Custom CDK focus-trap implementations also need to match CDK 22: `FocusTrap` takes an `Injector` as its
sixth constructor argument, after `deferAnchors`, and `ConfigurableFocusTrap` takes an `Injector` after
its configuration argument. `ConfigurableFocusTrapFactory` has a zero-argument constructor; obtain it
through Angular dependency injection and call `create(element, config)` instead of passing dependencies
to the factory constructor.

## Entry point imports

Importing from the `@clr/angular` root is deprecated. Import each symbol from its entry point instead, for example
`ClrDatagridModule` from `@clr/angular/data/datagrid` and `ClrModalModule` from `@clr/angular/modal`. Root imports
still work in v19.

`ClarityModule` is deprecated. Import the modules your application uses instead.

`ClarityModule` also registered the icons of every Clarity module. Each module still registers the icons its own
components use, but shapes you use directly in your templates (`<clr-icon shape="...">`) must be registered by your
application with `ClarityIcons.addIcons(...)` or a `load*IconSet()` function from `@clr/angular/icon`. A shape that is
not registered renders as the `unknown` icon.

`ClrPopoverModuleNext` in `@clr/angular/popover/common` is renamed to `ClrPopoverCommonModule`. The old name is
removed.

`ng update @clr/angular` runs a v19 migration. To run it again, use `ng generate @clr/angular:migrate-v19`. In your
TypeScript files, it:

- renames `ClrPopoverModuleNext` to `ClrPopoverCommonModule`,
- moves named imports and re-exports from the `@clr/angular` root to the entry points that own the symbols, for
  example `import { ClrModalModule } from '@clr/angular'` becomes
  `import { ClrModalModule } from '@clr/angular/modal'`. `ClarityModule` stays on the root,
- adds a TODO comment above `import * as ... from '@clr/angular'`, which it can't split,
- adds a TODO comment above the `@clr/angular` import in files that use `ClarityModule`,
- lists the files that still import from the root, for example through `export * from '@clr/angular'` or
  `import('@clr/angular')`, so that you can update them by hand.

It also updates some of the other `@clr/angular` changes listed on this page, and adds a `TODO(@clr/angular v19)`
comment where you need to make the change yourself. The other changes on this page, and all `@clr/addons` changes,
are manual:

- In subclasses and `new` expressions, it removes the constructor arguments that `ClrAlert`, `ClrDropdown`,
  `ClrVerticalNavLink`, `ClrRangeContainer`, `ClrExpandableAnimationDirective`, `ClrButtonGroup`, `ClrButton`,
  `ClrWizard`, `ClrRecursiveForOf`, `RecursiveTreeNodeModel`, `ClrDatagridRow`, `ClrDatagridColumnActions` and the CDK
  wrappers no longer take.
  It changes only calls that pass the v18.5 number of arguments.
- It removes `super.ngOnInit()`, `super.ngOnDestroy()` and the other `super` calls to lifecycle methods that the
  Clarity base class no longer has, and the `override` modifier of the method that made them.
- It removes the `*WillyWonka` and `*OompaLoompa` helpers from imports and arrays, and adds a TODO where they are
  used elsewhere.
- It adds a TODO above `ClrHeader.toggleNav()` calls, in TypeScript and on `clr-header` template references, and
  above imports of the removed animation helpers.
- It removes `clrFlash` and `clrFlashDanger` from `clr-progress-bar`, with a TODO.
- It renames the `sub-nav` class to `subnav`, the `settings` class inside a header to `header-actions`, and the
  `-click` interaction tokens and Sass variables to `-active`, which had the same values. It renames the classes in
  templates and in your styles.
- It adds a TODO for the legacy file input classes, the `flash` and `flash-danger` progress bar classes, the removed
  heading typography tokens, and the `.settings` selectors of stylesheets that style a header but that it could not
  rename.

TypeScript does not report root imports as deprecated. To find any that are left, add this rule to your ESLint
config:

```js
'no-restricted-imports': [
  'error',
  {
    paths: [
      {
        name: '@clr/angular',
        message: 'Import from the @clr/angular entry points, e.g. @clr/angular/data/datagrid.',
      },
    ],
  },
],
```

## Removed change detection helpers

The following public symbols have been removed: `WillyWonka`, `OompaLoompa`, `AccordionWillyWonka`,
`AccordionOompaLoompa`, `StepperWillyWonka`, `StepperOompaLoompa`, `TabsWillyWonka`, `ActiveOompaLoompa`,
`MainContainerWillyWonka`, `NavDetectionOompaLoompa`, `DatagridWillyWonka`, `ActionableOompaLoompa` and
`ExpandableOompaLoompa`. They were internal helpers that forced extra change detection cycles. Component
state now flows through signals, so no replacement is needed; remove any imports of these symbols.

`clr-header` can now be used outside `clr-main-container`.

Some fields became accessors: `IfExpandService.expandable`, `hasExpandTemplate`, and the protected `_expanded` and `_loading`,
`ResponsiveNavigationService.responsiveNavList`, and `ClrHeader.isNavLevel1OnPage` and
`isNavLevel2OnPage`. This is source compatible unless a subclass redeclares them as fields.

When upgrading through v18, remove any `*WillyWonka` / `*OompaLoompa` imports left by the v18 rename schematic.

## Icons

The icon registry no longer lives on the `window.CDS` global. It belongs to `ClarityIcons` in `@clr/angular/icon`, and
importing the icons no longer touches `window` or `document`, so they can be imported during server-side rendering.

This affects:

- **Apps that also load `@cds/core`.** In v18 both libraries shared `window.CDS`, so an icon registered with one also
  rendered in the other. Now each has its own registry. Register the shapes that Clarity Angular icons use with
  `ClarityIcons.addIcons(...)`, and the shapes that `@cds/core` components use with `@cds/core`.
- **Pages with more than one copy of `@clr/angular`**, such as Module Federation remotes that do not share it as a
  singleton, or Angular Elements widgets. Each copy now has its own registry, so icons registered by the shell show as
  `unknown` in another copy. Share `@clr/angular` as a singleton, or register the icons in each copy.
- **Code that used `window.CDS` directly**, such as reading `window.CDS._state.iconRegistry`, calling
  `window.CDS.getDetails()` or `window.CDS.logDetails()`, listening to the `CDS_STATE_UPDATE` event, or resetting
  `window.CDS` between tests. Use `ClarityIcons.registry` or `ClarityIcons.getIconShape(name)` to read shapes, and
  subscribe to `ClarityIcons.updates` instead of `CDS_STATE_UPDATE`. It emits, with no value, after icons or aliases
  are added. The registry cannot be reset. In tests, register the shapes a test needs instead of clearing the registry.

`ClrIcon` no longer implements `AfterViewInit`. Remove `super.ngAfterViewInit()` calls from subclasses.

## Removed component deprecations

- `ClrHeader.toggleNav(navLevel)` has been removed. Use `openNav(navLevel)` to open a navigation level,
  and `ResponsiveNavigationService` to close it (for example `closeAllNavs()`).
- `clr-combobox` no longer adds the `aria-required` class on its host. It had no styles.
- The `clrFlash` and `clrFlashDanger` inputs of `clr-progress-bar` have been removed. Show completion or failure with a
  text label or an alert next to the bar.
- `ClrRangeContainer` no longer takes the `renderer` and `idService` constructor parameters.
  Subclasses pass the first three parameters to `super()`.

## Removed styles and tokens

These deprecated styles and tokens have been removed from `@clr/ui`:

| Removed                                                                                     | Use instead                                      |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `--cds-alias-object-interaction-*-click` tokens and `$cds-alias-object-interaction-*-click` | The `-active` tokens, which have the same values |
| `--cds-alias-typography-heading-*` tokens and their Sass variables                          | The `headline` or `title` typography tokens      |
| `--clr-base-typography-font-size-heading` and `$clr-base-typography-font-size-heading`      | The `headline` or `title` typography tokens      |
| The `sub-nav` class                                                                         | `subnav`                                         |
| The `settings` class in `clr-header`                                                        | `header-actions`                                 |
| The `clr-icon` and `logo` classes in the responsive nav                                     | A `clr-icon` element, which has the same styles  |
| The `flash` and `flash-danger` progress bar classes                                         | A text label or an alert next to the bar         |
| The legacy file input classes `clr-file-wrapper` and `clr-file`                             | `clr-file-input-container`                       |

The `*-click` tokens existed for `info`, `success`, `warning`, `danger`, `neutral` and `inverse`.

Some leftover browser reset rules have been removed. If your application relied on them, add them to your own styles:

- `touch-action: manipulation` on `a`, `area`, `button`, `[role='button']`, `input`, `label`, `select`, `summary` and
  `textarea`
- `cursor: pointer` on `[role='button']`
- `appearance: auto` on date, time, `datetime-local` and month inputs

## OnPush header

`ClrHeader` no longer implements `OnDestroy`: it holds no subscription. Remove `super.ngOnDestroy()` calls from
subclasses. `ClrHeader.openNavLevel` is read-only. Use `openNav(navLevel)` or `closeOpenNav()` to open or close a nav level.
`ClrNavLevel.closeButtonAriaLabel` became an accessor, so a subclass can no longer redeclare it as a field. The
`ClrNavLevel` constructor takes a `ClrCommonStringsService` argument before the `ApplicationRef`; a subclass passes it
to `super()`.

## OnPush breadcrumbs, label and progress bar

`clr-breadcrumbs` no longer checks its `items` for changes made in place (`push`, `splice` or editing an item). Assign a
new array, through the binding or the component instance, so the view updates. The protected `ClrBreadcrumbs.limit`
field has been removed.

These fields became accessors. This is source compatible unless a subclass redeclares one of them as a field:

- `ClrBreadcrumbs`: `items` and `isExpanded`
- `ClrLabel`: `badgeText` and `textContent`
- `ClrProgressBar`: `max`, `displayval` and `value`

## OnPush button group and loading button

The button group arranges its buttons from their `clrInMenu` input, so the following members have been removed:

- `ClrButtonGroup.rearrangeButton()` and the `buttonGroupNewService` constructor argument and property
- The `buttonInGroupService` constructor argument and property of `ClrButton`, and `ClrButton.ngAfterViewInit()`

`ClrButtonGroup.inlineButtons` and `menuButtons` are read-only: they follow the projected buttons. These fields became
accessors, which is source compatible unless a subclass redeclares one of them as a field:

- `ClrButton`: `loading` and `routerLinkActiveClasses`
- `ClrButtonGroup.clrToggleButtonAriaLabel`
- `ClrLoadingButton`: `disabled` and `state`

## OnPush vertical nav

The `ClrVerticalNavLink` constructor no longer takes the unused `ChangeDetectorRef` argument. A subclass passes only the
host `ElementRef` and the `VerticalNavGroupService` to `super()`. `ClrVerticalNav.toggleLabel` became an accessor. This
is source compatible unless a subclass redeclares it as a field.

## OnPush alert

The `ClrAlert` constructor no longer takes the unused `ChangeDetectorRef`, `Renderer2` and `ElementRef` arguments, and
`ClrAlert` no longer implements `OnInit` and `OnDestroy`. A subclass passes only `AlertIconAndTypesService`,
`MultiAlertService` and `ClrCommonStringsService` to `super()`, and drops `super.ngOnInit()` and `super.ngOnDestroy()`
calls. `closable`, `_closed`, `clrCloseButtonAriaLabel`, `isAppLevel` and `isSmall` became accessors. This is source
compatible unless a subclass redeclares one of them as a field.

`ClrAlert.configAlertType()` has been removed. Set `alertType` instead.

`ClrAlerts` no longer implements `AfterContentInit`, and `ClrAlertsPager` no longer implements `OnInit` and
`OnDestroy`; a subclass drops the matching `super` calls. Their `clrCurrentAlertChange` and `clrCurrentAlertIndexChange`
outputs now emit after change detection instead of synchronously.

## OnPush tree view

The `ClrRecursiveForOf` constructor no longer takes the unused `ChangeDetectorRef` argument, and `ClrRecursiveForOf` no
longer implements `OnDestroy`. The `RecursiveTreeNodeModel` constructor no longer takes the unused `TreeFeaturesService`
argument. `ClrTreeNode.isModelLoading` and `DeclarativeTreeNodeModel.children` became accessors. This is source
compatible unless a subclass redeclares one of them as a field.

`TreeNodeModel.selected` is a signal instead of a `BehaviorSubject`: read it with `selected()` instead of
`selected.value`, and listen to `(clrSelectedChange)` on `clr-tree-node` instead of subscribing to it.
`TreeNodeModel.loading$` is removed, use `loading`. `clrSelectedChange` no longer emits the current state when a node
is created.

## OnPush dropdown, signpost and tooltip

The `ClrDropdown` constructor no longer takes the unused `ChangeDetectorRef` argument: a subclass passes `parent`,
`popoverService`, `focusHandler` and `dropdownService` to `super()`. `ClrTooltipTrigger` no longer implements
`OnDestroy`: remove `super.ngOnDestroy()` calls from subclasses.

`ClrSignpostTrigger` no longer has `ariaControl`, `ariaExpanded` and `isOpen`, and `ClrTooltipTrigger` no longer has
`ariaDescribedBy`. They only copied the open state and the content id for the host bindings, which now read them
directly. Read the trigger's `aria-expanded`, `aria-controls` or `aria-describedby` attribute instead.

These fields became accessors. This is source compatible unless a subclass redeclares one of them as a field:

- `ClrSignpost`: `hideTrigger`, `signpostTriggerAriaLabel` and `useCustomTrigger`
- `ClrSignpostContent.signpostCloseAriaLabel`

## OnPush wizard

The wizard components (`clr-wizard`, `clr-wizard-page`, `clr-wizard-stepnav`, `clr-wizard-button` and
`clr-wizard-header-action`) use `ChangeDetectionStrategy.OnPush`. Their state is held in signals, so the view stays up
to date in Zone.js and zoneless applications when you call the wizard methods (`open()`, `next()`, `previous()`,
`goTo()`, `reset()`), set `wizard.navService.currentPage = page`, change page state such as `ClrWizardPage.completed`,
or write an input directly on a component instance, for example `wizardButton.disabled = true` through a `@ViewChild`.

These fields became accessors. This is source compatible unless a subclass redeclares one of them as a field:

- `ClrWizard`: `stepnavAriaLabel`, `stepnavLayout`, `size`, `inPage`, `inPageFillContentArea`, `hideFooter`,
  `_footerAlign`, `closable`, `_stopModalAnimations` and `_open`
- `ClrWizardPage._id`, `ClrWizardTitle.headingLevel` and `ClrWizardPageTitle.headingLevel`
- `ClrWizardButton`: `type`, `disabled` and `hidden`
- `ClrWizardHeaderAction`: `title`, `_id` and `disabled`
- `ClrWizardStepnav.label`

`ClrWizard` no longer implements `DoCheck` and its constructor no longer takes `IterableDiffers`: it updates the
navigation when its pages change. `ClrWizardStepnav` no longer implements `AfterViewInit`. A subclass that calls
`super.ngDoCheck()`, `super.ngAfterViewInit()` or passes `IterableDiffers` to `super()` needs to drop it.

The default `clrWizardStepnavAriaLabel` now follows `ClrCommonStringsService.localize()`, and a runtime change of
`[clrWizardStepnavLayout]` now also updates the steps.

## OnPush stack view, tabs, datepicker and forms

- `ClrStackBlock` and `ClrStackViewLabel` no longer implement `OnInit`. Remove `super.ngOnInit()` calls from subclasses.
- `DayViewModel.isSelected` and `CalendarViewModel.updateSelectedDay()` and `updateSelectedEndDay()` have been removed,
  and `CalendarViewModel.selectedDay` and `selectedEndDay` are private.
- `ClrYearpicker.yearRangeModel` is a signal: read it with `yearRangeModel()`.
- `ClrAbstractContainer.controls`, `label`, `controlSuccessComponent`, `controlErrorComponent` and
  `controlHelperComponent` are read-only.

These fields became accessors. This is source compatible unless a subclass redeclares one of them as a field:

- `ClrStackBlock`: `expanded`, `expandable` and `stackBlockTitle`
- `ClrTabLink.tabLinkId`, `ClrTabContent.tabContentId`, `ClrTabsActions.position` and `ClrTabs.tabLinkElements`
- `ClrCalendar.calendarViewModel` and `ClrDateContainer.focus`
- `focus` of `ClrPasswordContainer`, `ClrNumberInputContainer` and `ClrDatalistContainer`
- `ClrControlLabel`: `idAttr` and `forAttr`; `LayoutService.layout`
- `ClrCombobox`: `placeholder` and `optionSelected`; `ClrOptions.optionsId`; `ClrOptionGroup.label`
- `ClrFileInput.selection`

## Scroll lock

`ScrollingService.resumeScrolling()` from `@clr/angular/utils` now releases only the lock that the same service
instance took with `stopScrolling()`, and the page scrolls again once no instance holds a lock. Code that called
`resumeScrolling()` on its own instance to unlock the page under an open modal or side panel no longer does that.

## OnPush datagrid

The following members have been removed:

- The unused `Renderer2` argument of the `ClrDatagridRow` constructor, and `ClrDatagridRow.ngDoCheck()`. Remove
  `super.ngDoCheck()` calls from subclasses.
- The `FiltersProvider` argument of the `ClrDatagridColumnActions` constructor.
- `ClrDatagridColumnToggle.ngOnDestroy()`. Remove `super.ngOnDestroy()` calls from subclasses.
- `ClrDatagridPagination._pageSizeComponent`. Read the `pageSizeComponent` signal instead.
- `DatagridFilterComponent.ngAfterViewInit()` from `@clr/addons/datagrid`. Remove `super.ngAfterViewInit()` calls from
  subclasses.

`ClrDatagrid.placeholder`, `ClrDatagrid._virtualScroll`, `ClrDatagridDetail.header` and `ClrDatagridRowDetail.cells`
are now content query signals (`contentChild()`, `contentChildren()`): call them to read the projected content.
`ClrDatagrid.virtualScroll` still returns the virtual scroll directive.

These fields became accessors, so values written from code render under OnPush. This is source compatible unless a
subclass redeclares one of them as a field:

- `ClrDatagrid`: `clrDetailExpandableAriaLabel`, `clrDgSingleActionableAriaLabel`, `clrDgSingleSelectionAriaLabel`,
  `customSelectAllEnabled`, `loadingMoreItems` and `selectAllDisabled`
- `ClrDatagridActionOverflow.buttonLabel`
- `ClrDatagridColumn`: `filterNumberMaxPlaceholder`, `filterNumberMinPlaceholder`, `filterStringPlaceholder` and
  `pinnable`
- `ClrDatagridColumnToggle.openState`
- `ClrDatagridDetail`: `ariaLabel` and `ariaLabelledBy`
- `ClrDatagridFilter.ariaExpanded`
- `ClrDatagridPageSize`: `pageSizeOptions` and `pageSizeOptionsId`
- `ClrDatagridPagination.disableCurrentPageInput`
- `ClrDatagridRow`: `detailDisabled`, `detailHidden`, `expandAnimationTrigger`, `replaced` and `skeletonLoading`
- `ClrDatagridRowDetail`: `_beginningOfExpandableContentAriaText` and `_endOfExpandableContentAriaText`
- `DatagridNumericFilter`: `fromLabel`, `maxPlaceholder`, `minPlaceholder` and `toLabel`
- `DatagridStringFilter`: `label` and `placeholder`
- `rowSelectionMode` of the datagrid's `selection`
- `DatagridFilterComponent.value` from `@clr/addons/datagrid`

A custom filter (`ClrDatagridFilterInterface`) must emit `changes` whenever the result of `isActive()` or `accepts()`
changes. The datagrid reads them again only then, so without it the rows and the column's filter icon stay stale.

`DatagridFilterComponent.value` from `@clr/addons/datagrid` now starts as `''` instead of `undefined`.

## Datagrid filters (Addons)

Three `DatagridFiltersStrings` keys from `@clr/addons/datagrid-filters` have been removed, because the filter bar no
longer uses them:

- `clearAllButtonLabel` ("Clear all"): Clear all is now an icon button. Its accessible name and tooltip use
  `clearAllButtonAriaLabel`.
- `appliedText` ("applied"): a pill with several conditions now shows the first condition and a `+N` badge instead of
  "N applied".
- `dateFormat` ("YYYY-MM-DD"): the date input's screen reader label is now `dateLabel`, and its placeholder comes from
  the date picker, in the locale's format.

Remove any overrides or translations of these keys.

New keys name the date and time inputs for screen readers: `dateLabel` ("Date"), `timeLabel` ("Time"), `fromTimeLabel`
("From time") and `toTimeLabel` ("To time"). Custom range adds `dateRangeLabel` ("Date range") for the date range
picker, `dateRangeOptionsLabel` ("Preset ranges") for the preset buttons, and `dateRangeValidatorMessage` ("End date
must not be before start date"). `clearFilter` ("Clear filter") clears a predefined pill's values. Apps that translate
the strings show English for them until they are added.

The defaults of three keys have changed. Apps that provide their own `DatagridFiltersStrings` are not affected, but
tests that look for the old text are:

- `addNew`: "Add new" is now "Add filter".
- `addNewAriaLabel`: "Add new filter" is now "Add filter".
- `removeConditionAriaLabel`: "Remove second condition" is now "Remove condition". The condition number is now added
  after it ("Remove condition 2"), so remove any ordinal from translations.

`appfx-datagrid-filters` and `appfx-datagrid` now accept `[(searchTerm)]` and `[(propertyFilters)]`, e.g. to restore a
saved view. Setting them does not emit `searchTermChange` or `propertyFiltersChange`. Filters restored from JSON are
matched to the filter bar's field definitions by their `property` key.

`CompositeFiltersComponent` no longer has the members it used to pick the editor: `propertyType`, `stringPropertyType`,
`enumPropertyType`, `numericPropertyType`, `dateTimePropertyType`, `userPropertyType`, `stringProperty`,
`enumProperty`, `numericProperty`, `dateTimeProperty` and `userProperty`. The editor for the selected field is now
chosen internally. Remove any code that reads them.

`presetFilters` can now emit at start-up. If the start-up filters differ from what `propertyFilters` passed in, for
example presets without a `propertyFilters` binding, `propertyFiltersChange` emits them once, after the first change
detection. Hosts that load data on every `propertyFiltersChange` load once more at start-up. To keep one load, schedule
the first load in the host's `ngAfterViewInit` instead of `ngOnInit`, and coalesce loads in a microtask
(`queueMicrotask`): the start-up emit and the host's own first load then become one load. The "Combined mode: one load
per change" example on the Filters page shows this.

The filter pills have new markup. CSS overrides and e2e selectors that target the old elements need updating:

- A pill is a `button.filter-pill` inside a `clr-label`, instead of a `.label.label-blue` with a `.badge` and an
  `.edit-filter` element.
- A pill's editor opens in a popover (`.filter-popover`) instead of a `clr-signpost`.
- Pills are capped at 280px. Longer text is truncated, and the full filter is shown in a tooltip.
- **Add filter** and **Clear all** are now inside `.manage-filter-container`, after the pills, instead of direct
  children of `.composite-filter-container`. They wrap with the pills on narrow screens.

In the editors, **Cancel** now comes before **Apply** in the DOM and in keyboard order. The buttons no longer use
`btn-right`.

String and numeric filters now accept more than two conditions. The AND/OR choice moved from the radio buttons between
the two conditions to **And** / **Or** buttons next to the field, and applies to all conditions. Between conditions,
`[data-test-id="logical-operator"]` is now a `div` with the operator in uppercase text followed by a line, instead of
the radio buttons (or, when the field fixes the operator, a `span`).

`AppfxDatagridFiltersModule` no longer registers the `filter-grid` icon (`filterGridIcon`), because the filter bar no
longer uses it. Apps that show it with `<clr-icon shape="filter-grid">` need to register it themselves, unless they also
import `ClrDatagridModule`, which registers it.

## Optional inputs accept `null`

Optional inputs of `@clr/angular` components now accept `null` (and `undefined`), so applications using
`strictTemplates` can bind optional values without `$any(...)`. Inputs that have a default value stay strictly
typed; to use the default, leave the binding out.

`ClrIcon` accepts any string for `direction`, `flip` and `status`, but only keeps the values of `Directions`,
`Orientations` and `StatusTypes`. Other values, `null` and `undefined` remove the attribute. The `direction` and
`status` getters now return `Directions | undefined` and `StatusTypes | undefined`.

The new `AlertType` union lists the alert types. `clrAlertType` still accepts any string and ignores values
outside `AlertType`: the alert keeps its current type, which is `info` until a valid type is set.
`ClrAlert.alertType` and `ALERT_TYPES` are now typed with `AlertType`, and `ClrAlerts.currentAlertType` with
`AlertType | ''`. Values such as `'alert-danger'` were never valid; use `'danger'`.

`clrState` of `ClrTimelineStep` and `clrLayout` of `ClrTimeline` also accept plain strings, so binding them no
longer needs the `ClrTimelineStepState` and `ClrTimelineLayout` enums.

The static `ngAcceptInputType_*` fields have been removed; the inputs now use the types of their setters:

- `clrDate`, `clrStartDate` and `clrEndDate` accept `undefined`.
- `clrLoading` still accepts `null`. `ClrLoading.loadingState` now returns `ClrLoadingState | string` instead of
  also listing `boolean`, which it never returned.
- `*clrIfOpen` accepts any string. A non-empty string, including `'false'`, opens the popover; bind a boolean
  instead.

These types used by inputs are now exported:

- `TabsLayout` from `@clr/angular/layout/tabs`
- `ClrFocusDirection` from `@clr/angular/utils`
- `RegisteredFilter` from `@clr/angular/data/datagrid`
- `AsyncArray` from `@clr/angular/data/tree-view`

Smaller behaviour changes:

- `ClrButton` `name` and `type`: `null` and `undefined` remove the attribute instead of keeping the previous value.
- `DatagridStringFilter` `clrFilterValue`: `null` clears the filter. The `value` getter now returns `string`.
- `clrMenuPosition` of button groups, `clrPosition` of dropdown menus and date pickers, and string values of
  `clrPopoverContentAt`: an empty or invalid value sets the default position instead of keeping the previous
  one. A string `clrPopoverContentAt` set after a `ConnectedPosition` now replaces it.

## Removed deprecated APIs (Addons)

These deprecated `@clr/addons` aliases have been removed. Use the new names, which are exported from the same entry
points:

| Entry point          | Removed                                                         | Use instead                                                                         |
| -------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `a11y`               | `A11yModule`                                                    | `AppfxA11yModule`                                                                   |
| `certificate-viewer` | `CertificateViewerModule`                                       | `AppfxCertificateViewerModule`                                                      |
| `datagrid-filters`   | `DatagridFiltersModule`                                         | `AppfxDatagridFiltersModule`                                                        |
| `dialog`             | `Dialog`, `DialogHeader`, `Toggle`                              | `DialogComponent`, `DialogHeaderComponent`, `ToggleComponent`                       |
| `tabs`               | `IfTabActive`, `TabLinks`, `Tabs`                               | `IfTabActiveDirective`, `TabLinksComponent`, `TabsComponent`                        |
| `translate`          | `TranslateModule`, `TranslateService`, `Translations`, `Locale` | `AppfxTranslateModule`, `AppfxTranslateService`, `AppfxTranslations`, `AppfxLocale` |
| `wizard`             | `Wizard`                                                        | `WizardComponent`                                                                   |

In `@clr/addons/var`, `StepComponent` has been removed: implement `StepModelHolder`, `OnStepActivate` and
`OnStepValidate` instead. Step models whose `@Out()` property is an `Observable` now throw an error when the step loads,
where v18 still used them and logged a deprecation warning. Use `Var.from()` instead. This compiles, so check your step
models before you release.

The `listItemsCount` input of `appfx-datagrid` has been removed. The export count comes from
`footerModel.clientSideExportConfig.allItemsCount`, or from `gridItems.length` when that is not set.

## Datagrid set-up (Addons)

`AppfxDatagridModule.forRoot()` has been removed. Set up `appfx-datagrid` with `provideAppfxDatagrid()` from
`@clr/addons/datagrid` in the application providers instead, and keep importing `AppfxDatagridModule` where the
datagrid is used:

```ts
// Before
imports: [AppfxDatagridModule.forRoot(MyErrorNotifier)];

// After
providers: [provideAppfxDatagrid({ errorNotifiable: MyErrorNotifier })];
```

`provideAppfxDatagrid()` also takes `strings`, a subclass of `DatagridStrings` that replaces the default strings.
Providing `DatagridStrings` yourself still works.

## Zoom level and OnPush (Addons)

`ZoomLevelService` from `@clr/addons/a11y` has a new `level` signal. Components that render the zoom level read it,
and fall back to `onChange` for a test double that has no `level`. `ZoomLevelServiceMock` from `@clr/addons/testing`
provides both.

The following members have been removed:

- The `ZoomLevelService.onChange` setter. To fake zoom levels in tests, use `ZoomLevelServiceMock`.
- The setters of `ZoomLevelIndicatorDirective.zoomLevel`, `DialogComponent.currentZoomLevel`,
  `MenuComponent.currentZoomLevel` and `PropertyViewPropertyComponent.is4xZoomed`. The values follow `ZoomLevelService`.
- The empty `ngOnInit` and `ngOnDestroy` of `ZoomLevelIndicatorDirective`, `DialogComponent` and
  `PropertyViewPropertyComponent`. Remove `super.ngOnInit()` and `super.ngOnDestroy()` calls to them.
- The unused first `ChangeDetectorRef` argument of the `DialogComponent` constructor.

Inputs of the menu, spinner, toggle, error, certificate viewer and card container settings, and `MenuItem.hidden`, are
now accessors, so values written from code render under OnPush. This is source compatible unless a subclass redeclares
them as fields.

## Removed animation helpers

Clarity animates with CSS and the Web Animations API and does not use `@angular/animations`. The
animation helpers it kept for compatibility, deprecated in v18.5.0, have been removed:

- From `@clr/angular/utils`: `fade`, `fadeSlide`, `slide`, `collapse`, `defaultAnimationTiming`,
  `defaultExpandAnimation` and the `ClrAnimation*` metadata types (`ClrAnimationMetadata`,
  `ClrAnimationTriggerMetadata`, `ClrAnimationStyles`, ...).
- From `@clr/angular/collapsible-panel`: `collapsiblePanelAnimation`, `collapsiblePanelExpandAnimation`,
  `skipInitialRenderTrigger`, `panelExpandTransition` and `panelCollapseTransition`.
- From `CollapsiblePanel`: the `collapsePanelOnAnimationDone` method, which was called on `@toggle.done`. The panel
  now removes its content when it closes, so remove the call.
- From `ClrExpandableAnimation`: the `expandAnimation` getter and the `animationStart` and `animationDone` methods.
- From `ClrExpandableAnimationDirective`: the fourth, ignored constructor parameter and the empty `ngOnDestroy`.
  Subclasses pass the first three parameters to `super()` and no longer call `super.ngOnDestroy()`.

Use the CSS replacements instead:

| Removed                                | Replacement                                                                               |
| -------------------------------------- | ----------------------------------------------------------------------------------------- |
| `fade()`                               | The `clr-fade-enter` and `clr-fade-leave` classes, with `animate.enter` / `animate.leave` |
| `slide(direction)`                     | The `clr-slide-<direction>-enter` and `-leave` classes                                    |
| `fadeSlide(direction)`                 | The `clr-fade-slide-<direction>-enter` and `-leave` classes                               |
| `collapse()`, `defaultExpandAnimation` | `animateHeight()` or `ClrExpandableAnimation` from `@clr/angular/utils`                   |
| `defaultAnimationTiming`               | The `--cds-global-animation-*` tokens                                                     |
| Collapsible panel animations           | `(animate.enter)="expandContent($event)"` on the panel content                            |

The collapsible panel replacement animates the expand only. Panels that used `collapsiblePanelAnimation`, which
also animated the collapse, set `protected override animatesCollapse = true` and keep the content while it
collapses: `@if (panel.open || contentCollapsing)`, with the content shown
(`[style.display]="contentCollapsing ? 'block' : null"`) and `inert` during the collapse, as `ClrStepperPanel` does.

`provideNoopAnimations()` and `NoopAnimationsModule` still turn Clarity's animations off. Applications that
use `@angular/animations` themselves keep it as their own dependency.

`@clr/addons` no longer declares `@angular/animations` as a peer dependency. `MockWorkflowTestModule` in
`@clr/addons/testing` no longer imports `NoopAnimationsModule`; it turns Clarity's animations off through the
`ANIMATION_MODULE_TYPE` token instead. Tests that relied on it to import `NoopAnimationsModule` for their own
`@angular/animations` animations must import it themselves.

## Workflow loading state (Addons)

The `loading` input of `appfx-wizard`, `appfx-stepper` and `appfx-tabs` now only shows your own loading state. The
components no longer set it while they load the workflow model, commit or validate a step, or close the wizard. Code
that read `loading` (for example through `@ViewChild`) to wait for that work reads `isLoading` instead, which covers
both.

## Workflow component members (Addons)

- `currentZoomLevel` of `WizardComponent` and `TabsComponent` is now read-only. It always follows `ZoomLevelService`.
- `TabsComponent.ngOnInit` has been removed. Remove `super.ngOnInit()` calls from subclasses.
- The `TabLinksComponent` constructor no longer takes a `ChangeDetectorRef`. Subclasses call `super(workflowStrings)`.
- Some fields became accessors: `loading`, `activeStepIndex` and `footerComponentInputs` of `WizardComponent`,
  `loading`, `activeTabStep` and `errorIconVisibleList` of `TabsComponent`, `loading` of `StepperComponent`,
  `opened` and `title` of `TabLinksComponent`, and `RelevanceService.loading`. This is source compatible unless a
  subclass redeclares them as fields.

## Removed `cds-icon` selector and `ClrIconModule`

The `ClrIcon` component no longer matches the `cds-icon` selector, and `@clr/ui` no longer styles `cds-icon`
elements. Replace every `<cds-icon>` tag with `<clr-icon>`, and update CSS selectors and queries (for example
`querySelector('cds-icon')`) that target the old tag. The inputs are the same.

`ng update @clr/angular` makes these changes for you. It renames `<cds-icon>` tags in templates and inline templates,
`cds-icon` element selectors in style files and in TypeScript strings such as DOM queries, and replaces the removed
symbols below with `ClrIcon`. To run it again later, use `ng generate @clr/angular:migrate-v19`.

The migration renames every `cds-icon` tag and selector, including those of `@cds/core` icons in applications that also
load `@cds/core`. Review the changes in such applications and restore the `cds-icon` tags that are `@cds/core` icons.

```html
<!-- Before -->
<cds-icon shape="user" size="24"></cds-icon>

<!-- After -->
<clr-icon shape="user" size="24"></clr-icon>
```

The deprecated `ClrIconModule`, `ClrIconCustomTag`, `CdsIconCustomTag` and `CLR_ICON_DIRECTIVES` have been removed.
Import the standalone `ClrIcon` component instead. `ClarityModule` still exports `ClrIcon`.

## Removed datagrid column toggle property

`ClrDatagridColumnToggle.allColumnsVisible` has been removed. Clarity never read or set it, so it was always
`undefined` unless application code assigned it. To know whether every hideable column is shown, track each column's
`hidden` state with the `clrDgHidden` input and `clrDgHiddenChange` output of `clrDgHideableColumn`.
