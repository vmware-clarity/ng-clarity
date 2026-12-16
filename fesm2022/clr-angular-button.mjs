import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, ContentChildren, DestroyRef, ElementRef, EventEmitter, Injectable, Injector, Input, NgModule, Optional, Output, Renderer2, ViewChild, afterNextRender, computed, inject, signal } from "@angular/core";
import * as i2 from "@clr/angular/icon";
import { ClarityIcons, ClrIcon, ellipsisHorizontalIcon } from "@clr/angular/icon";
import * as i1 from "@angular/common";
import { CommonModule } from "@angular/common";
import * as i3 from "@clr/angular/popover/common";
import { ClrPopoverCommonModule, ClrPopoverHostDirective, ClrPopoverPosition, ClrPopoverService, ClrPopoverType, DROPDOWN_POSITIONS } from "@clr/angular/popover/common";
import { RouterLinkActive } from "@angular/router";
import { ClrCommonStringsService, ClrDestroyService, ClrLoadingState, FOCUS_SERVICE_PROVIDER, FocusService, Linkers, LoadingListener, noopAnimations, uniqueIdFactory } from "@clr/angular/utils";
import { takeUntil } from "rxjs/operators";
var ClrButton = class ClrButton {
	constructor(routerLinkActive) {
		this.routerLinkActive = routerLinkActive;
		this._click = new EventEmitter(false);
		this._inMenu = signal(false, ...ngDevMode ? [{ debugName: "_inMenu" }] : /* istanbul ignore next */ []);
		this._loading = signal(false, ...ngDevMode ? [{ debugName: "_loading" }] : /* istanbul ignore next */ []);
		this._routerLinkActiveClasses = signal(void 0, ...ngDevMode ? [{ debugName: "_routerLinkActiveClasses" }] : /* istanbul ignore next */ []);
		this._classNames = signal("btn", ...ngDevMode ? [{ debugName: "_classNames" }] : /* istanbul ignore next */ []);
		this._name = signal(null, ...ngDevMode ? [{ debugName: "_name" }] : /* istanbul ignore next */ []);
		this._type = signal(null, ...ngDevMode ? [{ debugName: "_type" }] : /* istanbul ignore next */ []);
		this._disabled = signal(null, ...ngDevMode ? [{ debugName: "_disabled" }] : /* istanbul ignore next */ []);
		this._id = signal(uniqueIdFactory(), ...ngDevMode ? [{ debugName: "_id" }] : /* istanbul ignore next */ []);
	}
	get routerLinkActiveClasses() {
		return this._routerLinkActiveClasses();
	}
	set routerLinkActiveClasses(value) {
		this._routerLinkActiveClasses.set(value);
	}
	get inMenu() {
		return this._inMenu();
	}
	set inMenu(value) {
		value = !!value;
		if (this._inMenu() !== value) this._inMenu.set(value);
	}
	get loading() {
		return this._loading();
	}
	set loading(value) {
		this._loading.set(!!value);
	}
	get classNames() {
		const classNames = this._classNames();
		return this.routerLinkActive?.isActive ? `${classNames} ${this.routerLinkActiveClasses}` : classNames;
	}
	set classNames(value) {
		if (typeof value === "string") {
			const classNames = value.split(" ");
			if (classNames.indexOf("btn") === -1) classNames.push("btn");
			this._classNames.set(classNames.join(" "));
		}
	}
	get name() {
		return this._name();
	}
	set name(value) {
		this._name.set(value ?? null);
	}
	get type() {
		return this._type();
	}
	set type(value) {
		this._type.set(value ?? null);
	}
	get id() {
		return this._id();
	}
	set id(value) {
		if (typeof value === "string") this._id.set(value);
	}
	get disabled() {
		return this._disabled();
	}
	set disabled(value) {
		this._disabled.set(value !== null && value !== false ? "" : null);
	}
	get role() {
		return this.inMenu ? "menuitem" : null;
	}
	loadingStateChange(state) {
		this.loading = state === ClrLoadingState.LOADING;
	}
	emitClick() {
		this._click.emit(true);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrButton,
			deps: [{
				token: RouterLinkActive,
				optional: true
			}],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrButton,
			isStandalone: false,
			selector: "clr-button",
			inputs: {
				routerLinkActiveClasses: ["routerLinkActive", "routerLinkActiveClasses"],
				inMenu: ["clrInMenu", "inMenu"],
				classNames: ["class", "classNames"],
				name: "name",
				type: "type",
				id: "id",
				disabled: "disabled"
			},
			outputs: { _click: "click" },
			providers: [{
				provide: LoadingListener,
				useExisting: ClrButton
			}],
			viewQueries: [{
				propertyName: "templateRef",
				first: true,
				predicate: ["buttonProjectedRef"],
				descendants: true,
				static: true
			}],
			ngImport: i0,
			template: `
    <ng-template #buttonProjectedRef>
      <button
        [class]="classNames"
        (click)="emitClick()"
        [attr.type]="type"
        [attr.name]="name"
        [attr.disabled]="disabled"
        [attr.role]="role"
        [attr.id]="id"
      >
        @if (loading) {
          <span class="spinner spinner-inline"></span>
        }
        <ng-content></ng-content>
      </button>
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
	type: ClrButton,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-button",
			template: `
    <ng-template #buttonProjectedRef>
      <button
        [class]="classNames"
        (click)="emitClick()"
        [attr.type]="type"
        [attr.name]="name"
        [attr.disabled]="disabled"
        [attr.role]="role"
        [attr.id]="id"
      >
        @if (loading) {
          <span class="spinner spinner-inline"></span>
        }
        <ng-content></ng-content>
      </button>
    </ng-template>
  `,
			providers: [{
				provide: LoadingListener,
				useExisting: ClrButton
			}],
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	ctorParameters: () => [{
		type: RouterLinkActive,
		decorators: [{ type: Optional }]
	}],
	propDecorators: {
		_click: [{
			type: Output,
			args: ["click"]
		}],
		templateRef: [{
			type: ViewChild,
			args: ["buttonProjectedRef", { static: true }]
		}],
		routerLinkActiveClasses: [{
			type: Input,
			args: ["routerLinkActive"]
		}],
		inMenu: [{
			type: Input,
			args: ["clrInMenu"]
		}],
		classNames: [{
			type: Input,
			args: ["class"]
		}],
		name: [{
			type: Input,
			args: ["name"]
		}],
		type: [{
			type: Input,
			args: ["type"]
		}],
		id: [{
			type: Input,
			args: ["id"]
		}],
		disabled: [{
			type: Input,
			args: ["disabled"]
		}]
	}
});
var InitialFocus;
(function(InitialFocus) {
	InitialFocus["FIRST_ITEM"] = "first";
	InitialFocus["LAST_ITEM"] = "last";
})(InitialFocus || (InitialFocus = {}));
var ButtonGroupFocusHandler = class ButtonGroupFocusHandler {
	constructor(focusService, popoverService, renderer) {
		this.focusService = focusService;
		this.popoverService = popoverService;
		this.renderer = renderer;
		this.initialFocus = InitialFocus.FIRST_ITEM;
		this._unlistenFuncs = [];
	}
	ngOnDestroy() {
		this._unlistenFuncs.forEach((unlisten) => unlisten());
		this.focusService.detachListeners(this.menu);
	}
	initialize({ menu, menuToggle }) {
		this.menu = menu;
		this.menuToggle = menuToggle;
		this.focusService.registerContainer(this.menu);
		this.listenToKeys();
		this.linkButtons();
		switch (this.initialFocus) {
			case InitialFocus.LAST_ITEM:
				this.focusLastItem();
				break;
			default: this.focusFirstItem();
		}
	}
	resetButtonsFocus() {
		this.buttons.forEach((button) => {
			button.blur();
		});
	}
	listenToKeys() {
		this._unlistenFuncs.push(this.renderer.listen(this.menu, "keydown.shift.tab", (event) => this.closeMenu(event, false)));
		this._unlistenFuncs.push(this.renderer.listen(this.menu, "keydown.tab", (event) => this.closeMenu(event, true)));
	}
	closeMenu(event, focusBackOnToggle) {
		this.popoverService.toggleWithEvent(event);
		if (focusBackOnToggle) this.menuToggle.focus();
		this.resetButtonsFocus();
	}
	linkButtons() {
		const buttonElements = Array.from(this.menu.children);
		this.buttons = buttonElements.map((buttonElement) => {
			this._unlistenFuncs.push(this.renderer.listen(buttonElement, "click", (event) => this.closeMenu(event, true)));
			return {
				id: buttonElement.id,
				value: buttonElement,
				focus: () => {
					buttonElement.setAttribute("tabindex", "0");
					buttonElement.focus();
				},
				blur: () => {
					buttonElement.setAttribute("tabindex", "-1");
					buttonElement.blur();
				}
			};
		});
		this.resetButtonsFocus();
		Linkers.linkVertical(this.buttons);
	}
	focusFirstItem() {
		if (this.buttons.length) this.focusService.moveTo(this.buttons[0]);
		this.initialFocus = InitialFocus.FIRST_ITEM;
	}
	focusLastItem() {
		if (this.buttons.length) this.focusService.moveTo(this.buttons[this.buttons.length - 1]);
		this.initialFocus = InitialFocus.FIRST_ITEM;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ButtonGroupFocusHandler,
			deps: [
				{ token: FocusService },
				{ token: ClrPopoverService },
				{ token: Renderer2 }
			],
			target: i0.ɵɵFactoryTarget.Injectable
		});
	}
	static {
		this.ɵprov = i0.ɵɵngDeclareInjectable({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ButtonGroupFocusHandler
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ButtonGroupFocusHandler,
	decorators: [{ type: Injectable }],
	ctorParameters: () => [
		{ type: FocusService },
		{ type: ClrPopoverService },
		{ type: Renderer2 }
	]
});
const BUTTON_GROUP_FOCUS_HANDLER_PROVIDER = { provide: ButtonGroupFocusHandler };
var ClrButtonGroup = class ClrButtonGroup {
	constructor(popoverService, commonStrings, destroy$, focusHandler) {
		this.popoverService = popoverService;
		this.commonStrings = commonStrings;
		this.destroy$ = destroy$;
		this.focusHandler = focusHandler;
		this.popoverId = uniqueIdFactory();
		this.InitialFocus = InitialFocus;
		this.popoverType = ClrPopoverType.DROPDOWN;
		this._toggleButtonAriaLabel = signal(void 0, ...ngDevMode ? [{ debugName: "_toggleButtonAriaLabel" }] : /* istanbul ignore next */ []);
		this.toggleButtonAriaLabelSet = signal(false, ...ngDevMode ? [{ debugName: "toggleButtonAriaLabelSet" }] : /* istanbul ignore next */ []);
		this._menuPosition = signal(ClrPopoverPosition.BOTTOM_LEFT, ...ngDevMode ? [{ debugName: "_menuPosition" }] : /* istanbul ignore next */ []);
		this.projectedButtons = signal([], ...ngDevMode ? [{ debugName: "projectedButtons" }] : /* istanbul ignore next */ []);
		this._inlineButtons = computed(() => this.projectedButtons().filter((button) => !button.inMenu), ...ngDevMode ? [{ debugName: "_inlineButtons" }] : /* istanbul ignore next */ []);
		this._menuButtons = computed(() => this.projectedButtons().filter((button) => button.inMenu), ...ngDevMode ? [{ debugName: "_menuButtons" }] : /* istanbul ignore next */ []);
	}
	get clrToggleButtonAriaLabel() {
		return this.toggleButtonAriaLabelSet() ? this._toggleButtonAriaLabel() : this.commonStrings.keys.rowActions;
	}
	set clrToggleButtonAriaLabel(label) {
		this._toggleButtonAriaLabel.set(label);
		this.toggleButtonAriaLabelSet.set(true);
	}
	get inlineButtons() {
		return this._inlineButtons();
	}
	get menuButtons() {
		return this._menuButtons();
	}
	get menuPosition() {
		return this._menuPosition();
	}
	set menuPosition(pos) {
		const posIndex = DROPDOWN_POSITIONS.indexOf(pos);
		this._menuPosition.set(pos && posIndex > -1 ? DROPDOWN_POSITIONS[posIndex] : ClrPopoverPosition.BOTTOM_LEFT);
	}
	get open() {
		return this.popoverService.open;
	}
	ngAfterContentInit() {
		this.initializeButtons();
		this.buttons.changes.pipe(takeUntil(this.destroy$)).subscribe(() => this.initializeButtons());
	}
	ngAfterViewInit() {
		this.handleFocusOnMenuOpen();
	}
	getMoveIndex(buttonToMove) {
		return this.buttons.filter((button) => button.inMenu === buttonToMove.inMenu).indexOf(buttonToMove);
	}
	initializeButtons() {
		this.projectedButtons.set(this.buttons.toArray());
	}
	openMenu(event, initialFocus) {
		this.focusHandler.initialFocus = initialFocus;
		if (!this.popoverService.open) this.popoverService.toggleWithEvent(event);
	}
	handleFocusOnMenuOpen() {
		this.popoverService.popoverVisible.pipe(takeUntil(this.destroy$)).subscribe((visible) => {
			if (!visible || !this.menu || !this.menuToggle) return;
			this.focusHandler.initialize({
				menu: this.menu.nativeElement,
				menuToggle: this.menuToggle.nativeElement
			});
		});
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrButtonGroup,
			deps: [
				{ token: ClrPopoverService },
				{ token: ClrCommonStringsService },
				{ token: ClrDestroyService },
				{ token: ButtonGroupFocusHandler }
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrButtonGroup,
			isStandalone: false,
			selector: "clr-button-group",
			inputs: {
				clrToggleButtonAriaLabel: "clrToggleButtonAriaLabel",
				menuPosition: ["clrMenuPosition", "menuPosition"]
			},
			host: { properties: { "class.btn-group": "true" } },
			providers: [
				ClrDestroyService,
				BUTTON_GROUP_FOCUS_HANDLER_PROVIDER,
				FOCUS_SERVICE_PROVIDER
			],
			queries: [{
				propertyName: "buttons",
				predicate: ClrButton
			}],
			viewQueries: [{
				propertyName: "menuToggle",
				first: true,
				predicate: ["menuToggle"],
				descendants: true
			}, {
				propertyName: "menu",
				first: true,
				predicate: ["menu"],
				descendants: true
			}],
			hostDirectives: [{ directive: ClrPopoverHostDirective }],
			ngImport: i0,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n\n@for (inlineButton of inlineButtons; track inlineButton) {\n<ng-template [ngTemplateOutlet]=\"inlineButton.templateRef\"></ng-template>\n} @if (menuButtons.length > 0) {\n<div class=\"btn-group-overflow open\" [ngClass]=\"menuPosition\">\n  <button\n    #menuToggle\n    class=\"btn dropdown-toggle\"\n    clrPopoverOrigin\n    clrPopoverOpenCloseButton\n    (keydown.arrowup)=\"openMenu($event, InitialFocus.LAST_ITEM)\"\n    (keydown.arrowdown)=\"openMenu($event, InitialFocus.FIRST_ITEM)\"\n    [attr.aria-controls]=\"popoverId\"\n    [attr.aria-expanded]=\"open\"\n    [attr.aria-label]=\"clrToggleButtonAriaLabel\"\n  >\n    <cds-icon shape=\"ellipsis-horizontal\" [attr.title]=\"commonStrings.keys.more\"></cds-icon>\n  </button>\n  <div\n    #menu\n    role=\"menu\"\n    class=\"dropdown-menu clr-button-group-menu\"\n    [id]=\"popoverId\"\n    [attr.aria-hidden]=\"!open\"\n    *clrPopoverContent=\"open; at menuPosition; type: popoverType; outsideClickToClose: true; scrollToClose: true\"\n  >\n    @for (menuButton of menuButtons; track menuButton) {\n    <ng-template [ngTemplateOutlet]=\"menuButton.templateRef\"></ng-template>\n    }\n  </div>\n</div>\n}\n",
			dependencies: [
				{
					kind: "directive",
					type: i1.NgClass,
					selector: "[ngClass]",
					inputs: ["class", "ngClass"]
				},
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
					kind: "directive",
					type: i3.ClrPopoverOrigin,
					selector: "[clrPopoverOrigin]"
				},
				{
					kind: "directive",
					type: i3.ClrPopoverOpenCloseButton,
					selector: "[clrPopoverOpenCloseButton]",
					outputs: ["clrPopoverOpenCloseChange"]
				},
				{
					kind: "directive",
					type: i3.ClrPopoverContent,
					selector: "[clrPopoverContent]",
					inputs: [
						"clrPopoverContent",
						"clrPopoverContentAt",
						"clrPopoverContentAvailablePositions",
						"clrPopoverContentType",
						"clrPopoverContentOutsideClickToClose",
						"clrPopoverContentScrollToClose",
						"clrPopoverContentOrigin"
					]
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
	type: ClrButtonGroup,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-button-group",
			providers: [
				ClrDestroyService,
				BUTTON_GROUP_FOCUS_HANDLER_PROVIDER,
				FOCUS_SERVICE_PROVIDER
			],
			hostDirectives: [ClrPopoverHostDirective],
			host: { "[class.btn-group]": "true" },
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n\n@for (inlineButton of inlineButtons; track inlineButton) {\n<ng-template [ngTemplateOutlet]=\"inlineButton.templateRef\"></ng-template>\n} @if (menuButtons.length > 0) {\n<div class=\"btn-group-overflow open\" [ngClass]=\"menuPosition\">\n  <button\n    #menuToggle\n    class=\"btn dropdown-toggle\"\n    clrPopoverOrigin\n    clrPopoverOpenCloseButton\n    (keydown.arrowup)=\"openMenu($event, InitialFocus.LAST_ITEM)\"\n    (keydown.arrowdown)=\"openMenu($event, InitialFocus.FIRST_ITEM)\"\n    [attr.aria-controls]=\"popoverId\"\n    [attr.aria-expanded]=\"open\"\n    [attr.aria-label]=\"clrToggleButtonAriaLabel\"\n  >\n    <cds-icon shape=\"ellipsis-horizontal\" [attr.title]=\"commonStrings.keys.more\"></cds-icon>\n  </button>\n  <div\n    #menu\n    role=\"menu\"\n    class=\"dropdown-menu clr-button-group-menu\"\n    [id]=\"popoverId\"\n    [attr.aria-hidden]=\"!open\"\n    *clrPopoverContent=\"open; at menuPosition; type: popoverType; outsideClickToClose: true; scrollToClose: true\"\n  >\n    @for (menuButton of menuButtons; track menuButton) {\n    <ng-template [ngTemplateOutlet]=\"menuButton.templateRef\"></ng-template>\n    }\n  </div>\n</div>\n}\n"
		}]
	}],
	ctorParameters: () => [
		{ type: ClrPopoverService },
		{ type: ClrCommonStringsService },
		{ type: ClrDestroyService },
		{ type: ButtonGroupFocusHandler }
	],
	propDecorators: {
		menuToggle: [{
			type: ViewChild,
			args: ["menuToggle"]
		}],
		menu: [{
			type: ViewChild,
			args: ["menu"]
		}],
		buttons: [{
			type: ContentChildren,
			args: [ClrButton]
		}],
		clrToggleButtonAriaLabel: [{
			type: Input,
			args: ["clrToggleButtonAriaLabel"]
		}],
		menuPosition: [{
			type: Input,
			args: ["clrMenuPosition"]
		}]
	}
});
const CLR_BUTTON_GROUP_DIRECTIVES = [ClrButton, ClrButtonGroup];
var ClrButtonGroupModule = class ClrButtonGroupModule {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrButtonGroupModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrButtonGroupModule,
			declarations: [ClrButton, ClrButtonGroup],
			imports: [
				CommonModule,
				ClrIcon,
				ClrPopoverCommonModule
			],
			exports: [ClrButton, ClrButtonGroup]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrButtonGroupModule,
			imports: [
				CommonModule,
				ClrIcon,
				ClrPopoverCommonModule
			]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrButtonGroupModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				ClrIcon,
				ClrPopoverCommonModule
			],
			declarations: [CLR_BUTTON_GROUP_DIRECTIVES],
			exports: [CLR_BUTTON_GROUP_DIRECTIVES]
		}]
	}]
});
const MIN_BUTTON_WIDTH = 42;
var ClrLoadingButton = class ClrLoadingButton {
	constructor(el, renderer) {
		this.el = el;
		this.renderer = renderer;
		this.clrLoadingChange = new EventEmitter(false);
		this.buttonState = ClrLoadingState;
		this.enterClass = "";
		this.injector = inject(Injector);
		this._state = signal(ClrLoadingState.DEFAULT, ...ngDevMode ? [{ debugName: "_state" }] : /* istanbul ignore next */ []);
		this._disabled = signal(false, ...ngDevMode ? [{ debugName: "_disabled" }] : /* istanbul ignore next */ []);
		const noop = noopAnimations();
		this.leaveClass = noop ? "" : "clr-loading-btn-leave";
		this.checkMarkClass = noop ? "" : "clr-loading-btn-check";
		if (!noop) afterNextRender(() => this.enterClass = "clr-loading-btn-enter");
		inject(DestroyRef).onDestroy(() => this.checkMarkElement = void 0);
	}
	get disabled() {
		return this._disabled();
	}
	set disabled(disabled) {
		this._disabled.set(disabled);
	}
	get state() {
		return this._state();
	}
	set state(value) {
		this._state.set(value);
	}
	set checkMark(checkMark) {
		const element = this.checkMarkElement = checkMark?.nativeElement;
		if (element) afterNextRender(() => {
			const animations = element.getAnimations?.() ?? [];
			Promise.allSettled(animations.map((animation) => animation.finished)).then(() => this.checkMarkDone(element));
		}, { injector: this.injector });
	}
	loadingStateChange(state) {
		if (state === this.state) return;
		this._state.set(state);
		switch (state) {
			case ClrLoadingState.DEFAULT:
				this.renderer.removeStyle(this.el.nativeElement, "width");
				this.renderer.removeStyle(this.el.nativeElement, "transform");
				if (!this.disabled) this.renderer.removeAttribute(this.el.nativeElement, "disabled");
				break;
			case ClrLoadingState.LOADING:
				this.setExplicitButtonWidth();
				this.renderer.setStyle(this.el.nativeElement, "transform", "translatez(0)");
				this.renderer.setAttribute(this.el.nativeElement, "disabled", "");
				break;
			case ClrLoadingState.SUCCESS:
				this.setExplicitButtonWidth();
				break;
			case ClrLoadingState.ERROR: this.loadingStateChange(ClrLoadingState.DEFAULT);
		}
		this.clrLoadingChange.emit(state);
	}
	checkMarkDone(checkMark) {
		if (checkMark === this.checkMarkElement && this.state === ClrLoadingState.SUCCESS) this.loadingStateChange(ClrLoadingState.DEFAULT);
	}
	setExplicitButtonWidth() {
		if (this.el.nativeElement && this.el.nativeElement.getBoundingClientRect) {
			const boundingClientRect = this.el.nativeElement.getBoundingClientRect();
			const width = Math.max(MIN_BUTTON_WIDTH, boundingClientRect.width);
			this.renderer.setStyle(this.el.nativeElement, "width", `${width}px`);
		}
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrLoadingButton,
			deps: [{ token: ElementRef }, { token: Renderer2 }],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrLoadingButton,
			isStandalone: false,
			selector: "button[clrLoading]",
			inputs: { disabled: "disabled" },
			outputs: { clrLoadingChange: "clrLoadingChange" },
			host: { properties: { "attr.disabled": "disabled? '' : null" } },
			providers: [{
				provide: LoadingListener,
				useExisting: ClrLoadingButton
			}],
			viewQueries: [{
				propertyName: "checkMark",
				first: true,
				predicate: ["checkMark"],
				descendants: true
			}],
			ngImport: i0,
			template: `
    <span>
      @switch (state) {
        @case (buttonState.LOADING) {
          <span [animate.enter]="enterClass" [animate.leave]="leaveClass" class="spinner spinner-inline"></span>
        }
        @case (buttonState.SUCCESS) {
          <span
            #checkMark
            [animate.leave]="leaveClass"
            [class]="checkMarkClass"
            class="spinner spinner-inline spinner-check"
          ></span>
        }
        @case (buttonState.DEFAULT) {
          <span [animate.enter]="enterClass" class="clr-loading-btn-content">
            <ng-content></ng-content>
          </span>
        }
      }
    </span>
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
	type: ClrLoadingButton,
	decorators: [{
		type: Component,
		args: [{
			selector: "button[clrLoading]",
			template: `
    <span>
      @switch (state) {
        @case (buttonState.LOADING) {
          <span [animate.enter]="enterClass" [animate.leave]="leaveClass" class="spinner spinner-inline"></span>
        }
        @case (buttonState.SUCCESS) {
          <span
            #checkMark
            [animate.leave]="leaveClass"
            [class]="checkMarkClass"
            class="spinner spinner-inline spinner-check"
          ></span>
        }
        @case (buttonState.DEFAULT) {
          <span [animate.enter]="enterClass" class="clr-loading-btn-content">
            <ng-content></ng-content>
          </span>
        }
      }
    </span>
  `,
			providers: [{
				provide: LoadingListener,
				useExisting: ClrLoadingButton
			}],
			host: { "[attr.disabled]": "disabled? '' : null" },
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	ctorParameters: () => [{ type: ElementRef }, { type: Renderer2 }],
	propDecorators: {
		clrLoadingChange: [{
			type: Output,
			args: ["clrLoadingChange"]
		}],
		disabled: [{
			type: Input,
			args: ["disabled"]
		}],
		checkMark: [{
			type: ViewChild,
			args: ["checkMark"]
		}]
	}
});
const CLR_LOADING_BUTTON_DIRECTIVES = [ClrLoadingButton];
var ClrLoadingButtonModule = class ClrLoadingButtonModule {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrLoadingButtonModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrLoadingButtonModule,
			declarations: [ClrLoadingButton],
			imports: [CommonModule],
			exports: [ClrLoadingButton]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrLoadingButtonModule,
			imports: [CommonModule]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrLoadingButtonModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [CommonModule],
			declarations: [CLR_LOADING_BUTTON_DIRECTIVES],
			exports: [CLR_LOADING_BUTTON_DIRECTIVES]
		}]
	}]
});
var ClrButtonModule = class ClrButtonModule {
	constructor() {
		ClarityIcons.addIcons(ellipsisHorizontalIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrButtonModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrButtonModule,
			exports: [ClrLoadingButtonModule, ClrButtonGroupModule]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrButtonModule,
			imports: [ClrLoadingButtonModule, ClrButtonGroupModule]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrButtonModule,
	decorators: [{
		type: NgModule,
		args: [{ exports: [ClrLoadingButtonModule, ClrButtonGroupModule] }]
	}],
	ctorParameters: () => []
});
export { CLR_BUTTON_GROUP_DIRECTIVES, CLR_LOADING_BUTTON_DIRECTIVES, ClrButton, ClrButtonGroup, ClrButtonGroupModule, ClrButtonModule, ClrLoadingButton, ClrLoadingButtonModule };

//# sourceMappingURL=clr-angular-button.mjs.map