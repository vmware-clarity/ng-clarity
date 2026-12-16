import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, ContentChild, Directive, ElementRef, HostListener, Injector, NgModule, Optional, Renderer2, Self, ViewContainerRef, forwardRef, signal } from "@angular/core";
import { FormsModule, NgControl } from "@angular/forms";
import * as i3 from "@clr/angular/forms/common";
import { ClrAbstractContainer, ClrCommonFormsModule, ControlClassService, ControlIdService, FormsFocusService, LayoutService, NgControlService, WrappedFormControl } from "@clr/angular/forms/common";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import * as i1 from "@angular/common";
import { CommonModule } from "@angular/common";
import * as i2 from "@clr/angular/icon";
import { ClarityIcons, ClrIcon, errorStandardIcon, minusIcon, plusIcon, successStandardIcon } from "@clr/angular/icon";
var ClrNumberInputContainer = class ClrNumberInputContainer extends ClrAbstractContainer {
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
	focusOut() {
		this.input.dispatchBlur();
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrNumberInputContainer,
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
			type: ClrNumberInputContainer,
			isStandalone: false,
			selector: "clr-number-input-container",
			host: { properties: {
				"class.clr-form-control": "true",
				"class.clr-form-control-disabled": "control?.disabled",
				"class.clr-form-control-readonly": "input?.readonly",
				"class.clr-row": "addGrid()"
			} },
			providers: [
				FormsFocusService,
				NgControlService,
				ControlIdService,
				ControlClassService
			],
			queries: [{
				propertyName: "input",
				first: true,
				predicate: i0.forwardRef(() => ClrNumberInput),
				descendants: true
			}],
			usesInheritance: true,
			ngImport: i0,
			template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [ngClass]="controlClass()">
      <div class="clr-number-input-wrapper">
        <div class="clr-input-group" [class.clr-focus]="focus">
          <ng-content select="[clrNumberInput]"></ng-content>
          <div class="clr-input-group-actions" (focusout)="focusOut()">
            <button
              type="button"
              class="clr-input-group-icon-action"
              (click)="input.stepDown()"
              [disabled]="control?.disabled ?? null"
            >
              <cds-icon shape="minus" size="sm"></cds-icon>
            </button>
            <div class="clr-number-input-separator"></div>
            <button
              type="button"
              class="clr-input-group-icon-action"
              (click)="input.stepUp()"
              [disabled]="control?.disabled ?? null"
            >
              <cds-icon shape="plus" size="sm"></cds-icon>
            </button>
          </div>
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
					type: i3.ClrControlLabel,
					selector: "label",
					inputs: ["id", "for"]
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
	type: ClrNumberInputContainer,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-number-input-container",
			template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [ngClass]="controlClass()">
      <div class="clr-number-input-wrapper">
        <div class="clr-input-group" [class.clr-focus]="focus">
          <ng-content select="[clrNumberInput]"></ng-content>
          <div class="clr-input-group-actions" (focusout)="focusOut()">
            <button
              type="button"
              class="clr-input-group-icon-action"
              (click)="input.stepDown()"
              [disabled]="control?.disabled ?? null"
            >
              <cds-icon shape="minus" size="sm"></cds-icon>
            </button>
            <div class="clr-number-input-separator"></div>
            <button
              type="button"
              class="clr-input-group-icon-action"
              (click)="input.stepUp()"
              [disabled]="control?.disabled ?? null"
            >
              <cds-icon shape="plus" size="sm"></cds-icon>
            </button>
          </div>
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
				"[class.clr-form-control-readonly]": "input?.readonly",
				"[class.clr-row]": "addGrid()"
			},
			providers: [
				FormsFocusService,
				NgControlService,
				ControlIdService,
				ControlClassService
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
	],
	propDecorators: { input: [{
		type: ContentChild,
		args: [forwardRef(() => ClrNumberInput)]
	}] }
});
var ClrNumberInput = class ClrNumberInput extends WrappedFormControl {
	constructor(focusService, vcr, injector, control, renderer, el) {
		super(vcr, ClrNumberInputContainer, injector, control, renderer, el);
		this.focusService = focusService;
		this.control = control;
		this.el = el;
		this.index = 1;
		if (!focusService) throw new Error("clrNumberInput requires being wrapped in <clr-number-input-container>");
	}
	get readonly() {
		return this.el.nativeElement.getAttribute("readonly") !== null;
	}
	triggerFocus() {
		if (!this.readonly && this.focusService) this.focusService.focused = true;
	}
	triggerValidation() {
		if (!this.readonly) {
			super.triggerValidation();
			if (this.focusService) this.focusService.focused = false;
		}
	}
	stepUp() {
		this.el.nativeElement.stepUp();
		this.dispatchStepChangeEvents();
	}
	stepDown() {
		this.el.nativeElement.stepDown();
		this.dispatchStepChangeEvents();
	}
	dispatchBlur() {
		this.el.nativeElement.dispatchEvent(new Event("blur", {
			bubbles: true,
			cancelable: true
		}));
	}
	dispatchStepChangeEvents() {
		this.el.nativeElement.dispatchEvent(new Event("input", {
			bubbles: true,
			cancelable: true
		}));
		this.el.nativeElement.dispatchEvent(new Event("change", {
			bubbles: true,
			cancelable: true
		}));
		this.triggerValidation();
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrNumberInput,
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
				{ token: ElementRef }
			],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrNumberInput,
			isStandalone: false,
			selector: "input[type=\"number\"][clrNumberInput]",
			host: {
				listeners: { "focus": "triggerFocus()" },
				properties: {
					"class.clr-input": "true",
					"class.clr-number-input": "true"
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
	type: ClrNumberInput,
	decorators: [{
		type: Directive,
		args: [{
			selector: "input[type=\"number\"][clrNumberInput]",
			host: {
				"[class.clr-input]": "true",
				"[class.clr-number-input]": "true"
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
		{ type: ElementRef }
	],
	propDecorators: { triggerFocus: [{
		type: HostListener,
		args: ["focus"]
	}] }
});
var ClrNumberInputModule = class ClrNumberInputModule {
	constructor() {
		ClarityIcons.addIcons(successStandardIcon, errorStandardIcon, minusIcon, plusIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrNumberInputModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrNumberInputModule,
			declarations: [ClrNumberInput, ClrNumberInputContainer],
			imports: [
				CommonModule,
				FormsModule,
				ClrIcon,
				ClrCommonFormsModule
			],
			exports: [
				ClrCommonFormsModule,
				ClrNumberInput,
				ClrNumberInputContainer
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrNumberInputModule,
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
	type: ClrNumberInputModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				FormsModule,
				ClrIcon,
				ClrCommonFormsModule
			],
			declarations: [ClrNumberInput, ClrNumberInputContainer],
			exports: [
				ClrCommonFormsModule,
				ClrNumberInput,
				ClrNumberInputContainer
			]
		}]
	}],
	ctorParameters: () => []
});
export { ClrNumberInput, ClrNumberInputContainer, ClrNumberInputModule };

//# sourceMappingURL=clr-angular-forms-number-input.mjs.map