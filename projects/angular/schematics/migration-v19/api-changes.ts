/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

/** The TypeScript API changes from @clr/angular v18 to v19 that the migration updates. */

export interface ConstructorChange {
  /** The number of constructor parameters in v18.5. Calls with another number of arguments are left alone. */
  readonly oldParameterCount: number;
  /** The positions of the v18.5 parameters that v19 no longer takes. */
  readonly removedIndexes: readonly number[];
}

/** Constructor parameters removed in v19, applied to `super(...)` in direct subclasses and to `new X(...)`. */
export const CONSTRUCTOR_CHANGES: Readonly<Record<string, ConstructorChange>> = {
  // ChangeDetectorRef, Renderer2 and ElementRef
  ClrAlert: { oldParameterCount: 6, removedIndexes: [1, 4, 5] },
  // ChangeDetectorRef
  ClrDropdown: { oldParameterCount: 5, removedIndexes: [3] },
  // ChangeDetectorRef
  ClrVerticalNavLink: { oldParameterCount: 3, removedIndexes: [1] },
  // Renderer2 and ControlIdService
  ClrRangeContainer: { oldParameterCount: 5, removedIndexes: [3, 4] },
  // The ignored fourth parameter
  ClrExpandableAnimationDirective: { oldParameterCount: 4, removedIndexes: [3] },
  // ButtonInGroupService
  ClrButtonGroup: { oldParameterCount: 5, removedIndexes: [0] },
  // ButtonInGroupService
  ClrButton: { oldParameterCount: 2, removedIndexes: [1] },
  // IterableDiffers
  ClrWizard: { oldParameterCount: 8, removedIndexes: [7] },
  // ChangeDetectorRef
  ClrRecursiveForOf: { oldParameterCount: 3, removedIndexes: [2] },
  // TreeFeaturesService
  RecursiveTreeNodeModel: { oldParameterCount: 4, removedIndexes: [3] },
  // Renderer2
  ClrDatagridRow: { oldParameterCount: 13, removedIndexes: [7] },
  // FiltersProvider
  ClrDatagridColumnActions: { oldParameterCount: 11, removedIndexes: [6] },
  // The CDK wrappers take no arguments since v18.4.0; before that they took the CDK base class arguments.
  CdkDragModule_CdkDrag: { oldParameterCount: 9, removedIndexes: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
  CdkTrapFocusModule_CdkTrapFocus: { oldParameterCount: 3, removedIndexes: [0, 1, 2] },
  ClrStandaloneCdkTrapFocus: { oldParameterCount: 3, removedIndexes: [0, 1, 2] },
};

/** Lifecycle methods removed in v19. `super.<method>()` calls to them are removed from subclasses. */
export const REMOVED_LIFECYCLE_METHODS: Readonly<Record<string, readonly string[]>> = {
  ClrHeader: ['ngOnDestroy'],
  ClrTooltipTrigger: ['ngOnDestroy'],
  ClrAlert: ['ngOnInit', 'ngOnDestroy'],
  ClrAlerts: ['ngAfterContentInit'],
  ClrAlertsPager: ['ngOnInit', 'ngOnDestroy'],
  ClrRecursiveForOf: ['ngOnDestroy'],
  ClrWizard: ['ngDoCheck'],
  ClrWizardStepnav: ['ngAfterViewInit'],
  ClrButton: ['ngAfterViewInit'],
  ClrExpandableAnimationDirective: ['ngOnDestroy'],
  ClrDatagridRow: ['ngDoCheck'],
  ClrDatagridColumnToggle: ['ngOnDestroy'],
  ClrStackBlock: ['ngOnInit'],
  ClrStackViewLabel: ['ngOnInit'],
  ClrIcon: ['ngAfterViewInit'],
};

/** Change detection helpers removed in v19. They need no replacement. */
export const REMOVED_HELPERS: readonly string[] = [
  'WillyWonka',
  'OompaLoompa',
  'AccordionWillyWonka',
  'AccordionOompaLoompa',
  'StepperWillyWonka',
  'StepperOompaLoompa',
  'TabsWillyWonka',
  'ActiveOompaLoompa',
  'MainContainerWillyWonka',
  'NavDetectionOompaLoompa',
  'DatagridWillyWonka',
  'ActionableOompaLoompa',
  'ExpandableOompaLoompa',
];

/** Animation helpers removed in v19. Their replacements are not one to one. */
export const REMOVED_ANIMATION_HELPERS: readonly string[] = [
  'fade',
  'fadeSlide',
  'slide',
  'collapse',
  'defaultAnimationTiming',
  'defaultExpandAnimation',
  'collapsiblePanelAnimation',
  'collapsiblePanelExpandAnimation',
  'skipInitialRenderTrigger',
  'panelExpandTransition',
  'panelCollapseTransition',
  'ClrAnimationAnimateMetadata',
  'ClrAnimationMetadata',
  'ClrAnimationOptions',
  'ClrAnimationReferenceMetadata',
  'ClrAnimationStateMetadata',
  'ClrAnimationStyleMetadata',
  'ClrAnimationStyles',
  'ClrAnimationTransitionMetadata',
  'ClrAnimationTriggerMetadata',
];
