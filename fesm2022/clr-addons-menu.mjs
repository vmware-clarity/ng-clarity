import * as i4 from "@angular/common";
import { CommonModule } from "@angular/common";
import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ContentChildren, Directive, ElementRef, EventEmitter, HostListener, Injectable, Input, NgModule, Optional, Output, SkipSelf, ViewChild, ViewContainerRef, forwardRef, inject, signal } from "@angular/core";
import { ZoomLevel, ZoomLevelService, zoomLevelOf } from "@clr/addons/a11y";
import * as i1 from "@clr/angular/popover/dropdown";
import { ClrDropdown, ClrDropdownItem, ClrDropdownMenu, ClrDropdownModule } from "@clr/angular/popover/dropdown";
import { Subscription } from "rxjs";
import { distinctUntilChanged, first, skip } from "rxjs/operators";
import * as i2 from "@clr/angular/popover/common";
import * as i3 from "@clr/angular/icon";
var FocusableItemProvider = class {};
var FocusableDropdownItemDirective = class FocusableDropdownItemDirective {
	constructor(menu) {
		this.menu = menu;
	}
	getFocusableItem() {
		return this.menu.focusableItem;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: FocusableDropdownItemDirective,
			deps: [{ token: ClrDropdownItem }],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: FocusableDropdownItemDirective,
			isStandalone: false,
			selector: "[clrDropdownItem][appfxFocusableDropdownItem]",
			providers: [{
				provide: FocusableItemProvider,
				useExisting: FocusableDropdownItemDirective
			}],
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: FocusableDropdownItemDirective,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrDropdownItem][appfxFocusableDropdownItem]",
			standalone: false,
			providers: [{
				provide: FocusableItemProvider,
				useExisting: FocusableDropdownItemDirective
			}]
		}]
	}],
	ctorParameters: () => [{ type: ClrDropdownItem }]
});
var FocusableItemCollectorComponent = class FocusableItemCollectorComponent {
	ngAfterContentInit() {
		const focusHandler = this.parentMenu.focusHandler;
		const originalAddChildren = focusHandler.addChildren;
		focusHandler.addChildren = () => {};
		this.items.changes.subscribe(() => originalAddChildren.call(focusHandler, this.items.map((item) => item.getFocusableItem())));
		this.items.notifyOnChanges();
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: FocusableItemCollectorComponent,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: FocusableItemCollectorComponent,
			isStandalone: false,
			selector: "focusable-item-collector",
			inputs: { parentMenu: "parentMenu" },
			queries: [{
				propertyName: "items",
				predicate: FocusableItemProvider,
				descendants: true
			}],
			ngImport: i0,
			template: "<ng-content></ng-content>",
			isInline: true,
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: FocusableItemCollectorComponent,
	decorators: [{
		type: Component,
		args: [{
			selector: "focusable-item-collector",
			standalone: false,
			template: "<ng-content></ng-content>",
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	propDecorators: {
		parentMenu: [{ type: Input }],
		items: [{
			type: ContentChildren,
			args: [FocusableItemProvider, { descendants: true }]
		}]
	}
});
var FocusableMenuDirective = class FocusableMenuDirective {
	constructor() {
		this.menu = inject(ClrDropdownMenu);
	}
	getFocusableItem() {
		return this.menu.focusHandler;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: FocusableMenuDirective,
			deps: [],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: FocusableMenuDirective,
			isStandalone: false,
			selector: "clr-dropdown-menu[appfxFocusableMenu]",
			providers: [{
				provide: FocusableItemProvider,
				useExisting: FocusableMenuDirective
			}],
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: FocusableMenuDirective,
	decorators: [{
		type: Directive,
		args: [{
			selector: "clr-dropdown-menu[appfxFocusableMenu]",
			standalone: false,
			providers: [{
				provide: FocusableItemProvider,
				useExisting: FocusableMenuDirective
			}]
		}]
	}]
});
var MenuOutletService = class MenuOutletService {
	showMenu(menuComponentRef, e, x, y, trigger) {
		this.menuOutlet.attachMenu(menuComponentRef);
		menuComponentRef.instance.show(e, x, y, trigger);
		menuComponentRef.instance.closed.subscribe(() => this.closeMenu());
	}
	closeMenu() {
		this.menuOutlet.detachMenu();
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: MenuOutletService,
			deps: [],
			target: i0.ɵɵFactoryTarget.Injectable
		});
	}
	static {
		this.ɵprov = i0.ɵɵngDeclareInjectable({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: MenuOutletService,
			providedIn: "root"
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: MenuOutletService,
	decorators: [{
		type: Injectable,
		args: [{ providedIn: "root" }]
	}]
});
var MenuOutletComponent = class MenuOutletComponent {
	constructor(menuOutletService) {
		this.menuOutletService = menuOutletService;
	}
	ngOnInit() {
		this.menuOutletService.menuOutlet = this;
	}
	attachMenu(menuComponentRef) {
		this.vc.clear();
		this.vc.insert(menuComponentRef.hostView);
		menuComponentRef.changeDetectorRef.detectChanges();
	}
	detachMenu() {
		this.vc.clear();
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: MenuOutletComponent,
			deps: [{ token: MenuOutletService }],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: MenuOutletComponent,
			isStandalone: false,
			selector: "menu-outlet",
			viewQueries: [{
				propertyName: "vc",
				first: true,
				predicate: ["vc"],
				descendants: true,
				read: ViewContainerRef
			}],
			ngImport: i0,
			template: ` <ng-container #vc></ng-container>`,
			isInline: true,
			changeDetection: i0.ChangeDetectionStrategy.Eager
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: MenuOutletComponent,
	decorators: [{
		type: Component,
		args: [{
			selector: "menu-outlet",
			standalone: false,
			template: ` <ng-container #vc></ng-container>`,
			changeDetection: ChangeDetectionStrategy.Eager
		}]
	}],
	ctorParameters: () => [{ type: MenuOutletService }],
	propDecorators: { vc: [{
		type: ViewChild,
		args: ["vc", { read: ViewContainerRef }]
	}] }
});
var MenuItem = class {
	#hidden = signal(false, ...ngDevMode ? [{ debugName: "#hidden" }] : /* istanbul ignore next */ []);
	get hidden() {
		return this.#hidden();
	}
	set hidden(hidden) {
		this.#hidden.set(hidden);
	}
};
var MenuItemType;
(function(MenuItemType) {
	MenuItemType[MenuItemType["action"] = 0] = "action";
	MenuItemType[MenuItemType["separator"] = 1] = "separator";
	MenuItemType[MenuItemType["header"] = 2] = "header";
	MenuItemType[MenuItemType["menu"] = 3] = "menu";
})(MenuItemType || (MenuItemType = {}));
var NestedMenu = class extends MenuItem {
	constructor() {
		super(...arguments);
		this.type = MenuItemType.menu;
		this.#text = signal(void 0, ...ngDevMode ? [{ debugName: "#text" }] : /* istanbul ignore next */ []);
		this.#iconClass = signal(void 0, ...ngDevMode ? [{ debugName: "#iconClass" }] : /* istanbul ignore next */ []);
	}
	#text;
	#iconClass;
	get text() {
		return this.#text();
	}
	set text(text) {
		this.#text.set(text);
	}
	get iconClass() {
		return this.#iconClass();
	}
	set iconClass(iconClass) {
		this.#iconClass.set(iconClass);
	}
};
var MenuComponent = class MenuComponent extends NestedMenu {
	get text() {
		return super.text;
	}
	set text(text) {
		super.text = text;
	}
	constructor(cdr, zoomLevelService, parentMenu) {
		super();
		this.cdr = cdr;
		this.zoomLevelService = zoomLevelService;
		this.parentMenu = parentMenu;
		this.itemTypes = MenuItemType;
		this.anchorPoint = {
			x: 0,
			y: 0
		};
		this.opened = new EventEmitter();
		this.closed = new EventEmitter();
		this.ZoomLevel = ZoomLevel;
		this.subscriptions = new Subscription();
		this.zoomLevel = zoomLevelOf(zoomLevelService);
	}
	get currentZoomLevel() {
		return this.zoomLevel();
	}
	ngOnInit() {
		if (!this.zoomLevelService) return;
		this.subscriptions.add(this.zoomLevelService.onChange.pipe(distinctUntilChanged(), skip(1)).subscribe(() => this.closed.emit()));
	}
	ngOnDestroy() {
		this.subscriptions.unsubscribe();
	}
	show(e, x, y, trigger) {
		this.trigger = trigger;
		this.anchorPoint = {
			x,
			y
		};
		this.dropdown.popoverService.openChange.pipe(first((open) => !open)).subscribe(() => {
			this.trigger?.focus();
			this.closed.emit();
		});
		this.dropdown.popoverService.openChange.pipe(first((open) => open)).subscribe(() => this.opened.emit());
		this.dropdown.openAtPoint(this.anchorPoint, trigger);
		this.dropdown.popoverService.openEvent = e;
		this.openingEvent = e;
	}
	ngAfterContentInit() {
		this.menuItems.changes.subscribe(() => {
			this.renderItemSetChange();
			throw new Error(`Dear developer.

            You see this error because the set of menu items has changed.

            Usually, adding or removing an item is causing the menu to shrink or expand suddenly, which is considered a bad UX.

            Please don't try to avoid the error by delaying the opening of the menu. It's going to degrade the performance.

            Instead, show all items and disable those, which are unavailable asynchronously.`);
		});
	}
	close(e) {
		if (this.dropdown.popoverService.open) this.dropdown.popoverService.toggleWithEvent(e);
	}
	handleAction(actionItem) {
		if (actionItem.enabled) {
			if (this.trigger) this.trigger.focus();
			actionItem.handle.next();
		}
	}
	documentContextMenu(event) {
		if (this.dropdownElRef.nativeElement.contains(event.target) || event === this.openingEvent) event.preventDefault();
		else this.close(event);
	}
	renderItemSetChange() {
		this.cdr.markForCheck();
		this.parentMenu?.renderItemSetChange();
	}
	menuHasIcons(menuItems) {
		for (const item of menuItems) if (item.iconClass) return true;
		return false;
	}
	getIconClass(iconClass, menuHasIcons) {
		if (iconClass) return iconClass;
		if (menuHasIcons) return "no-icon-item";
		return "";
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: MenuComponent,
			deps: [
				{ token: ChangeDetectorRef },
				{
					token: ZoomLevelService,
					optional: true
				},
				{
					token: MenuComponent,
					optional: true,
					skipSelf: true
				}
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: MenuComponent,
			isStandalone: false,
			selector: "appfx-menu",
			inputs: { text: "text" },
			outputs: {
				opened: "opened",
				closed: "closed"
			},
			host: { listeners: { "document:contextmenu": "documentContextMenu($event)" } },
			providers: [{
				provide: MenuItem,
				useExisting: forwardRef(() => MenuComponent)
			}],
			queries: [{
				propertyName: "menuItems",
				predicate: MenuItem
			}],
			viewQueries: [{
				propertyName: "dropdown",
				first: true,
				predicate: ClrDropdown,
				descendants: true
			}, {
				propertyName: "dropdownElRef",
				first: true,
				predicate: ClrDropdown,
				descendants: true,
				read: ElementRef
			}],
			usesInheritance: true,
			ngImport: i0,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n<clr-dropdown class=\"app-menu\" [class.zoom4x]=\"currentZoomLevel === ZoomLevel.x4\">\n  <!-- hidden clrDropdownTrigger so the DropdownFocusHandler is instantiated before ClrDropdownMenu-->\n  <!-- otherwise DropdownFocusHandler will miss the openChange emission and won't move the focus to the first item -->\n  <button class=\"appfx-menu-trigger\" clrDropdownTrigger></button>\n  <clr-dropdown-menu #rootDropdownMenu *clrIfOpen [class.fullscreen]=\"currentZoomLevel === ZoomLevel.x4\">\n    <ng-template\n      #menuTemplate\n      let-items\n      let-hasIcons=\"hasIcons\"\n      let-parentMenu=\"parentMenu\"\n      let-parentDropdown=\"parentDropdown\"\n      let-parentText=\"parentText\"\n    >\n      <div class=\"scrollable-content\">\n        <focusable-item-collector [parentMenu]=\"parentMenu\">\n          <ng-container *ngIf=\"parentMenu !== rootDropdownMenu && currentZoomLevel === ZoomLevel.x4\">\n            <div class=\"dropdown-header\" aria-hidden=\"true\">\n              <button class=\"btn-close-submenu\" (click)=\"parentDropdown.popoverService.toggleWithEvent($event)\">\n                <cds-icon size=\"18\" shape=\"angle\" direction=\"left\"></cds-icon>\n              </button>\n              <span class=\"submenu-header-text\">{{ parentText }}</span>\n              <button type=\"button\" class=\"close\" (click)=\"this.close($event)\">\n                <cds-icon class=\"btn-close-menu\" shape=\"window-close\"></cds-icon>\n              </button>\n            </div>\n          </ng-container>\n\n          <ng-container *ngFor=\"let menuItem of $any(items)\" [ngSwitch]=\"menuItem.type\">\n            <ng-container *ngIf=\"!menuItem.hidden\">\n              <!-- header item template -->\n              <div *ngSwitchCase=\"itemTypes.header\" class=\"dropdown-header\" aria-hidden=\"true\">\n                <span class=\"menu-item-icon\" [ngClass]=\"menuItem.iconClass\"></span>\n                <span class=\"title-text\">{{ menuItem.text }}</span>\n                <button\n                  *ngIf=\"currentZoomLevel === ZoomLevel.x4\"\n                  type=\"button\"\n                  class=\"close\"\n                  (click)=\"this.close($event)\"\n                >\n                  <cds-icon class=\"btn-close-menu\" shape=\"window-close\"></cds-icon>\n                </button>\n              </div>\n\n              <!-- action item template -->\n              <button\n                *ngSwitchCase=\"itemTypes.action\"\n                clrDropdownItem\n                appfxFocusableDropdownItem\n                [clrDisabled]=\"!menuItem.enabled\"\n                (click)=\"handleAction(menuItem)\"\n                class=\"menu-item-action\"\n                [attr.data-test-id]=\"menuItem.text\"\n              >\n                <span class=\"menu-item-icon\" [ngClass]=\"getIconClass(menuItem.iconClass, hasIcons)\"></span>\n                <span class=\"menu-item-text\">{{ menuItem.text }}</span>\n                <span class=\"menu-item-shortcut\">{{ menuItem.shortcut }}</span>\n              </button>\n\n              <!-- separator item template -->\n              <div\n                *ngSwitchCase=\"itemTypes.separator\"\n                class=\"dropdown-divider\"\n                role=\"separator\"\n                aria-hidden=\"true\"\n              ></div>\n\n              <!-- nested menu item template -->\n              <ng-container *ngSwitchCase=\"itemTypes.menu\">\n                <clr-dropdown #nestedDropdown>\n                  <button clrDropdownTrigger>\n                    <span class=\"menu-item-icon\" [ngClass]=\"getIconClass(menuItem.iconClass, hasIcons)\"></span\n                    >{{ menuItem.text }}\n                  </button>\n                  <clr-dropdown-menu\n                    #nestedDropdownMenu\n                    appfxFocusableMenu\n                    [class.fullscreen]=\"currentZoomLevel === ZoomLevel.x4\"\n                  >\n                    <ng-template\n                      [ngTemplateOutlet]=\"menuTemplate\"\n                      [ngTemplateOutletContext]=\"{\n                        $implicit: menuItem.menuItems,\n                        hasIcons: menuHasIcons(menuItem.menuItems),\n                        parentMenu: nestedDropdownMenu,\n                        parentDropdown: nestedDropdown,\n                        parentText: menuItem.text,\n                      }\"\n                    >\n                    </ng-template>\n                  </clr-dropdown-menu>\n                </clr-dropdown>\n              </ng-container>\n            </ng-container>\n          </ng-container>\n        </focusable-item-collector>\n      </div>\n    </ng-template>\n    <ng-container\n      [ngTemplateOutlet]=\"menuTemplate\"\n      [ngTemplateOutletContext]=\"{\n        $implicit: menuItems,\n        hasIcons: menuHasIcons(menuItems),\n        parentMenu: rootDropdownMenu,\n        parentDropdown: dropdown,\n        parentText: text,\n      }\"\n    >\n    </ng-container>\n  </clr-dropdown-menu>\n</clr-dropdown>\n",
			styles: ["clr-dropdown-menu div.scrollable-content{position:static;overflow:hidden auto}clr-dropdown-menu .dropdown-header{display:flex}clr-dropdown-menu .dropdown-header .title-text{overflow-wrap:break-word;white-space:normal;min-width:11rem;max-height:21rem}clr-dropdown-menu .dropdown-item.menu-item-action{height:auto}clr-dropdown-menu .dropdown-item.menu-item-action .dropdown-item-content{display:contents}clr-dropdown-menu .dropdown-divider{margin:5px var(--clr-base-horizontal-offset-l)}clr-dropdown{display:block;position:static}.appfx-menu-trigger{display:none}.menu-item-action{display:flex;align-items:center}.menu-item-text{flex:1 1 auto;white-space:pre-line;overflow-wrap:break-word;width:max-content}.menu-item-icon{margin-right:4px;margin-left:0;display:inline-block;flex:0 0 auto}.no-icon-item{width:18px}.menu-item-shortcut{flex:0 0 auto;padding-left:.5rem;opacity:.6}.app-menu .fullscreen{width:100vw;height:100vh}.app-menu.zoom4x clr-dropdown-menu{position:fixed!important;max-width:none;margin:0;border-width:0;border-radius:0;transform:none!important}.app-menu.zoom4x .submenu-header-text{vertical-align:middle}.app-menu.zoom4x .btn-close-submenu{cursor:pointer;margin-right:4px;margin-left:0;margin-top:1px;display:inline-block;border:0;background:transparent;padding:0}.app-menu.zoom4x .btn-close-submenu cds-icon{fill:var(--cds-alias-typography-color-400)}.app-menu.zoom4x .btn-close-menu{margin-top:2px;display:block}\n"],
			dependencies: [
				{
					kind: "component",
					type: i1.ClrDropdown,
					selector: "clr-dropdown",
					inputs: ["clrCloseMenuOnItemClick"]
				},
				{
					kind: "component",
					type: i1.ClrDropdownMenu,
					selector: "clr-dropdown-menu",
					inputs: ["clrPosition"]
				},
				{
					kind: "directive",
					type: i1.ClrDropdownTrigger,
					selector: "[clrDropdownTrigger],[clrDropdownToggle]"
				},
				{
					kind: "directive",
					type: i1.ClrDropdownItem,
					selector: "[clrDropdownItem]",
					inputs: [
						"role",
						"clrDisabled",
						"id"
					]
				},
				{
					kind: "directive",
					type: i2.ClrIfOpen,
					selector: "[clrIfOpen]",
					inputs: ["clrIfOpen"],
					outputs: ["clrIfOpenChange"]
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
				},
				{
					kind: "directive",
					type: i4.NgClass,
					selector: "[ngClass]",
					inputs: ["class", "ngClass"]
				},
				{
					kind: "directive",
					type: i4.NgForOf,
					selector: "[ngFor][ngForOf]",
					inputs: [
						"ngForOf",
						"ngForTrackBy",
						"ngForTemplate"
					]
				},
				{
					kind: "directive",
					type: i4.NgIf,
					selector: "[ngIf]",
					inputs: [
						"ngIf",
						"ngIfThen",
						"ngIfElse"
					]
				},
				{
					kind: "directive",
					type: i4.NgTemplateOutlet,
					selector: "[ngTemplateOutlet]",
					inputs: [
						"ngTemplateOutletContext",
						"ngTemplateOutlet",
						"ngTemplateOutletInjector"
					]
				},
				{
					kind: "directive",
					type: i4.NgSwitch,
					selector: "[ngSwitch]",
					inputs: ["ngSwitch"]
				},
				{
					kind: "directive",
					type: i4.NgSwitchCase,
					selector: "[ngSwitchCase]",
					inputs: ["ngSwitchCase"]
				},
				{
					kind: "directive",
					type: FocusableDropdownItemDirective,
					selector: "[clrDropdownItem][appfxFocusableDropdownItem]"
				},
				{
					kind: "component",
					type: FocusableItemCollectorComponent,
					selector: "focusable-item-collector",
					inputs: ["parentMenu"]
				},
				{
					kind: "directive",
					type: FocusableMenuDirective,
					selector: "clr-dropdown-menu[appfxFocusableMenu]"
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
	type: MenuComponent,
	decorators: [{
		type: Component,
		args: [{
			selector: "appfx-menu",
			standalone: false,
			providers: [{
				provide: MenuItem,
				useExisting: forwardRef(() => MenuComponent)
			}],
			changeDetection: ChangeDetectionStrategy.OnPush,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n<clr-dropdown class=\"app-menu\" [class.zoom4x]=\"currentZoomLevel === ZoomLevel.x4\">\n  <!-- hidden clrDropdownTrigger so the DropdownFocusHandler is instantiated before ClrDropdownMenu-->\n  <!-- otherwise DropdownFocusHandler will miss the openChange emission and won't move the focus to the first item -->\n  <button class=\"appfx-menu-trigger\" clrDropdownTrigger></button>\n  <clr-dropdown-menu #rootDropdownMenu *clrIfOpen [class.fullscreen]=\"currentZoomLevel === ZoomLevel.x4\">\n    <ng-template\n      #menuTemplate\n      let-items\n      let-hasIcons=\"hasIcons\"\n      let-parentMenu=\"parentMenu\"\n      let-parentDropdown=\"parentDropdown\"\n      let-parentText=\"parentText\"\n    >\n      <div class=\"scrollable-content\">\n        <focusable-item-collector [parentMenu]=\"parentMenu\">\n          <ng-container *ngIf=\"parentMenu !== rootDropdownMenu && currentZoomLevel === ZoomLevel.x4\">\n            <div class=\"dropdown-header\" aria-hidden=\"true\">\n              <button class=\"btn-close-submenu\" (click)=\"parentDropdown.popoverService.toggleWithEvent($event)\">\n                <cds-icon size=\"18\" shape=\"angle\" direction=\"left\"></cds-icon>\n              </button>\n              <span class=\"submenu-header-text\">{{ parentText }}</span>\n              <button type=\"button\" class=\"close\" (click)=\"this.close($event)\">\n                <cds-icon class=\"btn-close-menu\" shape=\"window-close\"></cds-icon>\n              </button>\n            </div>\n          </ng-container>\n\n          <ng-container *ngFor=\"let menuItem of $any(items)\" [ngSwitch]=\"menuItem.type\">\n            <ng-container *ngIf=\"!menuItem.hidden\">\n              <!-- header item template -->\n              <div *ngSwitchCase=\"itemTypes.header\" class=\"dropdown-header\" aria-hidden=\"true\">\n                <span class=\"menu-item-icon\" [ngClass]=\"menuItem.iconClass\"></span>\n                <span class=\"title-text\">{{ menuItem.text }}</span>\n                <button\n                  *ngIf=\"currentZoomLevel === ZoomLevel.x4\"\n                  type=\"button\"\n                  class=\"close\"\n                  (click)=\"this.close($event)\"\n                >\n                  <cds-icon class=\"btn-close-menu\" shape=\"window-close\"></cds-icon>\n                </button>\n              </div>\n\n              <!-- action item template -->\n              <button\n                *ngSwitchCase=\"itemTypes.action\"\n                clrDropdownItem\n                appfxFocusableDropdownItem\n                [clrDisabled]=\"!menuItem.enabled\"\n                (click)=\"handleAction(menuItem)\"\n                class=\"menu-item-action\"\n                [attr.data-test-id]=\"menuItem.text\"\n              >\n                <span class=\"menu-item-icon\" [ngClass]=\"getIconClass(menuItem.iconClass, hasIcons)\"></span>\n                <span class=\"menu-item-text\">{{ menuItem.text }}</span>\n                <span class=\"menu-item-shortcut\">{{ menuItem.shortcut }}</span>\n              </button>\n\n              <!-- separator item template -->\n              <div\n                *ngSwitchCase=\"itemTypes.separator\"\n                class=\"dropdown-divider\"\n                role=\"separator\"\n                aria-hidden=\"true\"\n              ></div>\n\n              <!-- nested menu item template -->\n              <ng-container *ngSwitchCase=\"itemTypes.menu\">\n                <clr-dropdown #nestedDropdown>\n                  <button clrDropdownTrigger>\n                    <span class=\"menu-item-icon\" [ngClass]=\"getIconClass(menuItem.iconClass, hasIcons)\"></span\n                    >{{ menuItem.text }}\n                  </button>\n                  <clr-dropdown-menu\n                    #nestedDropdownMenu\n                    appfxFocusableMenu\n                    [class.fullscreen]=\"currentZoomLevel === ZoomLevel.x4\"\n                  >\n                    <ng-template\n                      [ngTemplateOutlet]=\"menuTemplate\"\n                      [ngTemplateOutletContext]=\"{\n                        $implicit: menuItem.menuItems,\n                        hasIcons: menuHasIcons(menuItem.menuItems),\n                        parentMenu: nestedDropdownMenu,\n                        parentDropdown: nestedDropdown,\n                        parentText: menuItem.text,\n                      }\"\n                    >\n                    </ng-template>\n                  </clr-dropdown-menu>\n                </clr-dropdown>\n              </ng-container>\n            </ng-container>\n          </ng-container>\n        </focusable-item-collector>\n      </div>\n    </ng-template>\n    <ng-container\n      [ngTemplateOutlet]=\"menuTemplate\"\n      [ngTemplateOutletContext]=\"{\n        $implicit: menuItems,\n        hasIcons: menuHasIcons(menuItems),\n        parentMenu: rootDropdownMenu,\n        parentDropdown: dropdown,\n        parentText: text,\n      }\"\n    >\n    </ng-container>\n  </clr-dropdown-menu>\n</clr-dropdown>\n",
			styles: ["clr-dropdown-menu div.scrollable-content{position:static;overflow:hidden auto}clr-dropdown-menu .dropdown-header{display:flex}clr-dropdown-menu .dropdown-header .title-text{overflow-wrap:break-word;white-space:normal;min-width:11rem;max-height:21rem}clr-dropdown-menu .dropdown-item.menu-item-action{height:auto}clr-dropdown-menu .dropdown-item.menu-item-action .dropdown-item-content{display:contents}clr-dropdown-menu .dropdown-divider{margin:5px var(--clr-base-horizontal-offset-l)}clr-dropdown{display:block;position:static}.appfx-menu-trigger{display:none}.menu-item-action{display:flex;align-items:center}.menu-item-text{flex:1 1 auto;white-space:pre-line;overflow-wrap:break-word;width:max-content}.menu-item-icon{margin-right:4px;margin-left:0;display:inline-block;flex:0 0 auto}.no-icon-item{width:18px}.menu-item-shortcut{flex:0 0 auto;padding-left:.5rem;opacity:.6}.app-menu .fullscreen{width:100vw;height:100vh}.app-menu.zoom4x clr-dropdown-menu{position:fixed!important;max-width:none;margin:0;border-width:0;border-radius:0;transform:none!important}.app-menu.zoom4x .submenu-header-text{vertical-align:middle}.app-menu.zoom4x .btn-close-submenu{cursor:pointer;margin-right:4px;margin-left:0;margin-top:1px;display:inline-block;border:0;background:transparent;padding:0}.app-menu.zoom4x .btn-close-submenu cds-icon{fill:var(--cds-alias-typography-color-400)}.app-menu.zoom4x .btn-close-menu{margin-top:2px;display:block}\n"]
		}]
	}],
	ctorParameters: () => [
		{ type: ChangeDetectorRef },
		{
			type: ZoomLevelService,
			decorators: [{ type: Optional }]
		},
		{
			type: MenuComponent,
			decorators: [{ type: Optional }, { type: SkipSelf }]
		}
	],
	propDecorators: {
		text: [{ type: Input }],
		opened: [{ type: Output }],
		closed: [{ type: Output }],
		dropdown: [{
			type: ViewChild,
			args: [ClrDropdown]
		}],
		dropdownElRef: [{
			type: ViewChild,
			args: [ClrDropdown, { read: ElementRef }]
		}],
		menuItems: [{
			type: ContentChildren,
			args: [MenuItem]
		}],
		documentContextMenu: [{
			type: HostListener,
			args: ["document:contextmenu", ["$event"]]
		}]
	}
});
var MenuActionComponent = class MenuActionComponent extends MenuItem {
	constructor() {
		super(...arguments);
		this.type = MenuItemType.action;
		this.handle = new EventEmitter(true);
		this.#iconClass = signal(void 0, ...ngDevMode ? [{ debugName: "#iconClass" }] : /* istanbul ignore next */ []);
		this.#text = signal(void 0, ...ngDevMode ? [{ debugName: "#text" }] : /* istanbul ignore next */ []);
		this.#shortcut = signal(void 0, ...ngDevMode ? [{ debugName: "#shortcut" }] : /* istanbul ignore next */ []);
		this.#enabled = signal(true, ...ngDevMode ? [{ debugName: "#enabled" }] : /* istanbul ignore next */ []);
	}
	#iconClass;
	#text;
	#shortcut;
	#enabled;
	get iconClass() {
		return this.#iconClass();
	}
	set iconClass(iconClass) {
		this.#iconClass.set(iconClass);
	}
	get text() {
		return this.#text();
	}
	set text(text) {
		this.#text.set(text);
	}
	get shortcut() {
		return this.#shortcut();
	}
	set shortcut(shortcut) {
		this.#shortcut.set(shortcut);
	}
	get enabled() {
		return this.#enabled();
	}
	set enabled(enabled) {
		this.#enabled.set(enabled);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: MenuActionComponent,
			deps: null,
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: MenuActionComponent,
			isStandalone: false,
			selector: "appfx-menu-action",
			inputs: {
				iconClass: "iconClass",
				text: "text",
				shortcut: "shortcut",
				enabled: "enabled"
			},
			outputs: { handle: "handle" },
			providers: [{
				provide: MenuItem,
				useExisting: forwardRef(() => MenuActionComponent)
			}],
			usesInheritance: true,
			ngImport: i0,
			template: "",
			isInline: true,
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: MenuActionComponent,
	decorators: [{
		type: Component,
		args: [{
			selector: "appfx-menu-action",
			standalone: false,
			template: "",
			providers: [{
				provide: MenuItem,
				useExisting: forwardRef(() => MenuActionComponent)
			}],
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	propDecorators: {
		handle: [{ type: Output }],
		iconClass: [{ type: Input }],
		text: [{ type: Input }],
		shortcut: [{ type: Input }],
		enabled: [{ type: Input }]
	}
});
var MenuHeaderComponent = class MenuHeaderComponent extends MenuItem {
	constructor() {
		super(...arguments);
		this.type = MenuItemType.header;
		this.#iconClass = signal(void 0, ...ngDevMode ? [{ debugName: "#iconClass" }] : /* istanbul ignore next */ []);
		this.#text = signal(void 0, ...ngDevMode ? [{ debugName: "#text" }] : /* istanbul ignore next */ []);
	}
	#iconClass;
	#text;
	get iconClass() {
		return this.#iconClass();
	}
	set iconClass(iconClass) {
		this.#iconClass.set(iconClass);
	}
	get text() {
		return this.#text();
	}
	set text(text) {
		this.#text.set(text);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: MenuHeaderComponent,
			deps: null,
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: MenuHeaderComponent,
			isStandalone: false,
			selector: "appfx-menu-header",
			inputs: {
				iconClass: "iconClass",
				text: "text"
			},
			providers: [{
				provide: MenuItem,
				useExisting: forwardRef(() => MenuHeaderComponent)
			}],
			usesInheritance: true,
			ngImport: i0,
			template: "",
			isInline: true,
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: MenuHeaderComponent,
	decorators: [{
		type: Component,
		args: [{
			selector: "appfx-menu-header",
			standalone: false,
			template: "",
			providers: [{
				provide: MenuItem,
				useExisting: forwardRef(() => MenuHeaderComponent)
			}],
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	propDecorators: {
		iconClass: [{ type: Input }],
		text: [{ type: Input }]
	}
});
var MenuSeparatorComponent = class MenuSeparatorComponent extends MenuItem {
	constructor() {
		super(...arguments);
		this.type = MenuItemType.separator;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: MenuSeparatorComponent,
			deps: null,
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: MenuSeparatorComponent,
			isStandalone: false,
			selector: "appfx-menu-separator",
			providers: [{
				provide: MenuItem,
				useExisting: forwardRef(() => MenuSeparatorComponent)
			}],
			usesInheritance: true,
			ngImport: i0,
			template: "",
			isInline: true,
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: MenuSeparatorComponent,
	decorators: [{
		type: Component,
		args: [{
			selector: "appfx-menu-separator",
			standalone: false,
			template: "",
			providers: [{
				provide: MenuItem,
				useExisting: forwardRef(() => MenuSeparatorComponent)
			}],
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}]
});
var AppfxMenuModule = class AppfxMenuModule {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: AppfxMenuModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: AppfxMenuModule,
			declarations: [
				FocusableDropdownItemDirective,
				FocusableItemCollectorComponent,
				FocusableMenuDirective,
				MenuActionComponent,
				MenuComponent,
				MenuHeaderComponent,
				MenuOutletComponent,
				MenuSeparatorComponent
			],
			imports: [ClrDropdownModule, CommonModule],
			exports: [
				MenuActionComponent,
				MenuComponent,
				MenuHeaderComponent,
				MenuOutletComponent,
				MenuSeparatorComponent
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: AppfxMenuModule,
			providers: [ZoomLevelService],
			imports: [ClrDropdownModule, CommonModule]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: AppfxMenuModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [ClrDropdownModule, CommonModule],
			declarations: [
				FocusableDropdownItemDirective,
				FocusableItemCollectorComponent,
				FocusableMenuDirective,
				MenuActionComponent,
				MenuComponent,
				MenuHeaderComponent,
				MenuOutletComponent,
				MenuSeparatorComponent
			],
			providers: [ZoomLevelService],
			exports: [
				MenuActionComponent,
				MenuComponent,
				MenuHeaderComponent,
				MenuOutletComponent,
				MenuSeparatorComponent
			]
		}]
	}]
});
export { AppfxMenuModule, MenuActionComponent, MenuComponent, MenuHeaderComponent, MenuItem, MenuItemType, MenuOutletComponent, MenuOutletService, MenuSeparatorComponent, NestedMenu };

//# sourceMappingURL=clr-addons-menu.mjs.map