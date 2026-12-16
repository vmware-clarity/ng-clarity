import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, Directive, ElementRef, HostListener, Injectable, Injector, Input, NgModule, Optional, Renderer2, Self, ViewContainerRef, signal } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import { NgControl } from "@angular/forms";
import * as i2 from "@clr/angular/forms/common";
import { ClrAbstractContainer, ClrCommonFormsModule, ControlClassService, ControlIdService, FormsFocusService, LayoutService, NgControlService, WrappedFormControl } from "@clr/angular/forms/common";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import * as i1 from "@angular/common";
import { CommonModule } from "@angular/common";
import * as i3 from "@clr/angular/icon";
import { ClarityIcons, ClrIcon, angleIcon, errorStandardIcon, successStandardIcon } from "@clr/angular/icon";
import { ClrInputModule } from "@clr/angular/forms/input";
let counter = 0;
var DatalistIdService = class DatalistIdService {
	constructor() {
		this._id = "clr-datalist-" + ++counter;
		this._idChange = new BehaviorSubject(this._id);
	}
	get id() {
		return this._id;
	}
	set id(value) {
		this._id = value;
		this._idChange.next(value);
	}
	get idChange() {
		return this._idChange.asObservable();
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: DatalistIdService,
			deps: [],
			target: i0.ɵɵFactoryTarget.Injectable
		});
	}
	static {
		this.ɵprov = i0.ɵɵngDeclareInjectable({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: DatalistIdService
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: DatalistIdService,
	decorators: [{ type: Injectable }]
});
var ClrDatalist = class ClrDatalist {
	constructor(datalistIdService) {
		this.datalistIdService = datalistIdService;
		this.subscriptions = [];
	}
	set id(idValue) {
		if (!!idValue && this.datalistIdService) {
			this.datalistId = idValue;
			this.datalistIdService.id = idValue;
		} else if (idValue) this.datalistId = idValue;
	}
	ngAfterContentInit() {
		if (!this.datalistIdService) return;
		this.subscriptions.push(this.datalistIdService.idChange.subscribe((id) => this.datalistId = id));
	}
	ngOnDestroy() {
		this.subscriptions.forEach((sub) => sub.unsubscribe());
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrDatalist,
			deps: [{
				token: DatalistIdService,
				optional: true
			}],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrDatalist,
			isStandalone: false,
			selector: "datalist",
			inputs: { id: "id" },
			host: { properties: { "id": "datalistId" } },
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrDatalist,
	decorators: [{
		type: Directive,
		args: [{
			selector: "datalist",
			host: { "[id]": "datalistId" },
			standalone: false
		}]
	}],
	ctorParameters: () => [{
		type: DatalistIdService,
		decorators: [{ type: Optional }]
	}],
	propDecorators: { id: [{ type: Input }] }
});
var ClrDatalistContainer = class ClrDatalistContainer extends ClrAbstractContainer {
	constructor(controlClassService, layoutService, ngControlService, focusService) {
		super(layoutService, controlClassService, ngControlService);
		this._focus = signal(false, ...ngDevMode ? [{ debugName: "_focus" }] : /* istanbul ignore next */ []);
		focusService.focusChange.pipe(takeUntilDestroyed()).subscribe((state) => this.focus = state);
	}
	get focus() {
		return this._focus();
	}
	set focus(state) {
		this._focus.set(state);
	}
	showPicker(datalist) {
		const datalistInput = datalist.querySelector("input[clrDatalistInput]");
		if (datalistInput) {
			datalistInput.focus();
			datalistInput.showPicker();
		}
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrDatalistContainer,
			deps: [
				{ token: ControlClassService },
				{
					token: LayoutService,
					optional: true
				},
				{ token: NgControlService },
				{ token: FormsFocusService }
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrDatalistContainer,
			isStandalone: false,
			selector: "clr-datalist-container",
			host: { properties: {
				"class.clr-form-control": "true",
				"class.clr-form-control-disabled": "control?.disabled",
				"class.clr-row": "addGrid()"
			} },
			providers: [
				ControlClassService,
				ControlIdService,
				FormsFocusService,
				NgControlService,
				DatalistIdService
			],
			usesInheritance: true,
			ngImport: i0,
			template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [ngClass]="controlClass()">
      <div class="clr-input-wrapper">
        <div class="clr-input-group" [class.clr-focus]="focus" #datalist>
          <ng-content select="[clrDatalistInput]"></ng-content>
          <ng-content select="datalist"></ng-content>
          <cds-icon shape="angle" class="clr-datalist-caret" direction="down" (click)="showPicker(datalist)"></cds-icon>
        </div>
      </div>
      @if (showHelper) {
        <ng-content select="clr-control-helper"></ng-content>
      }
      @if (showInvalid) {
        <ng-content select="clr-control-error"></ng-content>
      }
      @if (showValid) {
        <ng-content select="clr-control-success"></ng-content>
      }
    </div>
  `,
			isInline: true,
			dependencies: [
				{
					kind: "directive",
					type: i1.NgClass,
					selector: "[ngClass]",
					inputs: ["class", "ngClass"]
				},
				{
					kind: "directive",
					type: i2.ClrControlLabel,
					selector: "label",
					inputs: ["id", "for"]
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
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrDatalistContainer,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-datalist-container",
			template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [ngClass]="controlClass()">
      <div class="clr-input-wrapper">
        <div class="clr-input-group" [class.clr-focus]="focus" #datalist>
          <ng-content select="[clrDatalistInput]"></ng-content>
          <ng-content select="datalist"></ng-content>
          <cds-icon shape="angle" class="clr-datalist-caret" direction="down" (click)="showPicker(datalist)"></cds-icon>
        </div>
      </div>
      @if (showHelper) {
        <ng-content select="clr-control-helper"></ng-content>
      }
      @if (showInvalid) {
        <ng-content select="clr-control-error"></ng-content>
      }
      @if (showValid) {
        <ng-content select="clr-control-success"></ng-content>
      }
    </div>
  `,
			host: {
				"[class.clr-form-control]": "true",
				"[class.clr-form-control-disabled]": "control?.disabled",
				"[class.clr-row]": "addGrid()"
			},
			providers: [
				ControlClassService,
				ControlIdService,
				FormsFocusService,
				NgControlService,
				DatalistIdService
			],
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	ctorParameters: () => [
		{ type: ControlClassService },
		{
			type: LayoutService,
			decorators: [{ type: Optional }]
		},
		{ type: NgControlService },
		{ type: FormsFocusService }
	]
});
var ClrDatalistInput = class ClrDatalistInput extends WrappedFormControl {
	constructor(focusService, vcr, injector, control, renderer, el, datalistIdService) {
		super(vcr, ClrDatalistContainer, injector, control, renderer, el);
		this.focusService = focusService;
		this.datalistIdService = datalistIdService;
		if (!focusService) throw new Error("clrDatalist requires being wrapped in <clr-datalist-container>");
	}
	ngAfterContentInit() {
		this.subscriptions.push(this.datalistIdService.idChange.subscribe((id) => this.listValue = id));
	}
	triggerFocus() {
		if (this.focusService) this.focusService.focused = true;
	}
	triggerValidation() {
		super.triggerValidation();
		if (this.focusService) this.focusService.focused = false;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrDatalistInput,
			deps: [
				{
					token: FormsFocusService,
					optional: true
				},
				{ token: ViewContainerRef },
				{ token: Injector },
				{
					token: NgControl,
					optional: true,
					self: true
				},
				{ token: Renderer2 },
				{ token: ElementRef },
				{ token: DatalistIdService }
			],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrDatalistInput,
			isStandalone: false,
			selector: "[clrDatalistInput]",
			host: {
				listeners: { "focus": "triggerFocus()" },
				properties: {
					"class.clr-input": "true",
					"attr.list": "listValue"
				}
			},
			usesInheritance: true,
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrDatalistInput,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrDatalistInput]",
			host: {
				"[class.clr-input]": "true",
				"[attr.list]": "listValue"
			},
			standalone: false
		}]
	}],
	ctorParameters: () => [
		{
			type: FormsFocusService,
			decorators: [{ type: Optional }]
		},
		{ type: ViewContainerRef },
		{ type: Injector },
		{
			type: NgControl,
			decorators: [{ type: Self }, { type: Optional }]
		},
		{ type: Renderer2 },
		{ type: ElementRef },
		{ type: DatalistIdService }
	],
	propDecorators: { triggerFocus: [{
		type: HostListener,
		args: ["focus"]
	}] }
});
var ClrDatalistModule = class ClrDatalistModule {
	constructor() {
		ClarityIcons.addIcons(angleIcon, successStandardIcon, errorStandardIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrDatalistModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrDatalistModule,
			declarations: [
				ClrDatalist,
				ClrDatalistInput,
				ClrDatalistContainer
			],
			imports: [
				CommonModule,
				ClrInputModule,
				ClrIcon
			],
			exports: [
				ClrCommonFormsModule,
				ClrDatalist,
				ClrDatalistInput,
				ClrDatalistContainer
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrDatalistModule,
			imports: [
				CommonModule,
				ClrInputModule,
				ClrIcon,
				ClrCommonFormsModule
			]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrDatalistModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				ClrInputModule,
				ClrIcon
			],
			declarations: [
				ClrDatalist,
				ClrDatalistInput,
				ClrDatalistContainer
			],
			exports: [
				ClrCommonFormsModule,
				ClrDatalist,
				ClrDatalistInput,
				ClrDatalistContainer
			]
		}]
	}],
	ctorParameters: () => []
});
export { ClrDatalist, ClrDatalistContainer, ClrDatalistInput, ClrDatalistModule, DatalistIdService };

//# sourceMappingURL=clr-angular-forms-datalist.mjs.map