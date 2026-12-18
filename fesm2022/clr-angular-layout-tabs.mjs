import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, ContentChild, ContentChildren, Directive, ElementRef, HostBinding, HostListener, Inject, Injectable, InjectionToken, Input, NgModule, Optional, ViewChild, ViewContainerRef, computed, signal } from "@angular/core";
import { ClrPopoverHostDirective, ClrPopoverService } from "@clr/angular/popover/common";
import * as i3 from "@clr/angular/utils";
import { ClrCommonStringsService, ClrConditionalModule, ClrKeyFocus, ClrKeyFocusModule, ClrTemplateRefModule, IF_ACTIVE_ID, IF_ACTIVE_ID_PROVIDER, IfActiveService, TemplateRefContainer } from "@clr/angular/utils";
import { startWith } from "rxjs/operators";
import * as i1 from "@angular/common";
import { CommonModule } from "@angular/common";
import * as i2 from "@clr/angular/icon";
import { ClarityIcons, ClrIcon, ellipsisHorizontalIcon } from "@clr/angular/icon";
var TabsLayout;
(function(TabsLayout) {
	TabsLayout["HORIZONTAL"] = "horizontal";
	TabsLayout["VERTICAL"] = "vertical";
})(TabsLayout || (TabsLayout = {}));
var TabsService = class TabsService {
	constructor() {
		this._layout = signal(TabsLayout.HORIZONTAL, ...ngDevMode ? [{ debugName: "_layout" }] : /* istanbul ignore next */ []);
		this._children = signal([], ...ngDevMode ? [{ debugName: "_children" }] : /* istanbul ignore next */ []);
		this._activeTab = computed(() => this.children.find((tab) => tab.active), ...ngDevMode ? [{ debugName: "_activeTab" }] : /* istanbul ignore next */ []);
		this._overflowTabs = computed(() => this.layout === TabsLayout.VERTICAL ? [] : this.children.filter((tab) => tab.tabLink.inOverflow), ...ngDevMode ? [{ debugName: "_overflowTabs" }] : /* istanbul ignore next */ []);
	}
	get layout() {
		return this._layout();
	}
	set layout(layout) {
		this._layout.set(layout);
	}
	get children() {
		return this._children();
	}
	get activeTab() {
		return this._activeTab();
	}
	get overflowTabs() {
		return this._overflowTabs();
	}
	register(tab) {
		this._children.update((children) => [...children, tab]);
	}
	unregister(tab) {
		this._children.update((children) => children.filter((child) => child !== tab));
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: TabsService,
			deps: [],
			target: i0.ɵɵFactoryTarget.Injectable
		});
	}
	static {
		this.ɵprov = i0.ɵɵngDeclareInjectable({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: TabsService
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: TabsService,
	decorators: [{ type: Injectable }]
});
let nbTabContentComponents = 0;
var ClrTabContent = class ClrTabContent {
	constructor(ifActiveService, id, tabsService) {
		this.ifActiveService = ifActiveService;
		this.id = id;
		this.tabsService = tabsService;
		this._tabContentId = signal("clr-tab-content-" + nbTabContentComponents++, ...ngDevMode ? [{ debugName: "_tabContentId" }] : /* istanbul ignore next */ []);
		if (!ifActiveService || !tabsService || id === null || id === void 0) throw new Error("clrTabLink and clr-tab-content should only be used inside of a clr-tabs");
	}
	get tabContentId() {
		return this._tabContentId();
	}
	set tabContentId(id) {
		this._tabContentId.set(id);
	}
	get active() {
		return this.ifActiveService.current === this.id;
	}
	get ariaLabelledBy() {
		return this.tabsService.children.find((tab) => tab.tabLink.id === this.id)?.tabLink?.tabLinkId;
	}
	set templateRef(value) {
		this.viewRef = this.tabsService.tabContentViewContainer.createEmbeddedView(value);
	}
	ngOnDestroy() {
		const index = this.tabsService.tabContentViewContainer.indexOf(this.viewRef);
		if (index > -1) this.tabsService.tabContentViewContainer.remove(index);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTabContent,
			deps: [
				{
					token: IfActiveService,
					optional: true
				},
				{
					token: IF_ACTIVE_ID,
					optional: true
				},
				{
					token: TabsService,
					optional: true
				}
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrTabContent,
			isStandalone: false,
			selector: "clr-tab-content",
			inputs: { tabContentId: ["id", "tabContentId"] },
			viewQueries: [{
				propertyName: "templateRef",
				first: true,
				predicate: ["tabContentProjectedRef"],
				descendants: true,
				static: true
			}],
			ngImport: i0,
			template: `
    <ng-template #tabContentProjectedRef>
      <section
        [id]="tabContentId"
        role="tabpanel"
        class="tab-content"
        [class.active]="active"
        [hidden]="!active"
        [attr.aria-labelledby]="ariaLabelledBy"
        [attr.aria-hidden]="!active"
      >
        <ng-content></ng-content>
      </section>
    </ng-template>
  `,
			isInline: true,
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrTabContent,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-tab-content",
			template: `
    <ng-template #tabContentProjectedRef>
      <section
        [id]="tabContentId"
        role="tabpanel"
        class="tab-content"
        [class.active]="active"
        [hidden]="!active"
        [attr.aria-labelledby]="ariaLabelledBy"
        [attr.aria-hidden]="!active"
      >
        <ng-content></ng-content>
      </section>
    </ng-template>
  `,
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	ctorParameters: () => [
		{
			type: IfActiveService,
			decorators: [{ type: Optional }]
		},
		{
			type: void 0,
			decorators: [{ type: Optional }, {
				type: Inject,
				args: [IF_ACTIVE_ID]
			}]
		},
		{
			type: TabsService,
			decorators: [{ type: Optional }]
		}
	],
	propDecorators: {
		tabContentId: [{
			type: Input,
			args: ["id"]
		}],
		templateRef: [{
			type: ViewChild,
			args: ["tabContentProjectedRef", { static: true }]
		}]
	}
});
let nbTabsComponent = 0;
const TABS_ID = new InjectionToken("TABS_ID");
function tokenFactory() {
	return "clr-tabs-" + nbTabsComponent++;
}
const TABS_ID_PROVIDER = {
	provide: TABS_ID,
	useFactory: tokenFactory
};
let nbTabLinkComponents = 0;
var ClrTabLink = class ClrTabLink {
	constructor(ifActiveService, id, el, viewContainerRef, tabsService, tabsId) {
		this.ifActiveService = ifActiveService;
		this.id = id;
		this.el = el;
		this.tabsService = tabsService;
		this.tabsId = tabsId;
		this._tabLinkId = signal("clr-tab-link-" + nbTabLinkComponents++, ...ngDevMode ? [{ debugName: "_tabLinkId" }] : /* istanbul ignore next */ []);
		this._inOverflow = signal(false, ...ngDevMode ? [{ debugName: "_inOverflow" }] : /* istanbul ignore next */ []);
		if (!ifActiveService || !tabsService || id === null || id === void 0) throw new Error("clrTabLink and clr-tab-content should only be used inside of a clr-tabs");
		this.templateRefContainer = viewContainerRef.createComponent(TemplateRefContainer, { projectableNodes: [[el.nativeElement]] }).instance;
	}
	get tabLinkId() {
		return this._tabLinkId();
	}
	set tabLinkId(id) {
		this._tabLinkId.set(id);
	}
	get inOverflow() {
		return this._inOverflow() && this.tabsService.layout !== TabsLayout.VERTICAL;
	}
	set inOverflow(inOverflow) {
		this._inOverflow.set(inOverflow);
	}
	get addLinkClasses() {
		return !this.inOverflow;
	}
	get ariaControls() {
		return this.tabsService.children.find((tab) => tab.tabLink === this)?.tabContent?.tabContentId;
	}
	get active() {
		return this.ifActiveService.current === this.id;
	}
	get tabindex() {
		return this.active ? 0 : -1;
	}
	activate() {
		this.ifActiveService.current = this.id;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTabLink,
			deps: [
				{
					token: IfActiveService,
					optional: true
				},
				{
					token: IF_ACTIVE_ID,
					optional: true
				},
				{ token: ElementRef },
				{ token: ViewContainerRef },
				{
					token: TabsService,
					optional: true
				},
				{
					token: TABS_ID,
					optional: true
				}
			],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrTabLink,
			isStandalone: false,
			selector: "[clrTabLink]",
			inputs: {
				tabLinkId: ["id", "tabLinkId"],
				inOverflow: ["clrTabLinkInOverflow", "inOverflow"]
			},
			host: {
				attributes: {
					"role": "tab",
					"type": "button"
				},
				listeners: { "click": "activate()" },
				properties: {
					"class.btn": "true",
					"id": "this.tabLinkId",
					"class.btn-link": "this.addLinkClasses",
					"class.nav-link": "this.addLinkClasses",
					"attr.aria-controls": "this.ariaControls",
					"class.active": "this.active",
					"attr.aria-selected": "this.active",
					"attr.tabindex": "this.tabindex"
				}
			},
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrTabLink,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrTabLink]",
			host: {
				"[class.btn]": "true",
				role: "tab",
				type: "button"
			},
			standalone: false
		}]
	}],
	ctorParameters: () => [
		{
			type: IfActiveService,
			decorators: [{ type: Optional }]
		},
		{
			type: void 0,
			decorators: [{ type: Optional }, {
				type: Inject,
				args: [IF_ACTIVE_ID]
			}]
		},
		{ type: ElementRef },
		{ type: ViewContainerRef },
		{
			type: TabsService,
			decorators: [{ type: Optional }]
		},
		{
			type: void 0,
			decorators: [{ type: Optional }, {
				type: Inject,
				args: [TABS_ID]
			}]
		}
	],
	propDecorators: {
		tabLinkId: [{
			type: Input,
			args: ["id"]
		}, {
			type: HostBinding,
			args: ["id"]
		}],
		inOverflow: [{
			type: Input,
			args: ["clrTabLinkInOverflow"]
		}],
		addLinkClasses: [{
			type: HostBinding,
			args: ["class.btn-link"]
		}, {
			type: HostBinding,
			args: ["class.nav-link"]
		}],
		ariaControls: [{
			type: HostBinding,
			args: ["attr.aria-controls"]
		}],
		active: [{
			type: HostBinding,
			args: ["class.active"]
		}, {
			type: HostBinding,
			args: ["attr.aria-selected"]
		}],
		tabindex: [{
			type: HostBinding,
			args: ["attr.tabindex"]
		}],
		activate: [{
			type: HostListener,
			args: ["click"]
		}]
	}
});
var ClrTab = class ClrTab {
	constructor(ifActiveService, id, tabsService) {
		this.ifActiveService = ifActiveService;
		this.id = id;
		this.tabsService = tabsService;
		tabsService.register(this);
	}
	get active() {
		return this.ifActiveService.current === this.id;
	}
	ngOnDestroy() {
		this.tabsService.unregister(this);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTab,
			deps: [
				{ token: IfActiveService },
				{ token: IF_ACTIVE_ID },
				{ token: TabsService }
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrTab,
			isStandalone: false,
			selector: "clr-tab",
			providers: [IF_ACTIVE_ID_PROVIDER],
			queries: [{
				propertyName: "tabLink",
				first: true,
				predicate: ClrTabLink,
				descendants: true,
				static: true
			}, {
				propertyName: "tabContent",
				first: true,
				predicate: ClrTabContent,
				descendants: true,
				static: true
			}],
			ngImport: i0,
			template: `<ng-content></ng-content>`,
			isInline: true,
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrTab,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-tab",
			template: `<ng-content></ng-content>`,
			providers: [IF_ACTIVE_ID_PROVIDER],
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	ctorParameters: () => [
		{ type: IfActiveService },
		{
			type: void 0,
			decorators: [{
				type: Inject,
				args: [IF_ACTIVE_ID]
			}]
		},
		{ type: TabsService }
	],
	propDecorators: {
		tabLink: [{
			type: ContentChild,
			args: [ClrTabLink, { static: true }]
		}],
		tabContent: [{
			type: ContentChild,
			args: [ClrTabContent, { static: true }]
		}]
	}
});
var ClrTabAction = class ClrTabAction {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTabAction,
			deps: [],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrTabAction,
			isStandalone: false,
			selector: "[clrTabAction]",
			host: { attributes: { "tabindex": "0" } },
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrTabAction,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrTabAction]",
			host: { tabindex: "0" },
			standalone: false
		}]
	}]
});
var ClrTabOverflowContent = class ClrTabOverflowContent {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTabOverflowContent,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrTabOverflowContent,
			isStandalone: false,
			selector: "clr-tab-overflow-content",
			host: { properties: { "class.dropdown-menu": "true" } },
			ngImport: i0,
			template: `<ng-content></ng-content>`,
			isInline: true,
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrTabOverflowContent,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-tab-overflow-content",
			template: `<ng-content></ng-content>`,
			host: { "[class.dropdown-menu]": "true" },
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}]
});
var ClrTabs = class ClrTabs {
	constructor(ifActiveService, popoverService, tabsService, tabsId, commonStrings) {
		this.ifActiveService = ifActiveService;
		this.popoverService = popoverService;
		this.tabsService = tabsService;
		this.tabsId = tabsId;
		this.commonStrings = commonStrings;
		this._mousedown = false;
		this.subscriptions = [];
		this._tabLinkDirectives = signal([], ...ngDevMode ? [{ debugName: "_tabLinkDirectives" }] : /* istanbul ignore next */ []);
		this._tabLinkElements = signal([], ...ngDevMode ? [{ debugName: "_tabLinkElements" }] : /* istanbul ignore next */ []);
	}
	get layout() {
		return this.tabsService.layout;
	}
	set layout(layout) {
		if (Object.keys(TabsLayout).map((key) => {
			return TabsLayout[key];
		}).indexOf(layout) >= 0) this.tabsService.layout = layout;
	}
	get tabLinkDirectives() {
		return this._tabLinkDirectives();
	}
	get tabLinkElements() {
		return this._tabLinkElements();
	}
	set tabLinkElements(elements) {
		this._tabLinkElements.set(elements);
	}
	get activeTabInOverflow() {
		return this.tabsService.overflowTabs.indexOf(this.tabsService.activeTab) > -1;
	}
	get activeTabPosition() {
		return this.tabLinkDirectives.findIndex((link) => link.active);
	}
	get isCurrentInOverflow() {
		return this.keyFocus.current >= this.overflowPosition;
	}
	get isVertical() {
		return this.layout === TabsLayout.VERTICAL;
	}
	set tabOverflowEl(value) {
		this._tabOverflowEl = value && value.nativeElement;
		if (this.popoverService.open && value) this.keyFocus.focusCurrent();
	}
	get overflowPosition() {
		return this.tabLinkDirectives.filter((link) => !link.inOverflow).length;
	}
	set tabContentViewContainer(value) {
		this.tabsService.tabContentViewContainer = value;
	}
	ngAfterContentInit() {
		this.subscriptions.push(this.listenForTabLinkChanges());
		this.subscriptions.push(this.listedForTabsActionsChanges());
		if (typeof this.ifActiveService.current === "undefined" && this.tabLinkDirectives[0]) this.tabLinkDirectives[0].activate();
		this.keyFocus.current = this.activeTabPosition;
	}
	ngOnDestroy() {
		this.subscriptions.forEach((sub) => {
			sub.unsubscribe();
		});
	}
	toggleOverflowOnPosition(position) {
		this.popoverService.open = position >= this.overflowPosition;
	}
	resetKeyFocusCurrentToActive(event) {
		if (!this.keyFocus.nativeElement.contains(event.relatedTarget) && this.keyFocus.current !== this.activeTabPosition) this.keyFocus.current = this.activeTabPosition;
	}
	toggleOverflowOnClick() {
		if (this.isCurrentInOverflow && this.popoverService.open) this.keyFocus.moveTo(this.overflowPosition - 1);
		else this.keyFocus.moveTo(this.overflowPosition);
		this._mousedown = false;
	}
	openOverflowOnFocus() {
		if (!this._mousedown && !this.popoverService.open) this.keyFocus.moveTo(this.activeTabPosition);
	}
	closeOnFocusOut(event) {
		if (!this._tabOverflowEl.contains(event.relatedTarget) && this.popoverService.open && !this._mousedown) {
			this.popoverService.open = false;
			if (this.tabLinkElements[this.activeTabPosition] === event.relatedTarget) this.keyFocus.current = this.activeTabPosition;
		}
	}
	closeOnEscapeKey() {
		this.keyFocus.moveTo(this.overflowPosition - 1);
	}
	closeOnOutsideClick(event, tabOverflowTrigger) {
		const isTabsAction = this.tabsActions.some((action) => action.nativeElement.contains(event.target));
		if (event.target === tabOverflowTrigger || tabOverflowTrigger.contains(event.target) || isTabsAction) return;
		if (!this._tabOverflowEl.contains(event.target) && this.isCurrentInOverflow) this.keyFocus.moveTo(this.overflowPosition - 1);
	}
	setTabLinkElements() {
		const tabLinks = this.tabs.map((tab) => tab.tabLink);
		this._tabLinkDirectives.set(tabLinks);
		this._tabLinkElements.set([...tabLinks.map((tabLink) => tabLink.el.nativeElement), ...this.tabsActions.map((action) => action.nativeElement)]);
	}
	listenForTabLinkChanges() {
		return this.tabs.changes.pipe(startWith(this.tabs.map((tab) => tab.tabLink))).subscribe(() => this.setTabLinkElements());
	}
	listedForTabsActionsChanges() {
		return this.tabsActions.changes.subscribe(() => this.setTabLinkElements());
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTabs,
			deps: [
				{ token: IfActiveService },
				{ token: ClrPopoverService },
				{ token: TabsService },
				{ token: TABS_ID },
				{ token: ClrCommonStringsService }
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrTabs,
			isStandalone: false,
			selector: "clr-tabs",
			inputs: { layout: ["clrLayout", "layout"] },
			host: { properties: { "class.tabs-vertical": "this.isVertical" } },
			providers: [
				IfActiveService,
				TabsService,
				TABS_ID_PROVIDER
			],
			queries: [{
				propertyName: "tabsActions",
				predicate: ClrTabAction,
				descendants: true,
				read: ElementRef
			}, {
				propertyName: "tabs",
				predicate: ClrTab
			}],
			viewQueries: [
				{
					propertyName: "keyFocus",
					first: true,
					predicate: ClrKeyFocus,
					descendants: true,
					static: true
				},
				{
					propertyName: "tabOverflowEl",
					first: true,
					predicate: ClrTabOverflowContent,
					descendants: true,
					read: ElementRef
				},
				{
					propertyName: "tabContentViewContainer",
					first: true,
					predicate: ["tabContentViewContainer"],
					descendants: true,
					read: ViewContainerRef,
					static: true
				}
			],
			hostDirectives: [{ directive: ClrPopoverHostDirective }],
			ngImport: i0,
			template: `
    <ul
      class="nav"
      role="tablist"
      [clrKeyFocus]="tabLinkElements"
      clrDirection="both"
      (clrFocusChange)="toggleOverflowOnPosition($event)"
      (focusout)="resetKeyFocusCurrentToActive($event)"
    >
      <!--tab links-->
      @for (link of tabLinkDirectives; track link) {
        @if (link.tabsId === tabsId && !link.inOverflow) {
          <li role="presentation" class="nav-item">
            <ng-container [ngTemplateOutlet]="link.templateRefContainer.template"></ng-container>
          </li>
        }
      }
      @if (tabsService.overflowTabs.length > 0) {
        <div class="tabs-overflow bottom-right" role="presentation" [class.open]="popoverService.open">
          <li role="application" class="nav-item">
            <button
              #tabOverflowTrigger
              class="btn btn-link nav-link dropdown-toggle"
              type="button"
              aria-hidden="true"
              [attr.tabindex]="activeTabInOverflow && !popoverService.open ? 0 : -1"
              [class.active]="activeTabInOverflow"
              [class.open]="popoverService.open"
              (mousedown)="_mousedown = true"
              (focus)="openOverflowOnFocus()"
              (click)="toggleOverflowOnClick()"
              [attr.title]="commonStrings.keys.more"
            >
              <cds-icon
                shape="ellipsis-horizontal"
                [status]="popoverService.open ? 'info' : null"
                [attr.title]="commonStrings.keys.more"
              ></cds-icon>
            </button>
          </li>
          <!--tab links in overflow menu-->
          @if (popoverService.open) {
            <clr-tab-overflow-content
              (document:keydown.escape)="closeOnEscapeKey()"
              (document:click)="closeOnOutsideClick($event, tabOverflowTrigger)"
              (focusout)="closeOnFocusOut($event)"
            >
              @for (link of tabLinkDirectives; track link) {
                @if (link.tabsId === tabsId && link.inOverflow) {
                  <ng-container [ngTemplateOutlet]="link.templateRefContainer.template"></ng-container>
                }
              }
            </clr-tab-overflow-content>
          }
        </div>
      }
      <ng-content select="clr-tabs-actions"></ng-content>
    </ul>
    <ng-container #tabContentViewContainer></ng-container>
  `,
			isInline: true,
			dependencies: [
				{
					kind: "directive",
					type: i1.NgTemplateOutlet,
					selector: "[ngTemplateOutlet]",
					inputs: [
						"ngTemplateOutletContext",
						"ngTemplateOutlet",
						"ngTemplateOutletInjector"
					]
				},
				{
					kind: "component",
					type: i2.ClrIcon,
					selector: "clr-icon, cds-icon",
					inputs: [
						"shape",
						"size",
						"direction",
						"flip",
						"solid",
						"status",
						"inverse",
						"badge",
						"innerOffset"
					]
				},
				{
					kind: "component",
					type: i3.ClrKeyFocus,
					selector: "[clrKeyFocus]",
					inputs: [
						"clrDirection",
						"clrFocusOnLoad",
						"clrKeyFocus"
					],
					outputs: ["clrFocusChange"]
				},
				{
					kind: "component",
					type: ClrTabOverflowContent,
					selector: "clr-tab-overflow-content"
				}
			],
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrTabs,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-tabs",
			template: `
    <ul
      class="nav"
      role="tablist"
      [clrKeyFocus]="tabLinkElements"
      clrDirection="both"
      (clrFocusChange)="toggleOverflowOnPosition($event)"
      (focusout)="resetKeyFocusCurrentToActive($event)"
    >
      <!--tab links-->
      @for (link of tabLinkDirectives; track link) {
        @if (link.tabsId === tabsId && !link.inOverflow) {
          <li role="presentation" class="nav-item">
            <ng-container [ngTemplateOutlet]="link.templateRefContainer.template"></ng-container>
          </li>
        }
      }
      @if (tabsService.overflowTabs.length > 0) {
        <div class="tabs-overflow bottom-right" role="presentation" [class.open]="popoverService.open">
          <li role="application" class="nav-item">
            <button
              #tabOverflowTrigger
              class="btn btn-link nav-link dropdown-toggle"
              type="button"
              aria-hidden="true"
              [attr.tabindex]="activeTabInOverflow && !popoverService.open ? 0 : -1"
              [class.active]="activeTabInOverflow"
              [class.open]="popoverService.open"
              (mousedown)="_mousedown = true"
              (focus)="openOverflowOnFocus()"
              (click)="toggleOverflowOnClick()"
              [attr.title]="commonStrings.keys.more"
            >
              <cds-icon
                shape="ellipsis-horizontal"
                [status]="popoverService.open ? 'info' : null"
                [attr.title]="commonStrings.keys.more"
              ></cds-icon>
            </button>
          </li>
          <!--tab links in overflow menu-->
          @if (popoverService.open) {
            <clr-tab-overflow-content
              (document:keydown.escape)="closeOnEscapeKey()"
              (document:click)="closeOnOutsideClick($event, tabOverflowTrigger)"
              (focusout)="closeOnFocusOut($event)"
            >
              @for (link of tabLinkDirectives; track link) {
                @if (link.tabsId === tabsId && link.inOverflow) {
                  <ng-container [ngTemplateOutlet]="link.templateRefContainer.template"></ng-container>
                }
              }
            </clr-tab-overflow-content>
          }
        </div>
      }
      <ng-content select="clr-tabs-actions"></ng-content>
    </ul>
    <ng-container #tabContentViewContainer></ng-container>
  `,
			providers: [
				IfActiveService,
				TabsService,
				TABS_ID_PROVIDER
			],
			hostDirectives: [ClrPopoverHostDirective],
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	ctorParameters: () => [
		{ type: IfActiveService },
		{ type: ClrPopoverService },
		{ type: TabsService },
		{
			type: void 0,
			decorators: [{
				type: Inject,
				args: [TABS_ID]
			}]
		},
		{ type: ClrCommonStringsService }
	],
	propDecorators: {
		keyFocus: [{
			type: ViewChild,
			args: [ClrKeyFocus, { static: true }]
		}],
		tabsActions: [{
			type: ContentChildren,
			args: [ClrTabAction, {
				read: ElementRef,
				descendants: true
			}]
		}],
		tabs: [{
			type: ContentChildren,
			args: [ClrTab]
		}],
		layout: [{
			type: Input,
			args: ["clrLayout"]
		}],
		isVertical: [{
			type: HostBinding,
			args: ["class.tabs-vertical"]
		}],
		tabOverflowEl: [{
			type: ViewChild,
			args: [ClrTabOverflowContent, { read: ElementRef }]
		}],
		tabContentViewContainer: [{
			type: ViewChild,
			args: ["tabContentViewContainer", {
				static: true,
				read: ViewContainerRef
			}]
		}]
	}
});
var ClrTabsActions = class ClrTabsActions {
	constructor() {
		this._position = signal("right", ...ngDevMode ? [{ debugName: "_position" }] : /* istanbul ignore next */ []);
	}
	get position() {
		return this._position();
	}
	set position(position) {
		this._position.set(position);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTabsActions,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrTabsActions,
			isStandalone: false,
			selector: "clr-tabs-actions",
			inputs: { position: "position" },
			host: { properties: {
				"class.tabs-actions": "true",
				"attr.position": "this.position"
			} },
			ngImport: i0,
			template: `
    <div class="tabs-actions-wrapper">
      <ng-content></ng-content>
    </div>
  `,
			isInline: true,
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrTabsActions,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-tabs-actions",
			template: `
    <div class="tabs-actions-wrapper">
      <ng-content></ng-content>
    </div>
  `,
			host: { "[class.tabs-actions]": "true" },
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	propDecorators: { position: [{ type: Input }, {
		type: HostBinding,
		args: ["attr.position"]
	}] }
});
const CLR_TABS_DIRECTIVES = [
	ClrTabContent,
	ClrTab,
	ClrTabs,
	ClrTabOverflowContent,
	ClrTabLink,
	ClrTabAction,
	ClrTabsActions
];
var ClrTabsModule = class ClrTabsModule {
	constructor() {
		ClarityIcons.addIcons(ellipsisHorizontalIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTabsModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTabsModule,
			declarations: [
				ClrTabContent,
				ClrTab,
				ClrTabs,
				ClrTabOverflowContent,
				ClrTabLink,
				ClrTabAction,
				ClrTabsActions
			],
			imports: [
				CommonModule,
				ClrConditionalModule,
				ClrIcon,
				ClrTemplateRefModule,
				ClrKeyFocusModule
			],
			exports: [
				ClrTabContent,
				ClrTab,
				ClrTabs,
				ClrTabOverflowContent,
				ClrTabLink,
				ClrTabAction,
				ClrTabsActions,
				ClrConditionalModule
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTabsModule,
			imports: [
				CommonModule,
				ClrConditionalModule,
				ClrIcon,
				ClrTemplateRefModule,
				ClrKeyFocusModule,
				ClrConditionalModule
			]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrTabsModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				ClrConditionalModule,
				ClrIcon,
				ClrTemplateRefModule,
				ClrKeyFocusModule
			],
			declarations: [CLR_TABS_DIRECTIVES],
			exports: [CLR_TABS_DIRECTIVES, ClrConditionalModule]
		}]
	}],
	ctorParameters: () => []
});
export { CLR_TABS_DIRECTIVES, ClrTab, ClrTabAction, ClrTabContent, ClrTabLink, ClrTabOverflowContent, ClrTabs, ClrTabsActions, ClrTabsModule, TabsLayout };

//# sourceMappingURL=clr-angular-layout-tabs.mjs.map