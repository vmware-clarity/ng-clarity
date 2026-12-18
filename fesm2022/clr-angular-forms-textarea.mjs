import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, Directive, ElementRef, Injector, NgModule, Optional, Renderer2, Self, ViewContainerRef } from "@angular/core";
import { FormsModule, NgControl } from "@angular/forms";
import * as i2 from "@clr/angular/forms/common";
import { ClrAbstractContainer, ClrCommonFormsModule, ControlClassService, ControlIdService, NgControlService, WrappedFormControl } from "@clr/angular/forms/common";
import * as i1 from "@angular/common";
import { CommonModule } from "@angular/common";
import { ClarityIcons, ClrIcon, errorStandardIcon, successStandardIcon } from "@clr/angular/icon";
var ClrTextareaContainer = class ClrTextareaContainer extends ClrAbstractContainer {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTextareaContainer,
			deps: null,
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrTextareaContainer,
			isStandalone: false,
			selector: "clr-textarea-container",
			host: { properties: {
				"class.clr-form-control": "true",
				"class.clr-form-control-disabled": "control?.disabled",
				"class.clr-row": "addGrid()"
			} },
			providers: [
				NgControlService,
				ControlIdService,
				ControlClassService
			],
			usesInheritance: true,
			ngImport: i0,
			template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [ngClass]="controlClass()">
      <div class="clr-textarea-wrapper">
        <ng-content select="[clrTextarea]"></ng-content>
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
			dependencies: [{
				kind: "directive",
				type: i1.NgClass,
				selector: "[ngClass]",
				inputs: ["class", "ngClass"]
			}, {
				kind: "directive",
				type: i2.ClrControlLabel,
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
	type: ClrTextareaContainer,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-textarea-container",
			template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [ngClass]="controlClass()">
      <div class="clr-textarea-wrapper">
        <ng-content select="[clrTextarea]"></ng-content>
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
				NgControlService,
				ControlIdService,
				ControlClassService
			],
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}]
});
var ClrTextarea = class ClrTextarea extends WrappedFormControl {
	constructor(vcr, injector, control, renderer, el) {
		super(vcr, ClrTextareaContainer, injector, control, renderer, el);
		this.index = 1;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTextarea,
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
			type: ClrTextarea,
			isStandalone: false,
			selector: "[clrTextarea]",
			host: { properties: { "class.clr-textarea": "true" } },
			usesInheritance: true,
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrTextarea,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrTextarea]",
			host: { "[class.clr-textarea]": "true" },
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
var ClrTextareaModule = class ClrTextareaModule {
	constructor() {
		ClarityIcons.addIcons(successStandardIcon, errorStandardIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTextareaModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTextareaModule,
			declarations: [ClrTextarea, ClrTextareaContainer],
			imports: [
				CommonModule,
				FormsModule,
				ClrIcon,
				ClrCommonFormsModule
			],
			exports: [
				ClrCommonFormsModule,
				ClrTextarea,
				ClrTextareaContainer
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrTextareaModule,
			imports: [
				CommonModule,
				FormsModule,
				ClrIcon,
				ClrCommonFormsModule,
				ClrCommonFormsModule
			]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrTextareaModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				FormsModule,
				ClrIcon,
				ClrCommonFormsModule
			],
			declarations: [ClrTextarea, ClrTextareaContainer],
			exports: [
				ClrCommonFormsModule,
				ClrTextarea,
				ClrTextareaContainer
			]
		}]
	}],
	ctorParameters: () => []
});
export { ClrTextarea, ClrTextareaContainer, ClrTextareaModule };

//# sourceMappingURL=clr-angular-forms-textarea.mjs.map