import * as i0 from "@angular/core";
import { ApplicationRef, ChangeDetectionStrategy, Component, DOCUMENT, Directive, ElementRef, EnvironmentInjector, HostBinding, HostListener, Inject, Injectable, Injector, Input, NgModule, PLATFORM_ID, Renderer2, computed, createComponent, effect, linkedSignal, signal } from "@angular/core";
import { ClrCommonStringsService, ClrStandaloneCdkTrapFocus, LARGE_BREAKPOINT } from "@clr/angular/utils";
import { ReplaySubject, Subject } from "rxjs";
import { CommonModule, isPlatformBrowser } from "@angular/common";
import { ClarityIcons, ClrIcon, timesIcon } from "@clr/angular/icon";
import { filter } from "rxjs/operators";
import { RouterLinkActive } from "@angular/router";
import { ClrDropdownModule } from "@clr/angular/popover/dropdown";
var ResponsiveNavCodes = class {
	static {
		this.NAV_LEVEL_1 = 1;
	}
	static {
		this.NAV_LEVEL_2 = 2;
	}
	static {
		this.NAV_CLOSE_ALL = "NAV_CLOSE_ALL";
	}
	static {
		this.NAV_OPEN = "NAV_OPEN";
	}
	static {
		this.NAV_CLOSE = "NAV_CLOSE";
	}
	static {
		this.NAV_TOGGLE = "NAV_TOGGLE";
	}
	static {
		this.NAV_CLASS_HAMBURGER_MENU = "open-hamburger-menu";
	}
	static {
		this.NAV_CLASS_OVERFLOW_MENU = "open-overflow-menu";
	}
	static {
		this.NAV_CLASS_TRIGGER_1 = "header-hamburger-trigger";
	}
	static {
		this.NAV_CLASS_TRIGGER_2 = "header-overflow-trigger";
	}
	static {
		this.NAV_CLASS_LEVEL_1 = "clr-nav-level-1";
	}
	static {
		this.NAV_CLASS_LEVEL_2 = "clr-nav-level-2";
	}
};
var ResponsiveNavControlMessage = class {
	constructor(_controlCode, _navLevel) {
		this._controlCode = _controlCode;
		this._navLevel = _navLevel;
	}
	get controlCode() {
		return this._controlCode;
	}
	get navLevel() {
		return this._navLevel;
	}
};
var ResponsiveNavigationService = class ResponsiveNavigationService {
	constructor() {
		this._responsiveNavList = signal([], {
			...ngDevMode ? { debugName: "_responsiveNavList" } : /* istanbul ignore next */ {},
			equal: () => false
		});
		this._openNavLevel = signal(null, ...ngDevMode ? [{ debugName: "_openNavLevel" }] : /* istanbul ignore next */ []);
		this.registerNavSubject = new ReplaySubject();
		this.controlNavSubject = new Subject();
		this.closeAllNavs();
	}
	get responsiveNavList() {
		return this._responsiveNavList();
	}
	set responsiveNavList(value) {
		this._responsiveNavList.set(value);
	}
	get openNavLevel() {
		return this._openNavLevel.asReadonly();
	}
	get registeredNavs() {
		return this.registerNavSubject.asObservable();
	}
	get navControl() {
		return this.controlNavSubject.asObservable();
	}
	registerNav(navLevel) {
		if (!navLevel || this.isNavRegistered(navLevel)) return;
		const navList = this.responsiveNavList;
		navList.push(navLevel);
		if (navList.length > 2) console.error("More than 2 Nav Levels detected.");
		this._responsiveNavList.set(navList);
		this.registerNavSubject.next(navList);
	}
	isNavRegistered(navLevel) {
		if (this.responsiveNavList.indexOf(navLevel) > -1) {
			console.error("Multiple clr-nav-level " + navLevel + " attributes found. Please make sure that only one exists");
			return true;
		}
		return false;
	}
	unregisterNav(navLevel) {
		const index = this.responsiveNavList.indexOf(navLevel);
		if (index > -1) {
			const navList = this.responsiveNavList;
			navList.splice(index, 1);
			this._responsiveNavList.set(navList);
			this.registerNavSubject.next(navList);
		}
	}
	sendControlMessage(controlCode, navLevel) {
		this._openNavLevel.update((openNavLevel) => {
			switch (controlCode) {
				case ResponsiveNavCodes.NAV_OPEN: return navLevel;
				case ResponsiveNavCodes.NAV_CLOSE: return openNavLevel === navLevel ? null : openNavLevel;
				case ResponsiveNavCodes.NAV_CLOSE_ALL: return null;
				default: return openNavLevel;
			}
		});
		this.controlNavSubject.next(new ResponsiveNavControlMessage(controlCode, navLevel));
	}
	closeAllNavs() {
		this.sendControlMessage(ResponsiveNavCodes.NAV_CLOSE_ALL, -999);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ResponsiveNavigationService,
			deps: [],
			target: i0.ɵɵFactoryTarget.Injectable
		});
	}
	static {
		this.ɵprov = i0.ɵɵngDeclareInjectable({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ResponsiveNavigationService,
			providedIn: "root"
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ResponsiveNavigationService,
	decorators: [{
		type: Injectable,
		args: [{ providedIn: "root" }]
	}],
	ctorParameters: () => []
});
var ClrHeader = class ClrHeader {
	constructor(responsiveNavService, commonStrings) {
		this.responsiveNavService = responsiveNavService;
		this.commonStrings = commonStrings;
		this.role = "banner";
		this.responsiveNavCodes = ResponsiveNavCodes;
		this.navTriggers = linkedSignal(() => getNavTriggers(this.responsiveNavService.responsiveNavList), ...ngDevMode ? [{ debugName: "navTriggers" }] : /* istanbul ignore next */ []);
	}
	get openNavLevel() {
		return this.responsiveNavService.openNavLevel();
	}
	get isNavLevel1OnPage() {
		return this.navTriggers().level1;
	}
	set isNavLevel1OnPage(value) {
		this.navTriggers.update((triggers) => ({
			...triggers,
			level1: value
		}));
	}
	get isNavLevel2OnPage() {
		return this.navTriggers().level2;
	}
	set isNavLevel2OnPage(value) {
		this.navTriggers.update((triggers) => ({
			...triggers,
			level2: value
		}));
	}
	get responsiveNavCommonString() {
		const myCommonStrings = this.commonStrings.keys;
		if (this.openNavLevel !== this.responsiveNavCodes.NAV_LEVEL_1) return myCommonStrings.responsiveNavToggleOpen;
		else return myCommonStrings.responsiveNavToggleClose;
	}
	get responsiveOverflowCommonString() {
		const myCommonStrings = this.commonStrings.keys;
		if (this.openNavLevel !== this.responsiveNavCodes.NAV_LEVEL_2) return myCommonStrings.responsiveNavOverflowOpen;
		else return myCommonStrings.responsiveNavOverflowClose;
	}
	resetNavTriggers() {
		this.navTriggers.set({
			level1: false,
			level2: false
		});
	}
	initializeNavTriggers(navList) {
		if (navList.length > 2) console.error("More than 2 Nav Levels detected.");
		this.navTriggers.set(getNavTriggers(navList));
	}
	closeOpenNav() {
		this.responsiveNavService.closeAllNavs();
	}
	openNav(navLevel) {
		this.responsiveNavService.sendControlMessage(ResponsiveNavCodes.NAV_OPEN, navLevel);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrHeader,
			deps: [{ token: ResponsiveNavigationService }, { token: ClrCommonStringsService }],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrHeader,
			isStandalone: false,
			selector: "clr-header",
			inputs: { role: "role" },
			host: { properties: {
				"class.header": "true",
				"attr.role": "this.role"
			} },
			ngImport: i0,
			template: `
    @if (isNavLevel1OnPage) {
      <button
        type="button"
        class="header-hamburger-trigger"
        [attr.aria-label]="responsiveNavCommonString"
        (click)="openNav(responsiveNavCodes.NAV_LEVEL_1)"
      >
        <span></span>
      </button>
    }
    <ng-content></ng-content>
    @if (isNavLevel2OnPage) {
      <button
        type="button"
        class="header-overflow-trigger"
        [attr.aria-label]="responsiveOverflowCommonString"
        (click)="openNav(responsiveNavCodes.NAV_LEVEL_2)"
      >
        <span></span>
      </button>
    }
    <div class="header-backdrop" (click)="closeOpenNav()"></div>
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
	type: ClrHeader,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-header",
			template: `
    @if (isNavLevel1OnPage) {
      <button
        type="button"
        class="header-hamburger-trigger"
        [attr.aria-label]="responsiveNavCommonString"
        (click)="openNav(responsiveNavCodes.NAV_LEVEL_1)"
      >
        <span></span>
      </button>
    }
    <ng-content></ng-content>
    @if (isNavLevel2OnPage) {
      <button
        type="button"
        class="header-overflow-trigger"
        [attr.aria-label]="responsiveOverflowCommonString"
        (click)="openNav(responsiveNavCodes.NAV_LEVEL_2)"
      >
        <span></span>
      </button>
    }
    <div class="header-backdrop" (click)="closeOpenNav()"></div>
  `,
			host: { "[class.header]": "true" },
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	ctorParameters: () => [{ type: ResponsiveNavigationService }, { type: ClrCommonStringsService }],
	propDecorators: { role: [{ type: Input }, {
		type: HostBinding,
		args: ["attr.role"]
	}] }
});
function getNavTriggers(navList) {
	if (navList.length > 2) return {
		level1: false,
		level2: false
	};
	return {
		level1: navList.includes(ResponsiveNavCodes.NAV_LEVEL_1),
		level2: navList.includes(ResponsiveNavCodes.NAV_LEVEL_2)
	};
}
var ClrNavLevel = class ClrNavLevel {
	constructor(platformId, cdkTrapFocus, responsiveNavService, elementRef, renderer, injector, environmentInjector, commonStrings, appRef) {
		this.cdkTrapFocus = cdkTrapFocus;
		this.responsiveNavService = responsiveNavService;
		this.elementRef = elementRef;
		this.renderer = renderer;
		this.injector = injector;
		this.environmentInjector = environmentInjector;
		this.commonStrings = commonStrings;
		this.appRef = appRef;
		this._isOpen = false;
		this.closeLabelInput = signal(void 0, ...ngDevMode ? [{ debugName: "closeLabelInput" }] : /* istanbul ignore next */ []);
		this._closeButtonAriaLabel = computed(() => this.closeLabelInput() || (this._level === ResponsiveNavCodes.NAV_LEVEL_1 ? this.commonStrings.keys.responsiveNavToggleClose : this.commonStrings.keys.responsiveNavOverflowClose), ...ngDevMode ? [{ debugName: "_closeButtonAriaLabel" }] : /* istanbul ignore next */ []);
		if (isPlatformBrowser(platformId)) this._document = injector.get(DOCUMENT);
		this._subscription = responsiveNavService.navControl.pipe(filter((x) => x.navLevel === this.level), filter(({ controlCode }) => controlCode === ResponsiveNavCodes.NAV_OPEN && !this.isOpen || controlCode === ResponsiveNavCodes.NAV_CLOSE && this.isOpen)).subscribe(({ controlCode }) => {
			if (controlCode === ResponsiveNavCodes.NAV_OPEN) {
				this.open();
				return;
			}
			this.close();
		});
		this._subscription.add(responsiveNavService.navControl.pipe(filter(({ controlCode }) => controlCode === ResponsiveNavCodes.NAV_CLOSE_ALL)).subscribe(() => this.close()));
	}
	get closeButtonAriaLabel() {
		return this._closeButtonAriaLabel();
	}
	set closeButtonAriaLabel(value) {
		this.closeLabelInput.set(value);
	}
	get level() {
		return this._level;
	}
	get responsiveNavCodes() {
		return ResponsiveNavCodes;
	}
	get isOpen() {
		return this._isOpen;
	}
	ngOnInit() {
		this.cdkTrapFocus.enabled = false;
		if (this.level !== ResponsiveNavCodes.NAV_LEVEL_1 && this.level !== ResponsiveNavCodes.NAV_LEVEL_2) {
			console.error("Nav Level can only be 1 or 2");
			return;
		}
		this.responsiveNavService.registerNav(this.level);
		this.addNavClass(this.level);
	}
	ngAfterViewInit() {
		const closeButton = this.createCloseButton();
		this.renderer.listen(closeButton, "click", this.close.bind(this));
		this.renderer.insertBefore(this.elementRef.nativeElement, closeButton, this.elementRef.nativeElement.firstChild);
		if (this._document.body.clientWidth < LARGE_BREAKPOINT) this.close();
	}
	ngOnDestroy() {
		if (this.isOpen) this.close();
		this.responsiveNavService.unregisterNav(this.level);
		this._subscription.unsubscribe();
		this.closeIcon?.destroy();
	}
	onResize(event) {
		if (event.target.innerWidth < LARGE_BREAKPOINT && this.isOpen) {
			this.close();
			return;
		}
		this.showNavigation();
	}
	onMouseClick(target) {
		let current = target;
		const navHost = this.elementRef.nativeElement;
		while (current) {
			if (current === navHost) return;
			else if (current.classList.contains("nav-link") && this._document.body.clientWidth < LARGE_BREAKPOINT) {
				this.close();
				return;
			}
			current = current.parentNode;
		}
	}
	addNavClass(level) {
		const navHostClassList = this.elementRef.nativeElement.classList;
		if (level === ResponsiveNavCodes.NAV_LEVEL_1) navHostClassList.add(ResponsiveNavCodes.NAV_CLASS_LEVEL_1);
		else if (level === ResponsiveNavCodes.NAV_LEVEL_2) navHostClassList.add(ResponsiveNavCodes.NAV_CLASS_LEVEL_2);
	}
	open() {
		this._isOpen = true;
		this.showNavigation();
		this.cdkTrapFocus.enabled = true;
		this.showCloseButton();
		this.responsiveNavService.sendControlMessage(ResponsiveNavCodes.NAV_OPEN, this.level);
	}
	close() {
		this._isOpen = false;
		this.hideNavigation();
		this.cdkTrapFocus.enabled = false;
		this.hideCloseButton();
		this.responsiveNavService.sendControlMessage(ResponsiveNavCodes.NAV_CLOSE, this.level);
	}
	hideNavigation() {
		this.renderer.setAttribute(this.elementRef.nativeElement, "aria-hidden", "true");
		this.renderer.setAttribute(this.elementRef.nativeElement, "hidden", "true");
	}
	showNavigation() {
		this.renderer.setAttribute(this.elementRef.nativeElement, "aria-hidden", "false");
		this.renderer.removeAttribute(this.elementRef.nativeElement, "hidden");
	}
	hideCloseButton() {
		this.renderer.setAttribute(this.elementRef.nativeElement, "aria-hidden", "true");
		this.renderer.setAttribute(this.elementRef.nativeElement.querySelector(".clr-nav-close"), "hidden", "true");
	}
	showCloseButton() {
		this.renderer.setAttribute(this.elementRef.nativeElement.querySelector(".clr-nav-close"), "aria-hidden", "false");
		this.renderer.removeAttribute(this.elementRef.nativeElement.querySelector(".clr-nav-close"), "hidden");
	}
	createCloseButton() {
		ClarityIcons.addIcons(timesIcon);
		const closeButton = this._document.createElement("button");
		effect(() => this.renderer.setAttribute(closeButton, "aria-label", this._closeButtonAriaLabel()), { injector: this.injector });
		closeButton.setAttribute("aria-hidden", "true");
		closeButton.setAttribute("hidden", "true");
		closeButton.className = "clr-nav-close";
		this.closeIcon = createComponent(ClrIcon, {
			hostElement: this._document.createElement("clr-icon"),
			environmentInjector: this.environmentInjector,
			elementInjector: this.injector
		});
		this.closeIcon.instance.shape = "times";
		this.closeIcon.instance.size = "32";
		this.appRef.attachView(this.closeIcon.hostView);
		closeButton.appendChild(this.closeIcon.location.nativeElement);
		return closeButton;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrNavLevel,
			deps: [
				{ token: PLATFORM_ID },
				{ token: ClrStandaloneCdkTrapFocus },
				{ token: ResponsiveNavigationService },
				{ token: ElementRef },
				{ token: Renderer2 },
				{ token: Injector },
				{ token: EnvironmentInjector },
				{ token: ClrCommonStringsService },
				{ token: ApplicationRef }
			],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrNavLevel,
			isStandalone: false,
			selector: "[clr-nav-level]",
			inputs: {
				_level: ["clr-nav-level", "_level"],
				closeButtonAriaLabel: ["closeAriaLabel", "closeButtonAriaLabel"]
			},
			host: { listeners: {
				"window:resize": "onResize($event)",
				"click": "onMouseClick($event.target)"
			} },
			hostDirectives: [{ directive: ClrStandaloneCdkTrapFocus }],
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrNavLevel,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clr-nav-level]",
			hostDirectives: [ClrStandaloneCdkTrapFocus],
			standalone: false
		}]
	}],
	ctorParameters: () => [
		{
			type: void 0,
			decorators: [{
				type: Inject,
				args: [PLATFORM_ID]
			}]
		},
		{ type: ClrStandaloneCdkTrapFocus },
		{ type: ResponsiveNavigationService },
		{ type: ElementRef },
		{ type: Renderer2 },
		{ type: Injector },
		{ type: EnvironmentInjector },
		{ type: ClrCommonStringsService },
		{ type: ApplicationRef }
	],
	propDecorators: {
		_level: [{
			type: Input,
			args: ["clr-nav-level"]
		}],
		closeButtonAriaLabel: [{
			type: Input,
			args: ["closeAriaLabel"]
		}],
		onResize: [{
			type: HostListener,
			args: ["window:resize", ["$event"]]
		}],
		onMouseClick: [{
			type: HostListener,
			args: ["click", ["$event.target"]]
		}]
	}
});
var ClrAriaCurrentLink = class ClrAriaCurrentLink {
	constructor(rla) {
		this.rla = rla;
	}
	ngOnInit() {
		this.subscription = this.rla.isActiveChange.subscribe((isActive) => {
			this.ariaCurrent = isActive ? "page" : void 0;
		});
	}
	ngOnDestroy() {
		this.subscription.unsubscribe();
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrAriaCurrentLink,
			deps: [{ token: RouterLinkActive }],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrAriaCurrentLink,
			isStandalone: false,
			selector: "[clrAriaCurrentLink]",
			host: { properties: { "attr.aria-current": "ariaCurrent" } },
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrAriaCurrentLink,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrAriaCurrentLink]",
			host: { "[attr.aria-current]": "ariaCurrent" },
			standalone: false
		}]
	}],
	ctorParameters: () => [{ type: RouterLinkActive }]
});
const CLR_NAVIGATION_DIRECTIVES = [
	ClrHeader,
	ClrNavLevel,
	ClrAriaCurrentLink
];
var ClrNavigationModule = class ClrNavigationModule {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrNavigationModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrNavigationModule,
			declarations: [
				ClrHeader,
				ClrNavLevel,
				ClrAriaCurrentLink
			],
			imports: [
				CommonModule,
				ClrIcon,
				ClrDropdownModule
			],
			exports: [
				ClrHeader,
				ClrNavLevel,
				ClrAriaCurrentLink
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrNavigationModule,
			imports: [
				CommonModule,
				ClrIcon,
				ClrDropdownModule
			]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrNavigationModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				ClrIcon,
				ClrDropdownModule
			],
			declarations: [CLR_NAVIGATION_DIRECTIVES],
			exports: [CLR_NAVIGATION_DIRECTIVES]
		}]
	}]
});
export { CLR_NAVIGATION_DIRECTIVES, ClrAriaCurrentLink, ClrHeader, ClrNavLevel, ClrNavigationModule, ResponsiveNavCodes, ResponsiveNavControlMessage, ResponsiveNavigationService };

//# sourceMappingURL=clr-angular-layout-nav.mjs.map