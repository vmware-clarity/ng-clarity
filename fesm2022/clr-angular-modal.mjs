import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, ContentChild, Directive, ElementRef, EventEmitter, HostBinding, HostListener, Inject, Injectable, Injector, Input, NgModule, NgZone, Output, PLATFORM_ID, Renderer2, ViewChild, afterNextRender, inject, signal } from "@angular/core";
import * as i2 from "@clr/angular/utils";
import { CdkTrapFocusModule, ClrCommonStringsService, Keys, ScrollingService, noopAnimations, uniqueIdFactory } from "@clr/angular/utils";
import * as i1 from "@angular/common";
import { CommonModule, isPlatformBrowser } from "@angular/common";
import * as i3 from "@clr/angular/icon";
import { ClarityIcons, ClrIcon, pinIcon, unpinIcon, windowCloseIcon } from "@clr/angular/icon";
var ClrModalConfigurationService = class ClrModalConfigurationService {
	constructor() {
		this.fadeMoveState = signal("fadeDown", ...ngDevMode ? [{ debugName: "fadeMoveState" }] : /* istanbul ignore next */ []);
		this.backdropState = signal(true, ...ngDevMode ? [{ debugName: "backdropState" }] : /* istanbul ignore next */ []);
	}
	get fadeMove() {
		return this.fadeMoveState();
	}
	set fadeMove(fadeMove) {
		this.fadeMoveState.set(fadeMove);
	}
	get backdrop() {
		return this.backdropState();
	}
	set backdrop(backdrop) {
		this.backdropState.set(backdrop);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrModalConfigurationService,
			deps: [],
			target: i0.ɵɵFactoryTarget.Injectable
		});
	}
	static {
		this.ɵprov = i0.ɵɵngDeclareInjectable({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrModalConfigurationService,
			providedIn: "root"
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrModalConfigurationService,
	decorators: [{
		type: Injectable,
		args: [{ providedIn: "root" }]
	}]
});
var ModalStackService = class ModalStackService {
	constructor(platformId) {
		this.platformId = platformId;
		this.modalStack = [];
		this.keyUpEventListener = this.onKeyUp.bind(this);
	}
	ngOnDestroy() {
		this.modalStack.length = 0;
		if (isPlatformBrowser(this.platformId)) document.body.removeEventListener("keyup", this.keyUpEventListener);
	}
	trackModalOpen(openedModal) {
		if (this.modalStack.includes(openedModal) === false) this.modalStack.unshift(openedModal);
		if (isPlatformBrowser(this.platformId)) document.body.addEventListener("keyup", this.keyUpEventListener);
	}
	trackModalClose(closedModal) {
		const closedModalIndex = this.modalStack.indexOf(closedModal);
		if (closedModalIndex > -1) this.modalStack.splice(closedModalIndex, 1);
		if (this.modalStack.length === 0 && isPlatformBrowser(this.platformId)) document.body.removeEventListener("keyup", this.keyUpEventListener);
	}
	onKeyUp(event) {
		if (this.modalStack.length && event.key === Keys.Escape) {
			document.activeElement.blur();
			this.modalStack[0].close();
		}
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ModalStackService,
			deps: [{ token: PLATFORM_ID }],
			target: i0.ɵɵFactoryTarget.Injectable
		});
	}
	static {
		this.ɵprov = i0.ɵɵngDeclareInjectable({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ModalStackService,
			providedIn: "root"
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ModalStackService,
	decorators: [{
		type: Injectable,
		args: [{ providedIn: "root" }]
	}],
	ctorParameters: () => [{
		type: Object,
		decorators: [{
			type: Inject,
			args: [PLATFORM_ID]
		}]
	}]
});
const FADE_MOVE_ENTER_CLASSES = {
	fadeDown: "clr-fade-slide-down-enter",
	fadeLeft: "clr-fade-slide-left-enter",
	fadeUp: "clr-fade-slide-up-enter"
};
var ClrModal = class ClrModal {
	constructor(_scrollingService, commonStrings, modalStackService, configuration) {
		this._scrollingService = _scrollingService;
		this.commonStrings = commonStrings;
		this.modalStackService = modalStackService;
		this.configuration = configuration;
		this.modalId = uniqueIdFactory();
		this._openChanged = new EventEmitter(false);
		this.stopClose = false;
		this.altClose = new EventEmitter(false);
		this.bypassScrollService = false;
		this.injector = inject(Injector);
		this.noopAnimations = noopAnimations();
		this.isOpen = signal(false, ...ngDevMode ? [{ debugName: "isOpen" }] : /* istanbul ignore next */ []);
		this.closableState = signal(true, ...ngDevMode ? [{ debugName: "closableState" }] : /* istanbul ignore next */ []);
		this.closeButtonAriaLabelState = signal(void 0, ...ngDevMode ? [{ debugName: "closeButtonAriaLabelState" }] : /* istanbul ignore next */ []);
		this.sizeState = signal("md", ...ngDevMode ? [{ debugName: "sizeState" }] : /* istanbul ignore next */ []);
		this.staticBackdropState = signal(true, ...ngDevMode ? [{ debugName: "staticBackdropState" }] : /* istanbul ignore next */ []);
		this.skipAnimationState = signal(false, ...ngDevMode ? [{ debugName: "skipAnimationState" }] : /* istanbul ignore next */ []);
		this.labelledByState = signal(void 0, ...ngDevMode ? [{ debugName: "labelledByState" }] : /* istanbul ignore next */ []);
		this.destroyed = false;
		this.closeRequest = null;
	}
	get closable() {
		return this.closableState();
	}
	set closable(closable) {
		this.closableState.set(closable);
	}
	get closeButtonAriaLabel() {
		return this.closeButtonAriaLabelState() || this.commonStrings.keys.close;
	}
	set closeButtonAriaLabel(label) {
		this.closeButtonAriaLabelState.set(label);
	}
	get size() {
		return this.sizeState();
	}
	set size(size) {
		this.sizeState.set(size);
	}
	get staticBackdrop() {
		return this.staticBackdropState();
	}
	set staticBackdrop(staticBackdrop) {
		this.staticBackdropState.set(staticBackdrop);
	}
	get skipAnimation() {
		return this.skipAnimationState();
	}
	set skipAnimation(skipAnimation) {
		this.skipAnimationState.set(skipAnimation);
	}
	get labelledBy() {
		return this.labelledByState();
	}
	set labelledBy(labelledBy) {
		this.labelledByState.set(labelledBy);
	}
	get _open() {
		return this.isOpen();
	}
	set _open(open) {
		this.isOpen.set(open);
	}
	get fadeMove() {
		return this.skipAnimation ? "" : this.configuration.fadeMove;
	}
	set fadeMove(move) {
		this.configuration.fadeMove = move;
	}
	get backdrop() {
		return this.configuration.backdrop;
	}
	get dialogEnterClass() {
		return this.noopAnimations ? "" : FADE_MOVE_ENTER_CLASSES[this.fadeMove] ?? "";
	}
	get backdropEnterClass() {
		return this.noopAnimations ? "" : "clr-fade-enter";
	}
	ngOnChanges(changes) {
		if (changes && Object.prototype.hasOwnProperty.call(changes, "_open")) {
			if (this._open) this.closeRequest = null;
			else this.notifyClosing();
		}
		this.updateOverlayState();
	}
	ngOnDestroy() {
		this.destroyed = true;
		this._scrollingService.resumeScrolling();
		this.modalStackService.trackModalClose(this);
	}
	open() {
		if (this.destroyed || this._open) return;
		this._open = true;
		this.closeRequest = null;
		this.updateOverlayState();
		this._openChanged.emit(true);
	}
	backdropClick() {
		if (this.staticBackdrop) return;
		this.close();
	}
	close() {
		if (this.destroyed) return;
		if (this.stopClose) {
			this.altClose.emit(false);
			return;
		}
		if (!this.closable || !this._open) return;
		this._open = false;
		this._scrollingService.resumeScrolling();
		this.notifyClosing();
	}
	fadeDone(_e) {}
	scrollTop() {
		this.bodyElementRef.nativeElement.scrollTo(0, 0);
	}
	updateOverlayState() {
		if (this._open && !this.bypassScrollService) this._scrollingService.stopScrolling();
		else this._scrollingService.resumeScrolling();
		if (this._open && (this.inOverlay ?? !this.bypassScrollService)) this.modalStackService.trackModalOpen(this);
		else this.modalStackService.trackModalClose(this);
	}
	notifyClosing() {
		if (!this.dialogElementRef) {
			this.modalStackService.trackModalClose(this);
			return;
		}
		if (this.closeRequest) return;
		const closeRequest = this.closeRequest = {};
		afterNextRender(() => {
			if (closeRequest === this.closeRequest && !this.destroyed) {
				this._openChanged.emit(false);
				this.modalStackService.trackModalClose(this);
			}
		}, { injector: this.injector });
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrModal,
			deps: [
				{ token: ScrollingService },
				{ token: ClrCommonStringsService },
				{ token: ModalStackService },
				{ token: ClrModalConfigurationService }
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrModal,
			isStandalone: false,
			selector: "clr-modal",
			inputs: {
				stopClose: ["clrModalPreventClose", "stopClose"],
				bypassScrollService: ["clrModalOverrideScrollService", "bypassScrollService"],
				inOverlay: ["clrModalInOverlay", "inOverlay"],
				closable: ["clrModalClosable", "closable"],
				closeButtonAriaLabel: ["clrModalCloseButtonAriaLabel", "closeButtonAriaLabel"],
				size: ["clrModalSize", "size"],
				staticBackdrop: ["clrModalStaticBackdrop", "staticBackdrop"],
				skipAnimation: ["clrModalSkipAnimation", "skipAnimation"],
				labelledBy: ["clrModalLabelledById", "labelledBy"],
				_open: ["clrModalOpen", "_open"]
			},
			outputs: {
				_openChanged: "clrModalOpenChange",
				altClose: "clrModalAlternateClose"
			},
			host: { properties: { "class.open": "this._open" } },
			queries: [{
				propertyName: "modalContentTemplate",
				first: true,
				predicate: ["clrInternalModalContentTemplate"],
				descendants: true
			}],
			viewQueries: [
				{
					propertyName: "title",
					first: true,
					predicate: ["title"],
					descendants: true
				},
				{
					propertyName: "bodyElementRef",
					first: true,
					predicate: ["body"],
					descendants: true
				},
				{
					propertyName: "dialogElementRef",
					first: true,
					predicate: ["dialog"],
					descendants: true
				}
			],
			usesOnChanges: true,
			ngImport: i0,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n\n@if (_open) {\n<div class=\"modal\" [class.modal-full-screen]=\"size === 'full-screen'\">\n  <div\n    #dialog\n    cdkTrapFocus\n    [cdkTrapFocusAutoCapture]=\"true\"\n    [animate.enter]=\"dialogEnterClass\"\n    class=\"modal-dialog\"\n    [class.modal-sm]=\"size === 'sm'\"\n    [class.modal-lg]=\"size === 'lg'\"\n    [class.modal-xl]=\"size === 'xl'\"\n    role=\"dialog\"\n    aria-modal=\"true\"\n    [attr.aria-hidden]=\"!_open\"\n    [attr.aria-labelledby]=\"labelledBy || modalId\"\n  >\n    <div class=\"clr-sr-only\">{{commonStrings.keys.modalContentStart}}</div>\n    <!-- This wizard is tightly coupled to the modal styles, so changes here could require changes in the wizard. -->\n    @if (!modalContentTemplate) {\n    <div class=\"modal-content-wrapper\">\n      <div class=\"modal-content\">\n        <div class=\"modal-header--accessible\">\n          <ng-content select=\".leading-button\"></ng-content>\n          <div class=\"modal-title-wrapper\" #title [id]=\"modalId\" cdkFocusInitial tabindex=\"-1\">\n            <ng-content select=\".modal-title\"></ng-content>\n          </div>\n          @if (closable) {\n          <button type=\"button\" [attr.aria-label]=\"closeButtonAriaLabel\" class=\"close\" (click)=\"close()\">\n            <cds-icon shape=\"window-close\"></cds-icon>\n          </button>\n          }\n        </div>\n        <div #body class=\"modal-body-wrapper\">\n          <ng-content select=\".modal-body\"></ng-content>\n        </div>\n        <ng-content select=\".modal-footer\"></ng-content>\n      </div>\n    </div>\n    } @else {\n    <ng-template [ngTemplateOutlet]=\"modalContentTemplate\"></ng-template>\n    }\n  </div>\n  <div class=\"clr-sr-only\">{{commonStrings.keys.modalContentEnd}}</div>\n  @if (backdrop) {\n  <div\n    [animate.enter]=\"backdropEnterClass\"\n    class=\"modal-backdrop\"\n    [class.static]=\"staticBackdrop\"\n    aria-hidden=\"true\"\n    (click)=\"backdropClick()\"\n  ></div>\n  }\n</div>\n}\n",
			styles: [":host{display:none}:host.open{display:inline}\n"],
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
					kind: "directive",
					type: i2.CdkTrapFocusModule_CdkTrapFocus,
					selector: "[cdkTrapFocus]"
				},
				{
					kind: "component",
					type: i3.ClrIcon,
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
				}
			],
			viewProviders: [ScrollingService],
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrModal,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-modal",
			viewProviders: [ScrollingService],
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n\n@if (_open) {\n<div class=\"modal\" [class.modal-full-screen]=\"size === 'full-screen'\">\n  <div\n    #dialog\n    cdkTrapFocus\n    [cdkTrapFocusAutoCapture]=\"true\"\n    [animate.enter]=\"dialogEnterClass\"\n    class=\"modal-dialog\"\n    [class.modal-sm]=\"size === 'sm'\"\n    [class.modal-lg]=\"size === 'lg'\"\n    [class.modal-xl]=\"size === 'xl'\"\n    role=\"dialog\"\n    aria-modal=\"true\"\n    [attr.aria-hidden]=\"!_open\"\n    [attr.aria-labelledby]=\"labelledBy || modalId\"\n  >\n    <div class=\"clr-sr-only\">{{commonStrings.keys.modalContentStart}}</div>\n    <!-- This wizard is tightly coupled to the modal styles, so changes here could require changes in the wizard. -->\n    @if (!modalContentTemplate) {\n    <div class=\"modal-content-wrapper\">\n      <div class=\"modal-content\">\n        <div class=\"modal-header--accessible\">\n          <ng-content select=\".leading-button\"></ng-content>\n          <div class=\"modal-title-wrapper\" #title [id]=\"modalId\" cdkFocusInitial tabindex=\"-1\">\n            <ng-content select=\".modal-title\"></ng-content>\n          </div>\n          @if (closable) {\n          <button type=\"button\" [attr.aria-label]=\"closeButtonAriaLabel\" class=\"close\" (click)=\"close()\">\n            <cds-icon shape=\"window-close\"></cds-icon>\n          </button>\n          }\n        </div>\n        <div #body class=\"modal-body-wrapper\">\n          <ng-content select=\".modal-body\"></ng-content>\n        </div>\n        <ng-content select=\".modal-footer\"></ng-content>\n      </div>\n    </div>\n    } @else {\n    <ng-template [ngTemplateOutlet]=\"modalContentTemplate\"></ng-template>\n    }\n  </div>\n  <div class=\"clr-sr-only\">{{commonStrings.keys.modalContentEnd}}</div>\n  @if (backdrop) {\n  <div\n    [animate.enter]=\"backdropEnterClass\"\n    class=\"modal-backdrop\"\n    [class.static]=\"staticBackdrop\"\n    aria-hidden=\"true\"\n    (click)=\"backdropClick()\"\n  ></div>\n  }\n</div>\n}\n",
			styles: [":host{display:none}:host.open{display:inline}\n"]
		}]
	}],
	ctorParameters: () => [
		{ type: ScrollingService },
		{ type: ClrCommonStringsService },
		{ type: ModalStackService },
		{ type: ClrModalConfigurationService }
	],
	propDecorators: {
		title: [{
			type: ViewChild,
			args: ["title"]
		}],
		_openChanged: [{
			type: Output,
			args: ["clrModalOpenChange"]
		}],
		stopClose: [{
			type: Input,
			args: ["clrModalPreventClose"]
		}],
		altClose: [{
			type: Output,
			args: ["clrModalAlternateClose"]
		}],
		bypassScrollService: [{
			type: Input,
			args: ["clrModalOverrideScrollService"]
		}],
		inOverlay: [{
			type: Input,
			args: ["clrModalInOverlay"]
		}],
		modalContentTemplate: [{
			type: ContentChild,
			args: ["clrInternalModalContentTemplate"]
		}],
		bodyElementRef: [{
			type: ViewChild,
			args: ["body"]
		}],
		dialogElementRef: [{
			type: ViewChild,
			args: ["dialog"]
		}],
		closable: [{
			type: Input,
			args: ["clrModalClosable"]
		}],
		closeButtonAriaLabel: [{
			type: Input,
			args: ["clrModalCloseButtonAriaLabel"]
		}],
		size: [{
			type: Input,
			args: ["clrModalSize"]
		}],
		staticBackdrop: [{
			type: Input,
			args: ["clrModalStaticBackdrop"]
		}],
		skipAnimation: [{
			type: Input,
			args: ["clrModalSkipAnimation"]
		}],
		labelledBy: [{
			type: Input,
			args: ["clrModalLabelledById"]
		}],
		_open: [{
			type: Input,
			args: ["clrModalOpen"]
		}, {
			type: HostBinding,
			args: ["class.open"]
		}]
	}
});
var ClrModalBody = class ClrModalBody {
	constructor(renderer, host, ngZone) {
		this.renderer = renderer;
		this.host = host;
		this.tabindex = "0";
		this.unlisteners = [];
		this.observer = null;
		ngZone.runOutsideAngular(() => {
			this.observer = new ResizeObserver(() => this.addOrRemoveTabIndex());
			this.observer.observe(host.nativeElement);
			this.unlisteners.push(renderer.listen(host.nativeElement, "mouseup", () => {
				this.addOrRemoveTabIndex();
			}), renderer.listen(host.nativeElement, "mousedown", () => {
				this.removeTabIndex();
			}));
		});
	}
	ngOnDestroy() {
		this.unlisteners.forEach((unlisten) => unlisten());
		this.unlisteners = [];
		this.observer?.disconnect();
		this.observer = null;
	}
	addTabIndex() {
		this.renderer.setAttribute(this.host.nativeElement, "tabindex", this.tabindex);
	}
	removeTabIndex() {
		this.renderer.removeAttribute(this.host.nativeElement, "tabindex");
	}
	addOrRemoveTabIndex() {
		const modalBody = this.host.nativeElement.parentElement;
		if (modalBody && modalBody.clientHeight < modalBody.scrollHeight) this.addTabIndex();
		else this.removeTabIndex();
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrModalBody,
			deps: [
				{ token: Renderer2 },
				{ token: ElementRef },
				{ token: NgZone }
			],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrModalBody,
			isStandalone: false,
			selector: ".modal-body",
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrModalBody,
	decorators: [{
		type: Directive,
		args: [{
			selector: ".modal-body",
			standalone: false
		}]
	}],
	ctorParameters: () => [
		{ type: Renderer2 },
		{ type: ElementRef },
		{ type: NgZone }
	]
});
var ClrModalHostComponent = class ClrModalHostComponent {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrModalHostComponent,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrModalHostComponent,
			isStandalone: false,
			selector: "[clrModalHost]",
			host: { properties: { "class.clr-modal-host": "true" } },
			ngImport: i0,
			template: `
    <div class="clr-modal-host-scrollable">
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
	type: ClrModalHostComponent,
	decorators: [{
		type: Component,
		args: [{
			selector: "[clrModalHost]",
			host: { "[class.clr-modal-host]": "true" },
			template: `
    <div class="clr-modal-host-scrollable">
      <ng-content></ng-content>
    </div>
  `,
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}]
});
const CLR_MODAL_DIRECTIVES = [
	ClrModal,
	ClrModalBody,
	ClrModalHostComponent
];
var ClrModalModule = class ClrModalModule {
	constructor() {
		ClarityIcons.addIcons(windowCloseIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrModalModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrModalModule,
			declarations: [
				ClrModal,
				ClrModalBody,
				ClrModalHostComponent
			],
			imports: [
				CommonModule,
				CdkTrapFocusModule,
				ClrIcon
			],
			exports: [
				ClrModal,
				ClrModalBody,
				ClrModalHostComponent,
				ClrIcon
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrModalModule,
			imports: [
				CommonModule,
				CdkTrapFocusModule,
				ClrIcon
			]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrModalModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				CdkTrapFocusModule,
				ClrIcon
			],
			declarations: [CLR_MODAL_DIRECTIVES],
			exports: [CLR_MODAL_DIRECTIVES, ClrIcon]
		}]
	}],
	ctorParameters: () => []
});
var ClrSidePanel = class ClrSidePanel {
	constructor(element, configuration, commonStrings) {
		this.element = element;
		this.configuration = configuration;
		this.commonStrings = commonStrings;
		this.openChange = new EventEmitter(false);
		this.altClose = new EventEmitter(false);
		this.closeButtonAriaLabelState = signal(void 0, ...ngDevMode ? [{ debugName: "closeButtonAriaLabelState" }] : /* istanbul ignore next */ []);
		this.skipAnimationState = signal(false, ...ngDevMode ? [{ debugName: "skipAnimationState" }] : /* istanbul ignore next */ []);
		this.labelledByState = signal(void 0, ...ngDevMode ? [{ debugName: "labelledByState" }] : /* istanbul ignore next */ []);
		this.staticBackdropState = signal(false, ...ngDevMode ? [{ debugName: "staticBackdropState" }] : /* istanbul ignore next */ []);
		this.closableState = signal(true, ...ngDevMode ? [{ debugName: "closableState" }] : /* istanbul ignore next */ []);
		this.preventCloseState = signal(false, ...ngDevMode ? [{ debugName: "preventCloseState" }] : /* istanbul ignore next */ []);
		this.isPinnable = signal(false, ...ngDevMode ? [{ debugName: "isPinnable" }] : /* istanbul ignore next */ []);
		this.openState = signal(false, ...ngDevMode ? [{ debugName: "openState" }] : /* istanbul ignore next */ []);
		this.sizeState = signal("md", ...ngDevMode ? [{ debugName: "sizeState" }] : /* istanbul ignore next */ []);
		this.positionState = signal("right", ...ngDevMode ? [{ debugName: "positionState" }] : /* istanbul ignore next */ []);
		this.isPinned = signal(false, ...ngDevMode ? [{ debugName: "isPinned" }] : /* istanbul ignore next */ []);
	}
	get closeButtonAriaLabel() {
		return this.closeButtonAriaLabelState() || this.commonStrings.keys.close;
	}
	set closeButtonAriaLabel(value) {
		this.closeButtonAriaLabelState.set(value);
	}
	get skipAnimation() {
		return this.skipAnimationState();
	}
	set skipAnimation(value) {
		this.skipAnimationState.set(value);
	}
	get labelledById() {
		return this.labelledByState();
	}
	set labelledById(value) {
		this.labelledByState.set(value);
	}
	get staticBackdrop() {
		return this.staticBackdropState();
	}
	set staticBackdrop(value) {
		this.staticBackdropState.set(value);
	}
	get closable() {
		return this.closableState();
	}
	set closable(value) {
		this.closableState.set(value);
	}
	get preventClose() {
		return this.preventCloseState();
	}
	set preventClose(value) {
		this.preventCloseState.set(value);
	}
	get _open() {
		return this.openState();
	}
	set _open(open) {
		if (open !== this.openState()) {
			this.openState.set(open);
			if (this.pinned) this.updateModalState();
		}
	}
	get size() {
		return this.sizeState();
	}
	set size(value) {
		if (!value) value = "md";
		if (this.sizeState() !== value) {
			this.sizeState.set(value);
			if (this.pinned) this.updateModalState();
		}
	}
	get position() {
		return this.positionState();
	}
	set position(position) {
		if (position && position !== this.positionState()) {
			this.positionState.set(position);
			if (position === "right") this.configuration.fadeMove = "fadeLeft";
			else if (position === "bottom") this.configuration.fadeMove = "fadeUp";
		}
	}
	get pinned() {
		return this.isPinned();
	}
	set pinned(pinned) {
		this.isPinned.set(pinned);
		if (this.modal) this.updateModalState();
	}
	get clrSidePanelBackdrop() {
		return this.configuration.backdrop;
	}
	set clrSidePanelBackdrop(backdrop) {
		if (backdrop !== void 0) this.configuration.backdrop = backdrop;
	}
	get clrSidePanelPinnable() {
		return this.isPinnable();
	}
	set clrSidePanelPinnable(pinnable) {
		this.isPinnable.set(pinnable);
	}
	get modal() {
		return this._modal;
	}
	set modal(modal) {
		this._modal = modal;
		this.updateModalState();
	}
	get hostElement() {
		return this.element.nativeElement.closest(".clr-modal-host") || document.body;
	}
	get bottomPositionCssClass() {
		return this.position === "bottom";
	}
	ngOnInit() {
		this.configuration.fadeMove = "fadeLeft";
		if (this.position === "bottom") this.configuration.fadeMove = "fadeUp";
	}
	ngOnDestroy() {
		this.cleanupPinnedClasses();
	}
	handleModalOpen(open) {
		if (open) this.updateModalState();
		else this.cleanupPinnedClasses();
		this.openChange.emit(open);
	}
	open() {
		this.modal.open();
	}
	close() {
		this.modal.close();
	}
	togglePinned() {
		this.pinned = !this.pinned;
	}
	documentClick(event) {
		if (!this.element.nativeElement.contains(event.target) && this.modal._open && !this.configuration.backdrop) this.modal.close();
	}
	updateModalState() {
		if (!this.modal) return;
		if (this.pinned) {
			if (this.openState()) this.updatePinnedClasses();
		} else this.cleanupPinnedClasses();
	}
	cleanupPinnedClasses() {
		[this.hostElement, document.body].forEach((host) => {
			host.classList.forEach((className) => {
				if (className.startsWith("clr-side-panel-pinned-")) host.classList.remove(className);
			});
		});
	}
	updatePinnedClasses() {
		this.cleanupPinnedClasses();
		this.hostElement.classList.add(`clr-side-panel-pinned-${this.position}-${this.size}`);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrSidePanel,
			deps: [
				{ token: ElementRef },
				{ token: ClrModalConfigurationService },
				{ token: ClrCommonStringsService }
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrSidePanel,
			isStandalone: false,
			selector: "clr-side-panel",
			inputs: {
				closeButtonAriaLabel: ["clrSidePanelCloseButtonAriaLabel", "closeButtonAriaLabel"],
				skipAnimation: ["clrSidePanelSkipAnimation", "skipAnimation"],
				labelledById: ["clrSidePanelLabelledById", "labelledById"],
				staticBackdrop: ["clrSidePanelStaticBackdrop", "staticBackdrop"],
				closable: ["clrSidePanelClosable", "closable"],
				preventClose: ["clrSidePanelPreventClose", "preventClose"],
				_open: ["clrSidePanelOpen", "_open"],
				size: ["clrSidePanelSize", "size"],
				position: ["clrSidePanelPosition", "position"],
				pinned: ["clrSidePanelPinned", "pinned"],
				clrSidePanelBackdrop: "clrSidePanelBackdrop",
				clrSidePanelPinnable: "clrSidePanelPinnable"
			},
			outputs: {
				openChange: "clrSidePanelOpenChange",
				altClose: "clrSidePanelAlternateClose"
			},
			host: {
				listeners: { "document:pointerup": "documentClick($event)" },
				properties: {
					"class.side-panel": "true",
					"class.side-panel-bottom": "this.bottomPositionCssClass"
				}
			},
			viewQueries: [{
				propertyName: "modal",
				first: true,
				predicate: ClrModal,
				descendants: true
			}],
			ngImport: i0,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n<clr-modal\n  [clrModalOpen]=\"_open\"\n  (clrModalOpenChange)=\"handleModalOpen($event)\"\n  [clrModalCloseButtonAriaLabel]=\"closeButtonAriaLabel\"\n  [clrModalSize]=\"size\"\n  [clrModalSkipAnimation]=\"skipAnimation\"\n  [clrModalStaticBackdrop]=\"staticBackdrop\"\n  [clrModalLabelledById]=\"labelledById\"\n  [clrModalPreventClose]=\"preventClose || pinned\"\n  [clrModalClosable]=\"closable\"\n  (clrModalAlternateClose)=\"altClose.emit($event)\"\n  [clrModalOverrideScrollService]=\"true\"\n  [clrModalInOverlay]=\"!pinned\"\n>\n  @if (clrSidePanelPinnable) {\n  <button\n    type=\"button\"\n    [attr.aria-label]=\"commonStrings.keys.sidePanelPin\"\n    class=\"leading-button pinnable\"\n    (click)=\"togglePinned()\"\n  >\n    <cds-icon [shape]=\"pinned ? 'unpin' : 'pin'\"></cds-icon>\n  </button>\n  }\n  <div class=\"modal-title\"><ng-content select=\".side-panel-title\"></ng-content></div>\n  <div class=\"modal-body\"><ng-content select=\".side-panel-body\"></ng-content></div>\n  <div class=\"modal-footer\"><ng-content select=\".side-panel-footer\"></ng-content></div>\n</clr-modal>\n",
			dependencies: [
				{
					kind: "component",
					type: i3.ClrIcon,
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
					type: ClrModal,
					selector: "clr-modal",
					inputs: [
						"clrModalPreventClose",
						"clrModalOverrideScrollService",
						"clrModalInOverlay",
						"clrModalClosable",
						"clrModalCloseButtonAriaLabel",
						"clrModalSize",
						"clrModalStaticBackdrop",
						"clrModalSkipAnimation",
						"clrModalLabelledById",
						"clrModalOpen"
					],
					outputs: ["clrModalOpenChange", "clrModalAlternateClose"]
				},
				{
					kind: "directive",
					type: ClrModalBody,
					selector: ".modal-body"
				}
			],
			viewProviders: [ClrModalConfigurationService],
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrSidePanel,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-side-panel",
			host: { "[class.side-panel]": "true" },
			viewProviders: [ClrModalConfigurationService],
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n<clr-modal\n  [clrModalOpen]=\"_open\"\n  (clrModalOpenChange)=\"handleModalOpen($event)\"\n  [clrModalCloseButtonAriaLabel]=\"closeButtonAriaLabel\"\n  [clrModalSize]=\"size\"\n  [clrModalSkipAnimation]=\"skipAnimation\"\n  [clrModalStaticBackdrop]=\"staticBackdrop\"\n  [clrModalLabelledById]=\"labelledById\"\n  [clrModalPreventClose]=\"preventClose || pinned\"\n  [clrModalClosable]=\"closable\"\n  (clrModalAlternateClose)=\"altClose.emit($event)\"\n  [clrModalOverrideScrollService]=\"true\"\n  [clrModalInOverlay]=\"!pinned\"\n>\n  @if (clrSidePanelPinnable) {\n  <button\n    type=\"button\"\n    [attr.aria-label]=\"commonStrings.keys.sidePanelPin\"\n    class=\"leading-button pinnable\"\n    (click)=\"togglePinned()\"\n  >\n    <cds-icon [shape]=\"pinned ? 'unpin' : 'pin'\"></cds-icon>\n  </button>\n  }\n  <div class=\"modal-title\"><ng-content select=\".side-panel-title\"></ng-content></div>\n  <div class=\"modal-body\"><ng-content select=\".side-panel-body\"></ng-content></div>\n  <div class=\"modal-footer\"><ng-content select=\".side-panel-footer\"></ng-content></div>\n</clr-modal>\n"
		}]
	}],
	ctorParameters: () => [
		{ type: ElementRef },
		{ type: ClrModalConfigurationService },
		{ type: ClrCommonStringsService }
	],
	propDecorators: {
		openChange: [{
			type: Output,
			args: ["clrSidePanelOpenChange"]
		}],
		altClose: [{
			type: Output,
			args: ["clrSidePanelAlternateClose"]
		}],
		closeButtonAriaLabel: [{
			type: Input,
			args: ["clrSidePanelCloseButtonAriaLabel"]
		}],
		skipAnimation: [{
			type: Input,
			args: ["clrSidePanelSkipAnimation"]
		}],
		labelledById: [{
			type: Input,
			args: ["clrSidePanelLabelledById"]
		}],
		staticBackdrop: [{
			type: Input,
			args: ["clrSidePanelStaticBackdrop"]
		}],
		closable: [{
			type: Input,
			args: ["clrSidePanelClosable"]
		}],
		preventClose: [{
			type: Input,
			args: ["clrSidePanelPreventClose"]
		}],
		_open: [{
			type: Input,
			args: ["clrSidePanelOpen"]
		}],
		size: [{
			type: Input,
			args: ["clrSidePanelSize"]
		}],
		position: [{
			type: Input,
			args: ["clrSidePanelPosition"]
		}],
		pinned: [{
			type: Input,
			args: ["clrSidePanelPinned"]
		}],
		clrSidePanelBackdrop: [{ type: Input }],
		clrSidePanelPinnable: [{ type: Input }],
		modal: [{
			type: ViewChild,
			args: [ClrModal]
		}],
		bottomPositionCssClass: [{
			type: HostBinding,
			args: ["class.side-panel-bottom"]
		}],
		documentClick: [{
			type: HostListener,
			args: ["document:pointerup", ["$event"]]
		}]
	}
});
const CLR_SIDEPANEL_DIRECTIVES = [ClrSidePanel];
var ClrSidePanelModule = class ClrSidePanelModule {
	constructor() {
		ClarityIcons.addIcons(pinIcon, unpinIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrSidePanelModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrSidePanelModule,
			declarations: [ClrSidePanel],
			imports: [
				CommonModule,
				CdkTrapFocusModule,
				ClrIcon,
				ClrModalModule
			],
			exports: [
				ClrSidePanel,
				ClrModalModule,
				ClrIcon
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrSidePanelModule,
			imports: [
				CommonModule,
				CdkTrapFocusModule,
				ClrIcon,
				ClrModalModule,
				ClrModalModule
			]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrSidePanelModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				CdkTrapFocusModule,
				ClrIcon,
				ClrModalModule
			],
			declarations: [CLR_SIDEPANEL_DIRECTIVES],
			exports: [
				CLR_SIDEPANEL_DIRECTIVES,
				ClrModalModule,
				ClrIcon
			]
		}]
	}],
	ctorParameters: () => []
});
export { CLR_MODAL_DIRECTIVES, CLR_SIDEPANEL_DIRECTIVES, ClrModal, ClrModalBody, ClrModalConfigurationService, ClrModalHostComponent, ClrModalModule, ClrSidePanel, ClrSidePanelModule, ModalStackService };

//# sourceMappingURL=clr-angular-modal.mjs.map