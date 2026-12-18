import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Directive, ElementRef, EventEmitter, Host, HostBinding, Input, NgModule, Optional, Output, Renderer2, Self, ViewChildren, signal } from "@angular/core";
import * as i3 from "@clr/angular/layout/tabs";
import { ClrTab, ClrTabLink, ClrTabsModule } from "@clr/angular/layout/tabs";
import * as i2 from "@clr/addons/a11y";
import { AppfxA11yModule, ZoomLevel, ZoomLevelService, zoomLevelOf } from "@clr/addons/a11y";
import { WorkflowStrings } from "@clr/addons/workflow/strings";
import * as i1$1 from "@clr/angular/icon";
import { ClrIcon } from "@clr/angular/icon";
import { toSignal } from "@angular/core/rxjs-interop";
import * as i1 from "@clr/addons/var";
import { AppfxWorkflowCoreModule, RelevanceService, StepContainer, TabLayout, WorkflowConfigurationService, WorkflowModelManager } from "@clr/addons/var";
import { ReplaySubject, Subject, Subscription, combineLatest, of } from "rxjs";
import { debounceTime, filter, map, shareReplay, switchMap, take, tap } from "rxjs/operators";
import * as i5 from "@angular/common";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
var IfTabActiveDirective = class IfTabActiveDirective {
	constructor(tab, renderer) {
		this.tab = tab;
		this.renderer = renderer;
		this.appfxIfTabActiveChange = new EventEmitter();
	}
	set activateTab(value) {
		if (value && this.tab.ifActiveService.current !== this.tab.id) this.tab.ifActiveService.current = this.tab.id;
	}
	ngOnInit() {
		this.subscription = this.tab.ifActiveService.currentChange.subscribe(() => {
			if (this.activeClass) try {
				if (this.tab.active) this.renderer.addClass(this.getTabLinkElement().nativeElement, this.activeClass);
				else this.renderer.removeClass(this.getTabLinkElement().nativeElement, this.activeClass);
			} catch (e) {
				console.error("Clarity library unable to provide `elementRef` on tabLink");
			}
			this.appfxIfTabActiveChange.emit(this.tab.active);
		});
	}
	ngOnDestroy() {
		if (this.subscription) this.subscription.unsubscribe();
	}
	getTabLinkElement() {
		return this.tab.tabLink["el"];
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: IfTabActiveDirective,
			deps: [{
				token: ClrTab,
				host: true,
				self: true
			}, { token: Renderer2 }],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: IfTabActiveDirective,
			isStandalone: false,
			selector: "[appfxIfTabActive]",
			inputs: {
				activeClass: "activeClass",
				activateTab: "activateTab"
			},
			outputs: { appfxIfTabActiveChange: "appfxIfTabActiveChange" },
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: IfTabActiveDirective,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[appfxIfTabActive]",
			standalone: false
		}]
	}],
	ctorParameters: () => [{
		type: ClrTab,
		decorators: [{ type: Host }, { type: Self }]
	}, { type: Renderer2 }],
	propDecorators: {
		appfxIfTabActiveChange: [{ type: Output }],
		activeClass: [{ type: Input }],
		activateTab: [{ type: Input }]
	}
});
var TabLinksComponent = class TabLinksComponent {
	#opened;
	#title;
	constructor(workflowStrings) {
		this.workflowStrings = workflowStrings;
		this.openedChange = new EventEmitter();
		this.currentZoomLevel = ZoomLevel.none;
		this.#opened = signal(false, ...ngDevMode ? [{ debugName: "#opened" }] : /* istanbul ignore next */ []);
		this.#title = signal(void 0, ...ngDevMode ? [{ debugName: "#title" }] : /* istanbul ignore next */ []);
	}
	get opened() {
		return this.#opened();
	}
	set opened(opened) {
		this.#opened.set(opened);
	}
	get title() {
		return this.#title();
	}
	set title(title) {
		this.#title.set(title);
	}
	changeOpened(opened) {
		this.opened = opened;
		this.openedChange.emit(this.opened);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: TabLinksComponent,
			deps: [{ token: WorkflowStrings }],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: TabLinksComponent,
			isStandalone: false,
			selector: "appfx-tab-links",
			inputs: {
				opened: "opened",
				title: "title"
			},
			outputs: { openedChange: "openedChange" },
			host: { properties: { "class.opened": "this.opened" } },
			ngImport: i0,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n<button class=\"btn-close-tabs\" [attr.aria-label]=\"workflowStrings.closeStepNavAriaLabel\" (click)=\"changeOpened(false)\">\n  <clr-icon direction=\"left\" shape=\"angle\" class=\"tabs-close\"></clr-icon>\n</button>\n\n<div class=\"nav-step-title-wrapper\">\n  <button class=\"btn-show-tabs\" [attr.aria-label]=\"workflowStrings.openStepNavAriaLabel\" (click)=\"changeOpened(true)\">\n    <clr-icon shape=\"bars\"></clr-icon>\n  </button>\n  <h3 class=\"nav-step-title\" [textContent]=\"title\"></h3>\n</div>\n",
			styles: [":host .btn-show-tabs{cursor:pointer;display:inline-flex;border:0;background:transparent;padding-left:0;padding-top:0}:host .btn-show-tabs clr-icon{height:1.2rem;width:1rem;fill:var(--cds-alias-typography-color-400)}:host .btn-close-tabs{cursor:pointer;display:none;border:0;background:transparent;padding-left:0;margin-top:-.1rem}:host .btn-close-tabs clr-icon{height:1.2rem;width:1rem;fill:var(--cds-alias-typography-color-400)}:host .nav-step-title-wrapper{display:inline-flex}:host .nav-step-title-wrapper .nav-step-title{margin:0;padding:0 .15rem}:host.opened .btn-show-tabs{display:none}:host.opened .btn-close-tabs{display:inline-block}:host.opened .nav-step-title-wrapper{display:none}\n"],
			dependencies: [{
				kind: "component",
				type: i1$1.ClrIcon,
				selector: "clr-icon",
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
			}],
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: TabLinksComponent,
	decorators: [{
		type: Component,
		args: [{
			changeDetection: ChangeDetectionStrategy.OnPush,
			selector: "appfx-tab-links",
			standalone: false,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n<button class=\"btn-close-tabs\" [attr.aria-label]=\"workflowStrings.closeStepNavAriaLabel\" (click)=\"changeOpened(false)\">\n  <clr-icon direction=\"left\" shape=\"angle\" class=\"tabs-close\"></clr-icon>\n</button>\n\n<div class=\"nav-step-title-wrapper\">\n  <button class=\"btn-show-tabs\" [attr.aria-label]=\"workflowStrings.openStepNavAriaLabel\" (click)=\"changeOpened(true)\">\n    <clr-icon shape=\"bars\"></clr-icon>\n  </button>\n  <h3 class=\"nav-step-title\" [textContent]=\"title\"></h3>\n</div>\n",
			styles: [":host .btn-show-tabs{cursor:pointer;display:inline-flex;border:0;background:transparent;padding-left:0;padding-top:0}:host .btn-show-tabs clr-icon{height:1.2rem;width:1rem;fill:var(--cds-alias-typography-color-400)}:host .btn-close-tabs{cursor:pointer;display:none;border:0;background:transparent;padding-left:0;margin-top:-.1rem}:host .btn-close-tabs clr-icon{height:1.2rem;width:1rem;fill:var(--cds-alias-typography-color-400)}:host .nav-step-title-wrapper{display:inline-flex}:host .nav-step-title-wrapper .nav-step-title{margin:0;padding:0 .15rem}:host.opened .btn-show-tabs{display:none}:host.opened .btn-close-tabs{display:inline-block}:host.opened .nav-step-title-wrapper{display:none}\n"]
		}]
	}],
	ctorParameters: () => [{ type: WorkflowStrings }],
	propDecorators: {
		openedChange: [{ type: Output }],
		opened: [{ type: Input }, {
			type: HostBinding,
			args: ["class.opened"]
		}],
		title: [{ type: Input }]
	}
});
const resources = { clarity: { tabLinkNavigationClasses: ["nav-link", "btn-link"] } };
var RenderAsButtonDirective = class RenderAsButtonDirective {
	constructor(clrTabLink, renderer, el) {
		this.clrTabLink = clrTabLink;
		this.renderer = renderer;
		this.el = el;
		this.renderAsButton = true;
	}
	ngOnChanges() {
		this.patchClarityStyles();
	}
	ngAfterViewInit() {
		this.patchClarityStyles();
	}
	patchClarityStyles() {
		const tabLinkElem = this.el.nativeElement;
		if (!tabLinkElem) {
			console.error("RenderAsButtonDirective: Unable to find the element");
			return;
		}
		if (this.clrTabLink.inOverflow) return;
		if (this.renderAsButton) resources.clarity.tabLinkNavigationClasses.forEach((css) => this.renderer.removeClass(tabLinkElem, css));
		else resources.clarity.tabLinkNavigationClasses.forEach((css) => this.renderer.addClass(tabLinkElem, css));
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: RenderAsButtonDirective,
			deps: [
				{
					token: ClrTabLink,
					host: true
				},
				{ token: Renderer2 },
				{ token: ElementRef }
			],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: RenderAsButtonDirective,
			isStandalone: false,
			selector: "[renderAsButton]",
			inputs: { renderAsButton: "renderAsButton" },
			usesOnChanges: true,
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: RenderAsButtonDirective,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[renderAsButton]",
			standalone: false
		}]
	}],
	ctorParameters: () => [
		{
			type: ClrTabLink,
			decorators: [{ type: Host }]
		},
		{ type: Renderer2 },
		{ type: ElementRef }
	],
	propDecorators: { renderAsButton: [{ type: Input }] }
});
var TabsComponent = class TabsComponent {
	#loading;
	#steps;
	#activeTabStep;
	#errorIconVisibleList;
	#errorActivatingStep;
	#validating;
	constructor(modelMgr, relevanceService, cdr, workflowStrings, configService, zoomLevelService) {
		this.modelMgr = modelMgr;
		this.relevanceService = relevanceService;
		this.cdr = cdr;
		this.workflowStrings = workflowStrings;
		this.configService = configService;
		this.disableTabsContent = false;
		this.tabLayout = TabLayout.horizontal;
		this.showLoadingIndicator = true;
		this.autoCollapseTabLinks = true;
		this.showTabLinks = true;
		this.onModelChange = new EventEmitter();
		this.tabLinksOpenedChange = new EventEmitter();
		this.activeTabChange = new EventEmitter();
		this.TabLayout = TabLayout;
		this.ZoomLevel = ZoomLevel;
		this.tabLinksOpened = false;
		this.awaitingActivePageOnLoad$ = new ReplaySubject(1);
		this.componentAfterViewInit$ = new Subject();
		this.subscriptions = new Subscription();
		this.stepsValidationMap = /* @__PURE__ */ new Map();
		this.#loading = signal(false, ...ngDevMode ? [{ debugName: "#loading" }] : /* istanbul ignore next */ []);
		this.#steps = signal([], {
			...ngDevMode ? { debugName: "#steps" } : /* istanbul ignore next */ {},
			equal: () => false
		});
		this.#activeTabStep = signal({}, ...ngDevMode ? [{ debugName: "#activeTabStep" }] : /* istanbul ignore next */ []);
		this.#errorIconVisibleList = signal([], ...ngDevMode ? [{ debugName: "#errorIconVisibleList" }] : /* istanbul ignore next */ []);
		this.#errorActivatingStep = signal(false, ...ngDevMode ? [{ debugName: "#errorActivatingStep" }] : /* istanbul ignore next */ []);
		this.#validating = signal(false, ...ngDevMode ? [{ debugName: "#validating" }] : /* istanbul ignore next */ []);
		this.managerLoading = toSignal(modelMgr.loading$.pipe(debounceTime(10)), { initialValue: false });
		this.zoomLevel = zoomLevelOf(zoomLevelService);
		this.subscriptions.add(relevanceService.onStepRelevanceChange$().subscribe(() => this.#steps.set(this.#steps())));
		this.subscriptions.add(modelMgr.onModelChange$.subscribe((changes) => {
			this.onModelChange.emit(changes);
		}));
	}
	get loading() {
		return this.#loading();
	}
	set loading(loading) {
		this.#loading.set(loading);
	}
	get tabs() {
		return this.#steps();
	}
	set tabs(steps) {
		this.relevanceService.steps = steps;
		this.relevanceService.checkComplete$().pipe(take(1)).subscribe((checkedSteps) => {
			this.#steps.set(checkedSteps);
			this.activateFirstTab();
			this.modelMgr.steps = checkedSteps;
			this.onStepsOrModelChange();
		});
	}
	get model() {
		return this.tabsModel;
	}
	set model(tabsModel) {
		this.tabsModel = tabsModel;
		this.modelMgr.model = tabsModel;
		this.onStepsOrModelChange();
	}
	get tabsInternal() {
		return this.#steps();
	}
	get activeTabStep() {
		return this.#activeTabStep();
	}
	set activeTabStep(step) {
		this.#activeTabStep.set(step);
	}
	get errorIconVisibleList() {
		return this.#errorIconVisibleList();
	}
	set errorIconVisibleList(list) {
		this.#errorIconVisibleList.set(list);
	}
	get isLoading() {
		return this.busy || this.relevanceService.loading || !!this.pagesContainers && this.pagesContainers.some((value) => !!value.step.modelInstance && !!value.step.modelInstance.loading);
	}
	get showTabNav() {
		return this.showTabLinks && (this.showAppfxTabLinks ? this.tabLinksOpened : true);
	}
	get currentZoomLevel() {
		return this.zoomLevel() ?? ZoomLevel.none;
	}
	get showTabContent() {
		return !this.tabLinksOpened;
	}
	get showAppfxTabLinks() {
		return this.showTabLinks && this.autoCollapseTabLinks && this.isVerticalLayout && this.currentZoomLevel !== ZoomLevel.none;
	}
	get isReady() {
		let hasIncompletePage = false;
		if (this.pagesContainers) hasIncompletePage = this.pagesContainers.some((p) => !p.readyToComplete);
		return !(hasIncompletePage || this.isLoading || this.#errorActivatingStep());
	}
	get busy() {
		return this.loading || this.#validating() || this.managerLoading();
	}
	ngOnChanges(changes) {
		if (changes.tabLayout) {
			this.isVerticalLayout = this.tabLayout === TabLayout.vertical;
			this.isSecondaryLayout = this.tabLayout === TabLayout.secondary;
			this.clrTabsLayout = this.isVerticalLayout ? TabLayout.vertical : TabLayout.horizontal;
		}
	}
	ngAfterViewInit() {
		if (this.pagesContainers.length) this.componentAfterViewInit$.next();
		else this.pagesContainers.changes.pipe(take(1)).subscribe(() => {
			this.componentAfterViewInit$.next();
		});
	}
	ngAfterContentInit() {
		this.subscriptions.add(combineLatest([this.componentAfterViewInit$, this.awaitingActivePageOnLoad$]).pipe(filter(() => !!this.pagesContainers), switchMap(([, pendingStep]) => this.modelMgr.injectPropertiesToPendingStep(pendingStep))).subscribe((result) => {
			this.#errorActivatingStep.set(!!result.error);
			this.activateStep(result);
		}));
	}
	ngOnDestroy() {
		this.subscriptions.unsubscribe();
		this.stepsValidationMap.clear();
		this.modelMgr.destroy();
		this.relevanceService.destroy();
		this.unsubscribeRetry();
	}
	isTabActive(step) {
		return step === this.activeTabStep;
	}
	onStepActiveChange(step, isStepActive) {
		this.tabLinksOpened = false;
		this.tabLinksOpenedChange.emit(this.tabLinksOpened);
		if (isStepActive) {
			this.activeTabChange.emit(step);
			const previousStep = this.#activeTabStep();
			this.validateStep(previousStep).pipe(tap(() => this.modelMgr.ejectPropertiesFromCurrentStep(previousStep)), take(1)).subscribe(() => {
				this.#activeTabStep.set(step);
				this.awaitingActivePageOnLoad$.next(step);
			});
		}
	}
	validateActiveTab$() {
		return this.validateStep(this.#activeTabStep()).pipe(tap(() => this.modelMgr.ejectPropertiesFromCurrentStep(this.#activeTabStep())), switchMap((validationResult) => {
			return this.disableTabsContent ? of(true) : of(validationResult);
		}));
	}
	validate$() {
		return this.validateActiveTab$().pipe(switchMap(() => {
			const stepsValidate$ = this.disableTabsContent ? [of(true)] : Array.from(this.stepsValidationMap.values());
			this.#validating.set(this.showLoadingIndicator);
			return combineLatest(stepsValidate$).pipe(map((values) => {
				if (this.disableTabsContent) return true;
				return values.every((value) => value);
			}), tap((isValid) => {
				this.#validating.set(false);
				if (!isValid) this.navigateToTabWithErrors();
			}));
		}));
	}
	activateFirstTab() {
		const firstTab = this.#steps().find((item) => !item.isSkipped);
		if (firstTab) {
			firstTab.instantiateLazy = false;
			this.#activeTabStep.set(firstTab);
			this.activeTabChange.emit(firstTab);
		}
	}
	navigateToTabWithErrors() {
		if (!this.pagesContainers) return;
		const activeStepIndex = this.tabs.indexOf(this.#activeTabStep());
		if (activeStepIndex !== -1 && this.errorIconVisibleList[activeStepIndex]) return;
		const firstStepWithErrorsIndex = this.errorIconVisibleList.findIndex((value) => value);
		if (firstStepWithErrorsIndex === -1) return;
		const firstStepWithErrors = this.tabs[firstStepWithErrorsIndex];
		const firstPageWithErrorsIndex = this.pagesContainers.toArray().findIndex((item) => item.step === firstStepWithErrors);
		if (firstPageWithErrorsIndex !== -1) {
			this.tabLinks.toArray()[firstPageWithErrorsIndex].activate();
			this.activeTabChange.emit(firstStepWithErrors);
		}
	}
	activateStep(result) {
		this.unsubscribeRetry();
		const pendingPage = this.pagesContainers.find((item) => item.step === result.pendingStep);
		if (pendingPage) {
			if (result.error) this.retrySubscription = pendingPage.onRetry.pipe(take(1)).subscribe((step) => this.retryStepTransition(step));
			pendingPage.onActivate(result.error, result.stepModelChanges, result.recreateComponent);
			this.cdr.detectChanges();
		}
	}
	validateStep(step) {
		if (this.disableTabsContent || !step) return of(true);
		const pageToValidate = this.pagesContainers.find((item) => item.step === step);
		if (pageToValidate) {
			const pageIndex = this.tabs.indexOf(step);
			const validate$ = pageToValidate.onCommit().pipe(shareReplay(1));
			this.stepsValidationMap.set(step, validate$);
			this.#validating.set(true);
			return validate$.pipe(tap((success) => {
				this.#errorIconVisibleList.update((list) => Object.assign([...list], { [pageIndex]: !success }));
				this.#validating.set(false);
			}));
		}
		return of(true);
	}
	onStepsOrModelChange() {
		if (!this.#activeTabStep() || !this.model) return;
		this.awaitingActivePageOnLoad$.next(this.#activeTabStep());
	}
	unsubscribeRetry() {
		if (this.retrySubscription && !this.retrySubscription.closed) this.retrySubscription.unsubscribe();
	}
	retryStepTransition(step) {
		this.awaitingActivePageOnLoad$.next(step);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: TabsComponent,
			deps: [
				{ token: WorkflowModelManager },
				{ token: RelevanceService },
				{ token: ChangeDetectorRef },
				{ token: WorkflowStrings },
				{ token: WorkflowConfigurationService },
				{
					token: ZoomLevelService,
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
			type: TabsComponent,
			isStandalone: false,
			selector: "appfx-tabs",
			inputs: {
				disableTabsContent: "disableTabsContent",
				tabLayout: "tabLayout",
				showLoadingIndicator: "showLoadingIndicator",
				autoCollapseTabLinks: "autoCollapseTabLinks",
				showTabLinks: "showTabLinks",
				loading: "loading",
				tabs: "tabs",
				model: "model"
			},
			outputs: {
				onModelChange: "onModelChange",
				tabLinksOpenedChange: "tabLinksOpenedChange",
				activeTabChange: "activeTabChange"
			},
			host: { properties: { "class.loading": "this.busy" } },
			providers: [RelevanceService, WorkflowModelManager],
			viewQueries: [{
				propertyName: "pagesContainers",
				predicate: StepContainer,
				descendants: true
			}, {
				propertyName: "tabLinks",
				predicate: ClrTabLink,
				descendants: true
			}],
			usesOnChanges: true,
			ngImport: i0,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n\n<div\n  class=\"appfx-tabs\"\n  [class.div-disabled]=\"isLoading\"\n  [ngClass]=\"tabLayout\"\n  [class.show-tab-nav]=\"showTabNav\"\n  [class.show-tab-content]=\"!tabLinksOpened\"\n>\n  <appfx-tab-links\n    #appfxTabLinks\n    *ngIf=\"showAppfxTabLinks\"\n    [(opened)]=\"tabLinksOpened\"\n    (openedChange)=\"tabLinksOpenedChange.emit($event)\"\n    [title]=\"activeTabStep.title\"\n  >\n  </appfx-tab-links>\n  <appfx-spinner\n    *ngIf=\"showLoadingIndicator && isLoading\"\n    [message]=\"workflowStrings.loading\"\n    [isModal]=\"false\"\n  ></appfx-spinner>\n  <clr-tabs\n    *ngIf=\"tabs.length\"\n    [clrLayout]=\"clrTabsLayout\"\n    appfxOverflowTabs\n    [ngClass]=\"{\n      'appfx-secondary-tabs': isSecondaryLayout,\n    }\"\n  >\n    <ng-container *ngFor=\"let step of tabsInternal; let stepIndex = index\">\n      <clr-tab\n        *ngIf=\"!step.isSkipped\"\n        appfxIfTabActive\n        [activeClass]=\"'activeTab'\"\n        [activateTab]=\"isTabActive(step)\"\n        (appfxIfTabActiveChange)=\"onStepActiveChange(step, $event)\"\n      >\n        <button\n          clrTabLink\n          [renderAsButton]=\"isSecondaryLayout\"\n          [ngClass]=\"{\n            'btn-primary': isSecondaryLayout && isTabActive(step),\n            'btn-sm appfx-tab-button': isSecondaryLayout,\n          }\"\n        >\n          {{ step.title }}\n          <clr-icon\n            *ngIf=\"errorIconVisibleList[stepIndex]\"\n            class=\"alert-icon\"\n            shape=\"exclamation-circle\"\n            status=\"danger\"\n            size=\"md\"\n          >\n          </clr-icon>\n        </button>\n        <clr-tab-content>\n          <appfx-step-container\n            [step]=\"step\"\n            [class.div-disabled]=\"disableTabsContent\"\n            class=\"content-container clr-flex-column\"\n          >\n          </appfx-step-container>\n        </clr-tab-content>\n      </clr-tab>\n    </ng-container>\n  </clr-tabs>\n</div>\n",
			styles: [".div-disabled{left:0;top:0;z-index:10;pointer-events:none;opacity:.5}:host{min-height:inherit;display:block}:host.loading{position:relative}:host ::ng-deep .tab-content{width:100%}:host ::ng-deep clr-tabs.appfx-secondary-tabs>ul.nav{gap:0;box-shadow:none}:host ::ng-deep clr-tabs.appfx-secondary-tabs>ul.nav li[role=presentation]:not(:first-of-type) button{border-top-left-radius:0;border-bottom-left-radius:0}:host ::ng-deep clr-tabs.appfx-secondary-tabs>ul.nav li[role=presentation]:not(:last-of-type) button{border-top-right-radius:0;border-bottom-right-radius:0}:host ::ng-deep clr-tabs.appfx-secondary-tabs>ul.nav [role=tab]{margin-left:0;margin-right:0}:host .appfx-tabs.show-tab-nav ::ng-deep .nav{display:flex}:host .appfx-tabs:not(.show-tab-nav) ::ng-deep .nav{display:none}:host .appfx-tabs appfx-step-container.content-container{width:100%}:host .appfx-tabs clr-tabs.tabs-vertical ::ng-deep>ul.nav button{white-space:normal;height:auto;line-height:1.2rem;min-height:1.8rem;border:none!important}\n", ":host .appfx-tabs.show-tab-content ::ng-deep .tab-content{display:flex}:host .appfx-tabs:not(.show-tab-content) ::ng-deep .tab-content{display:none}\n"],
			dependencies: [
				{
					kind: "component",
					type: i1.StepContainerComponent,
					selector: "appfx-step-container",
					inputs: ["step", "description"],
					outputs: ["onRetry"]
				},
				{
					kind: "component",
					type: i1.SpinnerComponent,
					selector: "appfx-spinner",
					inputs: [
						"message",
						"politeness",
						"isModal",
						"progressDetails",
						"showActionButton",
						"actionButtonLabel"
					],
					outputs: ["actionClick"]
				},
				{
					kind: "directive",
					type: i2.OverflowClrTabsDirective,
					selector: "clr-tabs [appfxOverflowTabs]"
				},
				{
					kind: "component",
					type: i3.ClrTabContent,
					selector: "clr-tab-content",
					inputs: ["id"]
				},
				{
					kind: "component",
					type: i3.ClrTab,
					selector: "clr-tab"
				},
				{
					kind: "component",
					type: i3.ClrTabs,
					selector: "clr-tabs",
					inputs: ["clrLayout"]
				},
				{
					kind: "directive",
					type: i3.ClrTabLink,
					selector: "[clrTabLink]",
					inputs: ["id", "clrTabLinkInOverflow"]
				},
				{
					kind: "component",
					type: i1$1.ClrIcon,
					selector: "clr-icon",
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
					kind: "directive",
					type: i5.NgClass,
					selector: "[ngClass]",
					inputs: ["class", "ngClass"]
				},
				{
					kind: "directive",
					type: i5.NgForOf,
					selector: "[ngFor][ngForOf]",
					inputs: [
						"ngForOf",
						"ngForTrackBy",
						"ngForTemplate"
					]
				},
				{
					kind: "directive",
					type: i5.NgIf,
					selector: "[ngIf]",
					inputs: [
						"ngIf",
						"ngIfThen",
						"ngIfElse"
					]
				},
				{
					kind: "component",
					type: TabLinksComponent,
					selector: "appfx-tab-links",
					inputs: ["opened", "title"],
					outputs: ["openedChange"]
				},
				{
					kind: "directive",
					type: IfTabActiveDirective,
					selector: "[appfxIfTabActive]",
					inputs: ["activeClass", "activateTab"],
					outputs: ["appfxIfTabActiveChange"]
				},
				{
					kind: "directive",
					type: RenderAsButtonDirective,
					selector: "[renderAsButton]",
					inputs: ["renderAsButton"]
				}
			],
			changeDetection: i0.ChangeDetectionStrategy.Eager
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: TabsComponent,
	decorators: [{
		type: Component,
		args: [{
			selector: "appfx-tabs",
			changeDetection: ChangeDetectionStrategy.Eager,
			standalone: false,
			providers: [RelevanceService, WorkflowModelManager],
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n\n<div\n  class=\"appfx-tabs\"\n  [class.div-disabled]=\"isLoading\"\n  [ngClass]=\"tabLayout\"\n  [class.show-tab-nav]=\"showTabNav\"\n  [class.show-tab-content]=\"!tabLinksOpened\"\n>\n  <appfx-tab-links\n    #appfxTabLinks\n    *ngIf=\"showAppfxTabLinks\"\n    [(opened)]=\"tabLinksOpened\"\n    (openedChange)=\"tabLinksOpenedChange.emit($event)\"\n    [title]=\"activeTabStep.title\"\n  >\n  </appfx-tab-links>\n  <appfx-spinner\n    *ngIf=\"showLoadingIndicator && isLoading\"\n    [message]=\"workflowStrings.loading\"\n    [isModal]=\"false\"\n  ></appfx-spinner>\n  <clr-tabs\n    *ngIf=\"tabs.length\"\n    [clrLayout]=\"clrTabsLayout\"\n    appfxOverflowTabs\n    [ngClass]=\"{\n      'appfx-secondary-tabs': isSecondaryLayout,\n    }\"\n  >\n    <ng-container *ngFor=\"let step of tabsInternal; let stepIndex = index\">\n      <clr-tab\n        *ngIf=\"!step.isSkipped\"\n        appfxIfTabActive\n        [activeClass]=\"'activeTab'\"\n        [activateTab]=\"isTabActive(step)\"\n        (appfxIfTabActiveChange)=\"onStepActiveChange(step, $event)\"\n      >\n        <button\n          clrTabLink\n          [renderAsButton]=\"isSecondaryLayout\"\n          [ngClass]=\"{\n            'btn-primary': isSecondaryLayout && isTabActive(step),\n            'btn-sm appfx-tab-button': isSecondaryLayout,\n          }\"\n        >\n          {{ step.title }}\n          <clr-icon\n            *ngIf=\"errorIconVisibleList[stepIndex]\"\n            class=\"alert-icon\"\n            shape=\"exclamation-circle\"\n            status=\"danger\"\n            size=\"md\"\n          >\n          </clr-icon>\n        </button>\n        <clr-tab-content>\n          <appfx-step-container\n            [step]=\"step\"\n            [class.div-disabled]=\"disableTabsContent\"\n            class=\"content-container clr-flex-column\"\n          >\n          </appfx-step-container>\n        </clr-tab-content>\n      </clr-tab>\n    </ng-container>\n  </clr-tabs>\n</div>\n",
			styles: [".div-disabled{left:0;top:0;z-index:10;pointer-events:none;opacity:.5}:host{min-height:inherit;display:block}:host.loading{position:relative}:host ::ng-deep .tab-content{width:100%}:host ::ng-deep clr-tabs.appfx-secondary-tabs>ul.nav{gap:0;box-shadow:none}:host ::ng-deep clr-tabs.appfx-secondary-tabs>ul.nav li[role=presentation]:not(:first-of-type) button{border-top-left-radius:0;border-bottom-left-radius:0}:host ::ng-deep clr-tabs.appfx-secondary-tabs>ul.nav li[role=presentation]:not(:last-of-type) button{border-top-right-radius:0;border-bottom-right-radius:0}:host ::ng-deep clr-tabs.appfx-secondary-tabs>ul.nav [role=tab]{margin-left:0;margin-right:0}:host .appfx-tabs.show-tab-nav ::ng-deep .nav{display:flex}:host .appfx-tabs:not(.show-tab-nav) ::ng-deep .nav{display:none}:host .appfx-tabs appfx-step-container.content-container{width:100%}:host .appfx-tabs clr-tabs.tabs-vertical ::ng-deep>ul.nav button{white-space:normal;height:auto;line-height:1.2rem;min-height:1.8rem;border:none!important}\n", ":host .appfx-tabs.show-tab-content ::ng-deep .tab-content{display:flex}:host .appfx-tabs:not(.show-tab-content) ::ng-deep .tab-content{display:none}\n"]
		}]
	}],
	ctorParameters: () => [
		{ type: WorkflowModelManager },
		{ type: RelevanceService },
		{ type: ChangeDetectorRef },
		{ type: WorkflowStrings },
		{ type: WorkflowConfigurationService },
		{
			type: ZoomLevelService,
			decorators: [{ type: Optional }]
		}
	],
	propDecorators: {
		disableTabsContent: [{ type: Input }],
		tabLayout: [{ type: Input }],
		showLoadingIndicator: [{ type: Input }],
		autoCollapseTabLinks: [{ type: Input }],
		showTabLinks: [{ type: Input }],
		onModelChange: [{ type: Output }],
		tabLinksOpenedChange: [{ type: Output }],
		activeTabChange: [{ type: Output }],
		pagesContainers: [{
			type: ViewChildren,
			args: [StepContainer]
		}],
		tabLinks: [{
			type: ViewChildren,
			args: [ClrTabLink]
		}],
		loading: [{ type: Input }],
		tabs: [{ type: Input }],
		model: [{ type: Input }],
		busy: [{
			type: HostBinding,
			args: ["class.loading"]
		}]
	}
});
const components = [
	TabsComponent,
	TabLinksComponent,
	IfTabActiveDirective
];
const clarityDependencies = [ClrTabsModule, ClrIcon];
const appfxDependencies = [AppfxWorkflowCoreModule, AppfxA11yModule];
var AppfxTabsModule = class AppfxTabsModule {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: AppfxTabsModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: AppfxTabsModule,
			declarations: [
				TabsComponent,
				TabLinksComponent,
				IfTabActiveDirective,
				RenderAsButtonDirective
			],
			imports: [
				AppfxWorkflowCoreModule,
				AppfxA11yModule,
				ClrTabsModule,
				ClrIcon,
				CommonModule,
				FormsModule,
				ReactiveFormsModule
			],
			exports: [
				TabsComponent,
				TabLinksComponent,
				IfTabActiveDirective
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: AppfxTabsModule,
			imports: [
				appfxDependencies,
				clarityDependencies,
				CommonModule,
				FormsModule,
				ReactiveFormsModule
			]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: AppfxTabsModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				...appfxDependencies,
				...clarityDependencies,
				CommonModule,
				FormsModule,
				ReactiveFormsModule
			],
			declarations: [...components, RenderAsButtonDirective],
			exports: [...components]
		}]
	}]
});
export { TabsComponent as AppfxTabsComponent, TabsComponent, AppfxTabsModule, IfTabActiveDirective, TabLinksComponent };

//# sourceMappingURL=clr-addons-tabs.mjs.map