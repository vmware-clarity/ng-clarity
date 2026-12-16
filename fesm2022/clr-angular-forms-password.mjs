import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, Directive, ElementRef, HostListener, Inject, InjectionToken, Injector, Input, NgModule, Optional, Renderer2, Self, ViewContainerRef, signal } from "@angular/core";
import { FormsModule, NgControl } from "@angular/forms";
import * as i3 from "@clr/angular/forms/common";
import { ClrAbstractContainer, ClrCommonFormsModule, ControlClassService, ControlIdService, FormsFocusService, LayoutService, NgControlService, WrappedFormControl } from "@clr/angular/forms/common";
import { BehaviorSubject } from "rxjs";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ClrCommonStringsService } from "@clr/angular/utils";
import * as i1 from "@angular/common";
import { CommonModule } from "@angular/common";
import * as i2 from "@clr/angular/icon";
import { ClarityIcons, ClrIcon, errorStandardIcon, eyeHideIcon, eyeIcon, successStandardIcon } from "@clr/angular/icon";
const TOGGLE_SERVICE = new InjectionToken("TOGGLE_SERVICE");
function ToggleServiceFactory() {
	return new BehaviorSubject(false);
}
const TOGGLE_SERVICE_PROVIDER = {
	provide: TOGGLE_SERVICE,
	useFactory: ToggleServiceFactory
};
var ClrPasswordContainer = class ClrPasswordContainer extends ClrAbstractContainer {
	constructor(layoutService, controlClassService, ngControlService, focusService, toggleService, commonStrings) {
		super(layoutService, controlClassService, ngControlService);
		this.focusService = focusService;
		this.toggleService = toggleService;
		this.commonStrings = commonStrings;
		this.show = false;
		this.labelText = signal("", ...ngDevMode ? [{ debugName: "labelText" }] : /* istanbul ignore next */ []);
		this._focus = signal(false, ...ngDevMode ? [{ debugName: "_focus" }] : /* istanbul ignore next */ []);
		this._toggle = signal(true, ...ngDevMode ? [{ debugName: "_toggle" }] : /* istanbul ignore next */ []);
		focusService.focusChange.pipe(takeUntilDestroyed()).subscribe((state) => this.focus = state);
	}
	get focus() {
		return this._focus();
	}
	set focus(state) {
		this._focus.set(state);
	}
	get clrToggle() {
		return this._toggle();
	}
	set clrToggle(state) {
		this._toggle.set(state);
		if (!state) this.show = false;
	}
	ngAfterContentChecked() {
		this.labelText.set(this.label?.labelText ?? "");
	}
	toggle() {
		this.show = !this.show;
		this.toggleService.next(this.show);
	}
	showPasswordText(label) {
		return this.commonStrings.parse(this.commonStrings.keys.passwordShow, { LABEL: label });
	}
	hidePasswordText(label) {
		return this.commonStrings.parse(this.commonStrings.keys.passwordHide, { LABEL: label });
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrPasswordContainer,
			deps: [
				{
					token: LayoutService,
					optional: true
				},
				{ token: ControlClassService },
				{ token: NgControlService },
				{ token: FormsFocusService },
				{ token: TOGGLE_SERVICE },
				{ token: ClrCommonStringsService }
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrPasswordContainer,
			isStandalone: false,
			selector: "clr-password-container",
			inputs: { clrToggle: "clrToggle" },
			host: { properties: {
				"class.clr-form-control": "true",
				"class.clr-form-control-disabled": "control?.disabled",
				"class.clr-row": "addGrid()"
			} },
			providers: [
				NgControlService,
				ControlIdService,
				ControlClassService,
				FormsFocusService,
				TOGGLE_SERVICE_PROVIDER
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
        <div class="clr-input-group" [class.clr-focus]="focus">
          <ng-content select="[clrPassword]"></ng-content>
          @if (clrToggle) {
            <button
              (click)="toggle()"
              [disabled]="control?.disabled ?? null"
              class="clr-input-group-icon-action"
              type="button"
            >
              <cds-icon class="clr-password-eye-icon" [shape]="show ? 'eye-hide' : 'eye'"></cds-icon>
              <span class="clr-sr-only">
                {{ show ? hidePasswordText(labelText()) : showPasswordText(labelText()) }}
              </span>
            </button>
          }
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
	type: ClrPasswordContainer,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-password-container",
			template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [ngClass]="controlClass()">
      <div class="clr-input-wrapper">
        <div class="clr-input-group" [class.clr-focus]="focus">
          <ng-content select="[clrPassword]"></ng-content>
          @if (clrToggle) {
            <button
              (click)="toggle()"
              [disabled]="control?.disabled ?? null"
              class="clr-input-group-icon-action"
              type="button"
            >
              <cds-icon class="clr-password-eye-icon" [shape]="show ? 'eye-hide' : 'eye'"></cds-icon>
              <span class="clr-sr-only">
                {{ show ? hidePasswordText(labelText()) : showPasswordText(labelText()) }}
              </span>
            </button>
          }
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
				NgControlService,
				ControlIdService,
				ControlClassService,
				FormsFocusService,
				TOGGLE_SERVICE_PROVIDER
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
		{ type: NgControlService },
		{ type: FormsFocusService },
		{
			type: BehaviorSubject,
			decorators: [{
				type: Inject,
				args: [TOGGLE_SERVICE]
			}]
		},
		{ type: ClrCommonStringsService }
	],
	propDecorators: { clrToggle: [{
		type: Input,
		args: ["clrToggle"]
	}] }
});
var ClrPassword = class ClrPassword extends WrappedFormControl {
	constructor(vcr, injector, control, renderer, el, focusService, toggleService) {
		super(vcr, ClrPasswordContainer, injector, control, renderer, el);
		this.focusService = focusService;
		this.index = 1;
		if (!focusService) throw new Error("clrPassword requires being wrapped in <clr-password-container>");
		this.subscriptions.push(toggleService.subscribe((toggle) => {
			renderer.setProperty(el.nativeElement, "type", toggle ? "text" : "password");
		}));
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
			type: ClrPassword,
			deps: [
				{ token: ViewContainerRef },
				{ token: Injector },
				{
					token: NgControl,
					optional: true,
					self: true
				},
				{ token: Renderer2 },
				{ token: ElementRef },
				{
					token: FormsFocusService,
					optional: true
				},
				{
					token: TOGGLE_SERVICE,
					optional: true
				}
			],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrPassword,
			isStandalone: false,
			selector: "[clrPassword]",
			host: {
				listeners: { "focus": "triggerFocus()" },
				properties: { "class.clr-input": "true" }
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
	type: ClrPassword,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrPassword]",
			host: { "[class.clr-input]": "true" },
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
		{ type: ElementRef },
		{
			type: FormsFocusService,
			decorators: [{ type: Optional }]
		},
		{
			type: BehaviorSubject,
			decorators: [{ type: Optional }, {
				type: Inject,
				args: [TOGGLE_SERVICE]
			}]
		}
	],
	propDecorators: { triggerFocus: [{
		type: HostListener,
		args: ["focus"]
	}] }
});
var ClrPasswordModule = class ClrPasswordModule {
	constructor() {
		ClarityIcons.addIcons(eyeHideIcon, eyeIcon, successStandardIcon, errorStandardIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrPasswordModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrPasswordModule,
			declarations: [ClrPassword, ClrPasswordContainer],
			imports: [
				CommonModule,
				FormsModule,
				ClrIcon,
				ClrCommonFormsModule
			],
			exports: [
				ClrCommonFormsModule,
				ClrPassword,
				ClrPasswordContainer
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrPasswordModule,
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
	type: ClrPasswordModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				FormsModule,
				ClrIcon,
				ClrCommonFormsModule
			],
			declarations: [ClrPassword, ClrPasswordContainer],
			exports: [
				ClrCommonFormsModule,
				ClrPassword,
				ClrPasswordContainer
			]
		}]
	}],
	ctorParameters: () => []
});
export { ClrPassword, ClrPasswordContainer, ClrPasswordModule, TOGGLE_SERVICE, TOGGLE_SERVICE_PROVIDER, ToggleServiceFactory };

//# sourceMappingURL=clr-angular-forms-password.mjs.map