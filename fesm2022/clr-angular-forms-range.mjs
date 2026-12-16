import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, Directive, ElementRef, Injector, Input, NgModule, Optional, PLATFORM_ID, Renderer2, Self, ViewContainerRef, contentChild, effect, forwardRef, inject, signal } from "@angular/core";
import { NgControl } from "@angular/forms";
import * as i2 from "@clr/angular/forms/common";
import { ClrAbstractContainer, ClrCommonFormsModule, ControlClassService, ControlIdService, LayoutService, NgControlService, WrappedFormControl } from "@clr/angular/forms/common";
import * as i1 from "@angular/common";
import { CommonModule, isPlatformBrowser } from "@angular/common";
import { ClarityIcons, ClrIcon, errorStandardIcon, successStandardIcon } from "@clr/angular/icon";
import { ClrHostWrappingModule } from "@clr/angular/utils";
var ClrRangeContainer = class ClrRangeContainer extends ClrAbstractContainer {
	constructor(layoutService, controlClassService, ngControlService) {
		super(layoutService, controlClassService, ngControlService);
		this.progress = signal(false, ...ngDevMode ? [{ debugName: "progress" }] : /* istanbul ignore next */ []);
		this.bounds = signal(null, {
			...ngDevMode ? { debugName: "bounds" } : /* istanbul ignore next */ {},
			equal: (a, b) => a?.min === b?.min && a?.max === b?.max
		});
		this.trackWidth = signal(0, ...ngDevMode ? [{ debugName: "trackWidth" }] : /* istanbul ignore next */ []);
		this.value = signal(void 0, ...ngDevMode ? [{ debugName: "value" }] : /* istanbul ignore next */ []);
		this.input = contentChild(forwardRef(() => ClrRange), {
			...ngDevMode ? { debugName: "input" } : /* istanbul ignore next */ {},
			read: ElementRef
		});
		this.inBrowser = isPlatformBrowser(inject(PLATFORM_ID));
		effect((onCleanup) => {
			const input = this.input()?.nativeElement;
			if (!this.inBrowser || !this.progress() || !input) return;
			const observer = new ResizeObserver(() => this.trackWidth.set(input.offsetWidth));
			observer.observe(input);
			onCleanup(() => observer.disconnect());
		});
	}
	get hasProgress() {
		return this.progress();
	}
	set hasProgress(val) {
		this.progress.set(!!val);
	}
	ngAfterContentChecked() {
		const input = this.input()?.nativeElement;
		if (input) this.bounds.set({
			min: +input.min,
			max: +input.max
		});
		this.value.set(this.control?.value);
	}
	getRangeProgressFillWidth() {
		const bounds = this.bounds();
		return bounds ? this.fillWidth(bounds.min, bounds.max, this.trackWidth(), this.value()) : "";
	}
	fillWidth(min, max, width, value) {
		if (min === 0 && max === 0) max = 100;
		return ((value !== void 0 ? value : (min + max) / 2) - min) * 100 / (max - min) * width / 100 + "px";
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrRangeContainer,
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
			type: ClrRangeContainer,
			isStandalone: false,
			selector: "clr-range-container",
			inputs: { hasProgress: ["clrRangeHasProgress", "hasProgress"] },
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
			queries: [{
				propertyName: "input",
				first: true,
				predicate: i0.forwardRef(() => ClrRange),
				descendants: true,
				read: ElementRef,
				isSignal: true
			}],
			usesInheritance: true,
			ngImport: i0,
			template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [ngClass]="controlClass()">
      <div class="clr-range-wrapper" [class.progress-fill]="hasProgress">
        <ng-content select="[clrRange]"></ng-content>
        @if (hasProgress) {
          <span class="fill-input" [style.width]="getRangeProgressFillWidth()"></span>
        }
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
	type: ClrRangeContainer,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-range-container",
			template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [ngClass]="controlClass()">
      <div class="clr-range-wrapper" [class.progress-fill]="hasProgress">
        <ng-content select="[clrRange]"></ng-content>
        @if (hasProgress) {
          <span class="fill-input" [style.width]="getRangeProgressFillWidth()"></span>
        }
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
		input: [{
			type: i0.ContentChild,
			args: [forwardRef(() => ClrRange), {
				read: ElementRef,
				isSignal: true
			}]
		}],
		hasProgress: [{
			type: Input,
			args: ["clrRangeHasProgress"]
		}]
	}
});
var ClrRange = class ClrRange extends WrappedFormControl {
	constructor(vcr, injector, control, renderer, el) {
		super(vcr, ClrRangeContainer, injector, control, renderer, el);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrRange,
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
			type: ClrRange,
			isStandalone: false,
			selector: "[clrRange]",
			host: { properties: { "class.clr-range": "true" } },
			usesInheritance: true,
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrRange,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrRange]",
			host: { "[class.clr-range]": "true" },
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
var ClrRangeModule = class ClrRangeModule {
	constructor() {
		ClarityIcons.addIcons(successStandardIcon, errorStandardIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrRangeModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrRangeModule,
			declarations: [ClrRange, ClrRangeContainer],
			imports: [
				CommonModule,
				ClrCommonFormsModule,
				ClrHostWrappingModule,
				ClrIcon
			],
			exports: [
				ClrCommonFormsModule,
				ClrRange,
				ClrRangeContainer
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrRangeModule,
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
	type: ClrRangeModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				ClrCommonFormsModule,
				ClrHostWrappingModule,
				ClrIcon
			],
			declarations: [ClrRange, ClrRangeContainer],
			exports: [
				ClrCommonFormsModule,
				ClrRange,
				ClrRangeContainer
			]
		}]
	}],
	ctorParameters: () => []
});
export { ClrRange, ClrRangeContainer, ClrRangeModule };

//# sourceMappingURL=clr-angular-forms-range.mjs.map