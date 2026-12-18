import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, Directive, ElementRef, HostListener, Inject, Injectable, Input, NgModule, Optional, Renderer2, signal } from "@angular/core";
import { ClrIfOpen, ClrPopoverCommonModule, ClrPopoverContent, ClrPopoverHostDirective, ClrPopoverPosition, ClrPopoverService, ClrPopoverType, POPOVER_HOST_ORIGIN, TOOLTIP_POSITIONS } from "@clr/angular/popover/common";
import { uniqueIdFactory } from "@clr/angular/utils";
import { CommonModule } from "@angular/common";
import { ClrIcon } from "@clr/angular/icon";
var TooltipIdService = class TooltipIdService {
	constructor() {
		this.id = signal(void 0, ...ngDevMode ? [{ debugName: "id" }] : /* istanbul ignore next */ []);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: TooltipIdService,
			deps: [],
			target: i0.ɵɵFactoryTarget.Injectable
		});
	}
	static {
		this.ɵprov = i0.ɵɵngDeclareInjectable({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: TooltipIdService
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: TooltipIdService,
	decorators: [{ type: Injectable }]
});
var TooltipMouseService = class TooltipMouseService {
	constructor(popoverService) {
		this.popoverService = popoverService;
		this.mouseOutDelay = 100;
		this.mouseOverTrigger = false;
		this.mouseOverContent = false;
	}
	onMouseEnterTrigger() {
		this.mouseOverTrigger = true;
		this.popoverService.open = true;
	}
	onMouseLeaveTrigger() {
		this.mouseOverTrigger = false;
		this.hideIfMouseOut();
	}
	onMouseEnterContent() {
		this.mouseOverContent = true;
	}
	onMouseLeaveContent() {
		this.mouseOverContent = false;
		this.hideIfMouseOut();
	}
	hideIfMouseOut() {
		setTimeout(() => {
			if (!this.mouseOverTrigger && !this.mouseOverContent) this.popoverService.open = false;
		}, this.mouseOutDelay);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: TooltipMouseService,
			deps: [{ token: ClrPopoverService }],
			target: i0.ɵɵFactoryTarget.Injectable
		});
	}
	static {
		this.ɵprov = i0.ɵɵngDeclareInjectable({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: TooltipMouseService
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: TooltipMouseService,
	decorators: [{ type: Injectable }],
	ctorParameters: () => [{ type: ClrPopoverService }]
});
var ClrTooltip = class ClrTooltip {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTooltip,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrTooltip,
			isStandalone: false,
			selector: "clr-tooltip",
			host: { properties: { "class.clr-tooltip-container": "true" } },
			providers: [TooltipIdService, TooltipMouseService],
			hostDirectives: [{ directive: ClrPopoverHostDirective }],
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
	type: ClrTooltip,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-tooltip",
			template: `<ng-content></ng-content>`,
			host: { "[class.clr-tooltip-container]": "true" },
			providers: [TooltipIdService, TooltipMouseService],
			hostDirectives: [ClrPopoverHostDirective],
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}]
});
var ClrTooltipTrigger = class ClrTooltipTrigger {
	constructor(popoverService, tooltipIdService, tooltipMouseService, element) {
		this.popoverService = popoverService;
		this.tooltipIdService = tooltipIdService;
		this.tooltipMouseService = tooltipMouseService;
		popoverService.origin = element;
	}
	showTooltip() {
		this.popoverService.open = true;
	}
	hideTooltip() {
		this.popoverService.open = false;
	}
	onMouseEnter() {
		this.tooltipMouseService.onMouseEnterTrigger();
	}
	onMouseLeave() {
		this.tooltipMouseService.onMouseLeaveTrigger();
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTooltipTrigger,
			deps: [
				{ token: ClrPopoverService },
				{ token: TooltipIdService },
				{ token: TooltipMouseService },
				{ token: ElementRef }
			],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrTooltipTrigger,
			isStandalone: false,
			selector: "[clrTooltipTrigger]",
			host: {
				attributes: { "tabindex": "0" },
				listeners: {
					"focus": "showTooltip()",
					"blur": "hideTooltip()",
					"mouseenter": "onMouseEnter()",
					"mouseleave": "onMouseLeave()"
				},
				properties: {
					"class.tooltip-trigger": "true",
					"attr.aria-describedby": "tooltipIdService.id()",
					"attr.role": "\"button\""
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
	type: ClrTooltipTrigger,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrTooltipTrigger]",
			host: {
				tabindex: "0",
				"[class.tooltip-trigger]": "true",
				"[attr.aria-describedby]": "tooltipIdService.id()",
				"[attr.role]": "\"button\""
			},
			standalone: false
		}]
	}],
	ctorParameters: () => [
		{ type: ClrPopoverService },
		{ type: TooltipIdService },
		{ type: TooltipMouseService },
		{ type: ElementRef }
	],
	propDecorators: {
		showTooltip: [{
			type: HostListener,
			args: ["focus"]
		}],
		hideTooltip: [{
			type: HostListener,
			args: ["blur"]
		}],
		onMouseEnter: [{
			type: HostListener,
			args: ["mouseenter"]
		}],
		onMouseLeave: [{
			type: HostListener,
			args: ["mouseleave"]
		}]
	}
});
const SIZES = [
	"xs",
	"sm",
	"md",
	"lg"
];
const defaultPosition = ClrPopoverPosition.RIGHT;
const defaultSize = "sm";
var ClrTooltipContent = class ClrTooltipContent {
	constructor(parentHost, tooltipIdService, el, renderer, popoverService, tooltipMouseService, popoverContent) {
		this.tooltipIdService = tooltipIdService;
		this.el = el;
		this.renderer = renderer;
		this.tooltipMouseService = tooltipMouseService;
		this.popoverContent = popoverContent;
		this._id = signal("", ...ngDevMode ? [{ debugName: "_id" }] : /* istanbul ignore next */ []);
		popoverService.panelClass.push("clr-tooltip-container");
		popoverContent.contentType = ClrPopoverType.TOOLTIP;
		popoverContent.scrollToClose = true;
		if (!parentHost) throw new Error("clr-tooltip-content should only be used inside of a clr-tooltip");
		this.id = uniqueIdFactory();
	}
	get id() {
		return this._id();
	}
	set id(value) {
		const id = value || "";
		this._id.set(id);
		this.tooltipIdService.id.set(id);
	}
	get position() {
		return this._position;
	}
	set position(value) {
		const posIndex = TOOLTIP_POSITIONS.indexOf(value);
		this._position = value && posIndex > -1 ? TOOLTIP_POSITIONS[posIndex] : defaultPosition;
		this.popoverContent.contentAt = this._position;
	}
	get size() {
		return this._size;
	}
	set size(value) {
		const oldSize = this._size;
		const newSize = SIZES.includes(value) ? value : defaultSize;
		this._size = newSize;
		this.updateCssClass({
			oldClass: `tooltip-${oldSize}`,
			newClass: `tooltip-${newSize}`
		});
	}
	ngOnInit() {
		this.size = this.size || defaultSize;
		this.position = this.position || defaultPosition;
	}
	ngOnDestroy() {
		if (this.tooltipIdService.id() === this.id) this.tooltipIdService.id.set(void 0);
	}
	onMouseEnter() {
		this.tooltipMouseService.onMouseEnterContent();
	}
	onMouseLeave() {
		this.tooltipMouseService.onMouseLeaveContent();
	}
	updateCssClass({ oldClass, newClass }) {
		this.renderer.removeClass(this.el.nativeElement, oldClass);
		this.renderer.addClass(this.el.nativeElement, newClass);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTooltipContent,
			deps: [
				{
					token: POPOVER_HOST_ORIGIN,
					optional: true
				},
				{ token: TooltipIdService },
				{ token: ElementRef },
				{ token: Renderer2 },
				{ token: ClrPopoverService },
				{ token: TooltipMouseService },
				{ token: ClrPopoverContent }
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrTooltipContent,
			isStandalone: false,
			selector: "clr-tooltip-content",
			inputs: {
				id: "id",
				position: ["clrPosition", "position"],
				size: ["clrSize", "size"]
			},
			host: {
				listeners: {
					"mouseenter": "onMouseEnter()",
					"mouseleave": "onMouseLeave()"
				},
				properties: {
					"class.tooltip-content": "true",
					"style.opacity": "1",
					"attr.role": "\"tooltip\"",
					"id": "id"
				}
			},
			hostDirectives: [{ directive: ClrPopoverContent }],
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
	type: ClrTooltipContent,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-tooltip-content",
			template: `<ng-content></ng-content>`,
			host: {
				"[class.tooltip-content]": "true",
				"[style.opacity]": "1",
				"[attr.role]": "\"tooltip\"",
				"[id]": "id"
			},
			standalone: false,
			hostDirectives: [ClrPopoverContent],
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	ctorParameters: () => [
		{
			type: ElementRef,
			decorators: [{ type: Optional }, {
				type: Inject,
				args: [POPOVER_HOST_ORIGIN]
			}]
		},
		{ type: TooltipIdService },
		{ type: ElementRef },
		{ type: Renderer2 },
		{ type: ClrPopoverService },
		{ type: TooltipMouseService },
		{ type: ClrPopoverContent }
	],
	propDecorators: {
		id: [{ type: Input }],
		position: [{
			type: Input,
			args: ["clrPosition"]
		}],
		size: [{
			type: Input,
			args: ["clrSize"]
		}],
		onMouseEnter: [{
			type: HostListener,
			args: ["mouseenter"]
		}],
		onMouseLeave: [{
			type: HostListener,
			args: ["mouseleave"]
		}]
	}
});
const CLR_TOOLTIP_DIRECTIVES = [
	ClrTooltip,
	ClrTooltipTrigger,
	ClrTooltipContent
];
var ClrTooltipModule = class ClrTooltipModule {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTooltipModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTooltipModule,
			declarations: [
				ClrTooltip,
				ClrTooltipTrigger,
				ClrTooltipContent
			],
			imports: [
				CommonModule,
				ClrIcon,
				ClrPopoverCommonModule
			],
			exports: [
				ClrTooltip,
				ClrTooltipTrigger,
				ClrTooltipContent,
				ClrIfOpen,
				ClrIcon
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTooltipModule,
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
	type: ClrTooltipModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				ClrIcon,
				ClrPopoverCommonModule
			],
			declarations: [CLR_TOOLTIP_DIRECTIVES],
			exports: [
				CLR_TOOLTIP_DIRECTIVES,
				ClrIfOpen,
				ClrIcon
			]
		}]
	}]
});
export { CLR_TOOLTIP_DIRECTIVES, ClrTooltip, ClrTooltipContent, ClrTooltipModule, ClrTooltipTrigger };

//# sourceMappingURL=clr-angular-popover-tooltip.mjs.map