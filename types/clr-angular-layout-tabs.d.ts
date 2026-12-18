/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { AfterContentInit, ElementRef, OnDestroy, QueryList, Type, ViewContainerRef } from "@angular/core";
import * as i1 from "@clr/angular/popover/common";
import { ClrPopoverService } from "@clr/angular/popover/common";
import * as i9 from "@clr/angular/utils";
import { ClrCommonStringsService, ClrKeyFocus, IfActiveService, TemplateRefContainer } from "@clr/angular/utils";
import * as i8 from "@angular/common";
import * as i10 from "@clr/angular/icon";
export declare enum TabsLayout {
  HORIZONTAL = "horizontal",
  VERTICAL = "vertical"
}
export declare class ClrTabContent implements OnDestroy {
  ifActiveService: IfActiveService;
  id: number;
  private tabsService;
  private readonly _tabContentId;
  private viewRef;
  constructor(ifActiveService: IfActiveService, id: number, tabsService: TabsService);
  get tabContentId(): string;
  set tabContentId(id: string);
  get active(): boolean;
  get ariaLabelledBy(): string | undefined;
  private set templateRef(value);
  ngOnDestroy(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrTabContent, [{
    optional: true;
  }, {
    optional: true;
  }, {
    optional: true;
  }]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrTabContent, "clr-tab-content", never, {
    "tabContentId": {
      "alias": "id";
      "required": false;
    };
  }, {}, never, ["*"], false, never>;
}
export declare class ClrTabLink {
  ifActiveService: IfActiveService;
  readonly id: number;
  el: ElementRef<HTMLElement>;
  private tabsService;
  tabsId: number;
  templateRefContainer: TemplateRefContainer;
  private readonly _tabLinkId;
  private readonly _inOverflow;
  constructor(ifActiveService: IfActiveService, id: number, el: ElementRef<HTMLElement>, viewContainerRef: ViewContainerRef, tabsService: TabsService, tabsId: number);
  get tabLinkId(): string;
  set tabLinkId(id: string);
  get inOverflow(): boolean;
  set inOverflow(inOverflow: boolean);
  get addLinkClasses(): boolean;
  get ariaControls(): string | undefined;
  get active(): boolean;
  get tabindex(): 0 | -1;
  activate(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrTabLink, [{
    optional: true;
  }, {
    optional: true;
  }, null, null, {
    optional: true;
  }, {
    optional: true;
  }]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrTabLink, "[clrTabLink]", never, {
    "tabLinkId": {
      "alias": "id";
      "required": false;
    };
    "inOverflow": {
      "alias": "clrTabLinkInOverflow";
      "required": false;
    };
  }, {}, never, never, false, never>;
}
export declare class ClrTab {
  ifActiveService: IfActiveService;
  id: number;
  private tabsService;
  tabLink: ClrTabLink;
  tabContent: ClrTabContent;
  constructor(ifActiveService: IfActiveService, id: number, tabsService: TabsService);
  get active(): boolean;
  ngOnDestroy(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrTab, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrTab, "clr-tab", never, {}, {}, ["tabLink", "tabContent"], ["*"], false, never>;
}
declare class TabsService {
  tabContentViewContainer: ViewContainerRef;
  private readonly _layout;
  private readonly _children;
  private readonly _activeTab;
  private readonly _overflowTabs;
  get layout(): TabsLayout | string;
  set layout(layout: TabsLayout | string);
  get children(): ClrTab[];
  get activeTab(): ClrTab | undefined;
  get overflowTabs(): ClrTab[];
  register(tab: ClrTab): void;
  unregister(tab: ClrTab): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<TabsService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare class ClrTabs implements AfterContentInit, OnDestroy {
  ifActiveService: IfActiveService;
  popoverService: ClrPopoverService;
  tabsService: TabsService;
  tabsId: number;
  commonStrings: ClrCommonStringsService;
  _mousedown: boolean;
  keyFocus: ClrKeyFocus;
  tabsActions: QueryList<ElementRef>;
  private tabs;
  private subscriptions;
  private _tabOverflowEl;
  private readonly _tabLinkDirectives;
  private readonly _tabLinkElements;
  constructor(ifActiveService: IfActiveService, popoverService: ClrPopoverService, tabsService: TabsService, tabsId: number, commonStrings: ClrCommonStringsService);
  get layout(): TabsLayout | string;
  set layout(layout: TabsLayout | string);
  get tabLinkDirectives(): ClrTabLink[];
  get tabLinkElements(): HTMLElement[];
  set tabLinkElements(elements: HTMLElement[]);
  get activeTabInOverflow(): boolean;
  get activeTabPosition(): number;
  get isCurrentInOverflow(): boolean;
  get isVertical(): boolean;
  set tabOverflowEl(value: ElementRef<HTMLElement>);
  private get overflowPosition();
  private set tabContentViewContainer(value);
  ngAfterContentInit(): void;
  ngOnDestroy(): void;
  toggleOverflowOnPosition(position: number): void;
  resetKeyFocusCurrentToActive(event: FocusEvent): void;
  toggleOverflowOnClick(): void;
  openOverflowOnFocus(): void;
  closeOnFocusOut(event: FocusEvent): void;
  closeOnEscapeKey(): void;
  closeOnOutsideClick(event: Event, tabOverflowTrigger: HTMLElement): void;
  private setTabLinkElements;
  private listenForTabLinkChanges;
  private listedForTabsActionsChanges;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrTabs, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrTabs, "clr-tabs", never, {
    "layout": {
      "alias": "clrLayout";
      "required": false;
    };
  }, {}, ["tabsActions", "tabs"], ["clr-tabs-actions"], false, [{
    directive: typeof i1.ClrPopoverHostDirective;
    inputs: {};
    outputs: {};
  }]>;
}
export type ClrTabsActionsPosition = 'left' | 'right';
export declare class ClrTabsActions {
  private readonly _position;
  get position(): ClrTabsActionsPosition | string;
  set position(position: ClrTabsActionsPosition | string);
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrTabsActions, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrTabsActions, "clr-tabs-actions", never, {
    "position": {
      "alias": "position";
      "required": false;
    };
  }, {}, never, ["*"], false, never>;
}
export declare class ClrTabOverflowContent {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrTabOverflowContent, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrTabOverflowContent, "clr-tab-overflow-content", never, {}, {}, never, ["*"], false, never>;
}
export declare class ClrTabAction {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrTabAction, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrTabAction, "[clrTabAction]", never, {}, {}, never, never, false, never>;
}
export declare const CLR_TABS_DIRECTIVES: Type<any>[];
export declare class ClrTabsModule {
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrTabsModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrTabsModule, [typeof ClrTabContent, typeof ClrTab, typeof ClrTabs, typeof ClrTabOverflowContent, typeof ClrTabLink, typeof ClrTabAction, typeof ClrTabsActions], [typeof i8.CommonModule, typeof i9.ClrConditionalModule, typeof i10.ClrIcon, typeof i9.ClrTemplateRefModule, typeof i9.ClrKeyFocusModule], [typeof ClrTabContent, typeof ClrTab, typeof ClrTabs, typeof ClrTabOverflowContent, typeof ClrTabLink, typeof ClrTabAction, typeof ClrTabsActions, typeof i9.ClrConditionalModule]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrTabsModule>;
}
export {};