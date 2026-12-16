import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, ContentChild, ContentChildren, Directive, ElementRef, Injector, Input, NgModule, Optional, Renderer2, Self, ViewContainerRef, signal } from "@angular/core";
import { NgControl } from "@angular/forms";
import * as i1$1 from "@clr/angular/forms/common";
import { ClrAbstractContainer, ClrCommonFormsModule, ClrControlLabel, ContainerIdService, ControlClassService, ControlIdService, LayoutService, NgControlService, WrappedFormControl } from "@clr/angular/forms/common";
import { ClrHostWrappingModule, uniqueIdFactory } from "@clr/angular/utils";
import * as i1 from "@angular/common";
import { CommonModule } from "@angular/common";
import { ClarityIcons, ClrIcon, errorStandardIcon, successStandardIcon } from "@clr/angular/icon";
var ClrRadioWrapper = class ClrRadioWrapper {
	ngOnInit() {
		if (this.label) this.label.disableGrid();
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrRadioWrapper,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrRadioWrapper,
			isStandalone: false,
			selector: "clr-radio-wrapper",
			host: { properties: { "class.clr-radio-wrapper": "true" } },
			providers: [ControlIdService],
			queries: [{
				propertyName: "label",
				first: true,
				predicate: ClrControlLabel,
				descendants: true,
				static: true
			}],
			ngImport: i0,
			template: `
    <ng-content select="[clrRadio]"></ng-content>
    <ng-content select="label"></ng-content>
    @if (!label) {
      <label></label>
    }
  `,
			isInline: true,
			dependencies: [{
				kind: "directive",
				type: i1$1.ClrControlLabel,
				selector: "label",
				inputs: ["id", "for"]
			}],
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrRadioWrapper,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-radio-wrapper",
			template: `
    <ng-content select="[clrRadio]"></ng-content>
    <ng-content select="label"></ng-content>
    @if (!label) {
      <label></label>
    }
  `,
			host: { "[class.clr-radio-wrapper]": "true" },
			providers: [ControlIdService],
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	propDecorators: { label: [{
		type: ContentChild,
		args: [ClrControlLabel, { static: true }]
	}] }
});
var ClrRadio = class ClrRadio extends WrappedFormControl {
	constructor(vcr, injector, control, renderer, el) {
		super(vcr, ClrRadioWrapper, injector, control, renderer, el);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrRadio,
			deps: [
				{ token: ViewContainerRef },
				{ token: Injector },
				{
					token: NgControl,
					optional: true,
					self: true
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
			type: ClrRadio,
			isStandalone: false,
			selector: "[clrRadio]",
			usesInheritance: true,
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrRadio,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrRadio]",
			standalone: false
		}]
	}],
	ctorParameters: () => [
		{ type: ViewContainerRef },
		{ type: Injector },
		{
			type: NgControl,
			decorators: [{ type: Self }, { type: Optional }]
		},
		{ type: Renderer2 },
		{ type: ElementRef }
	]
});
var ClrRadioContainer = class ClrRadioContainer extends ClrAbstractContainer {
	constructor(layoutService, controlClassService, ngControlService) {
		super(layoutService, controlClassService, ngControlService);
		this.layoutService = layoutService;
		this.controlClassService = controlClassService;
		this.ngControlService = ngControlService;
		this.role = null;
		this.ariaLabelledBy = null;
		this.inline = signal(false, ...ngDevMode ? [{ debugName: "inline" }] : /* istanbul ignore next */ []);
		this._generatedId = uniqueIdFactory();
	}
	get clrInline() {
		return this.inline();
	}
	set clrInline(value) {
		if (typeof value === "string") this.inline.set(value === "false" ? false : true);
		else this.inline.set(!!value);
	}
	ngAfterContentInit() {
		this.setAriaRoles();
		this.setAriaLabelledBy();
	}
	setAriaRoles() {
		this.role = this.radios.length ? "radiogroup" : null;
	}
	setAriaLabelledBy() {
		if (this.label && !this.label.idAttr) this.label.idAttr = this._generatedId;
		this.ariaLabelledBy = this.radios?.length && this.label?.idAttr ? this.label.idAttr : null;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrRadioContainer,
			deps: [
				{
					token: LayoutService,
					optional: true
				},
				{ token: ControlClassService },
				{ token: NgControlService }
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrRadioContainer,
			isStandalone: false,
			selector: "clr-radio-container",
			inputs: { clrInline: "clrInline" },
			host: { properties: {
				"class.clr-form-control": "true",
				"class.clr-form-control-disabled": "control?.disabled",
				"class.clr-row": "addGrid()",
				"attr.role": "role",
				"attr.aria-labelledby": "ariaLabelledBy"
			} },
			providers: [
				NgControlService,
				ControlClassService,
				ContainerIdService
			],
			queries: [{
				propertyName: "radios",
				predicate: ClrRadio,
				descendants: true
			}],
			usesInheritance: true,
			ngImport: i0,
			template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [class.clr-control-inline]="clrInline" [ngClass]="controlClass()">
      <ng-content select="clr-radio-wrapper"></ng-content>
      @if (showHelper) {
        <div class="clr-subtext-wrapper">
          <ng-content select="clr-control-helper"></ng-content>
        </div>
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
			dependencies: [{
				kind: "directive",
				type: i1.NgClass,
				selector: "[ngClass]",
				inputs: ["class", "ngClass"]
			}, {
				kind: "directive",
				type: i1$1.ClrControlLabel,
				selector: "label",
				inputs: ["id", "for"]
			}],
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrRadioContainer,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-radio-container",
			template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [class.clr-control-inline]="clrInline" [ngClass]="controlClass()">
      <ng-content select="clr-radio-wrapper"></ng-content>
      @if (showHelper) {
        <div class="clr-subtext-wrapper">
          <ng-content select="clr-control-helper"></ng-content>
        </div>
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
				"[class.clr-row]": "addGrid()",
				"[attr.role]": "role",
				"[attr.aria-labelledby]": "ariaLabelledBy"
			},
			providers: [
				NgControlService,
				ControlClassService,
				ContainerIdService
			],
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	ctorParameters: () => [
		{
			type: LayoutService,
			decorators: [{ type: Optional }]
		},
		{ type: ControlClassService },
		{ type: NgControlService }
	],
	propDecorators: {
		radios: [{
			type: ContentChildren,
			args: [ClrRadio, { descendants: true }]
		}],
		clrInline: [{ type: Input }]
	}
});
var ClrRadioModule = class ClrRadioModule {
	constructor() {
		ClarityIcons.addIcons(successStandardIcon, errorStandardIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrRadioModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrRadioModule,
			declarations: [
				ClrRadio,
				ClrRadioContainer,
				ClrRadioWrapper
			],
			imports: [
				CommonModule,
				ClrCommonFormsModule,
				ClrHostWrappingModule,
				ClrIcon
			],
			exports: [
				ClrCommonFormsModule,
				ClrRadio,
				ClrRadioContainer,
				ClrRadioWrapper
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrRadioModule,
			imports: [
				CommonModule,
				ClrCommonFormsModule,
				ClrHostWrappingModule,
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
	type: ClrRadioModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				ClrCommonFormsModule,
				ClrHostWrappingModule,
				ClrIcon
			],
			declarations: [
				ClrRadio,
				ClrRadioContainer,
				ClrRadioWrapper
			],
			exports: [
				ClrCommonFormsModule,
				ClrRadio,
				ClrRadioContainer,
				ClrRadioWrapper
			]
		}]
	}],
	ctorParameters: () => []
});
export { ClrRadio, ClrRadioContainer, ClrRadioModule, ClrRadioWrapper };

//# sourceMappingURL=clr-angular-forms-radio.mjs.map