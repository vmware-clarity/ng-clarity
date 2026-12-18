import { CommonModule } from "@angular/common";
import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, HostBinding, Input, NgModule } from "@angular/core";
import { isBooleanAttributeSet } from "@clr/angular/utils";
var ClrSpinner = class ClrSpinner {
	constructor() {
		this._inline = false;
		this._inverse = false;
		this._small = false;
		this._medium = false;
	}
	get spinnerClass() {
		return true;
	}
	get inlineClass() {
		return this._inline;
	}
	set clrInline(value) {
		this._inline = isBooleanAttributeSet(value);
	}
	get inverseClass() {
		return this._inverse;
	}
	set clrInverse(value) {
		this._inverse = isBooleanAttributeSet(value);
	}
	get smallClass() {
		return this._small;
	}
	set clrSmall(value) {
		this._small = isBooleanAttributeSet(value);
	}
	get mediumClass() {
		if (this._small) return false;
		return this._medium;
	}
	set clrMedium(value) {
		this._medium = isBooleanAttributeSet(value);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrSpinner,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrSpinner,
			isStandalone: false,
			selector: "clr-spinner",
			inputs: {
				clrInline: "clrInline",
				clrInverse: "clrInverse",
				clrSmall: "clrSmall",
				clrMedium: "clrMedium"
			},
			host: { properties: {
				"attr.aria-busy": "true",
				"class.spinner": "this.spinnerClass",
				"class.spinner-inline": "this.inlineClass",
				"class.spinner-inverse": "this.inverseClass",
				"class.spinner-sm": "this.smallClass",
				"class.spinner-md": "this.mediumClass"
			} },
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
	type: ClrSpinner,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-spinner",
			template: `<ng-content></ng-content>`,
			host: { "[attr.aria-busy]": "true" },
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	propDecorators: {
		spinnerClass: [{
			type: HostBinding,
			args: ["class.spinner"]
		}],
		inlineClass: [{
			type: HostBinding,
			args: ["class.spinner-inline"]
		}],
		clrInline: [{
			type: Input,
			args: ["clrInline"]
		}],
		inverseClass: [{
			type: HostBinding,
			args: ["class.spinner-inverse"]
		}],
		clrInverse: [{
			type: Input,
			args: ["clrInverse"]
		}],
		smallClass: [{
			type: HostBinding,
			args: ["class.spinner-sm"]
		}],
		clrSmall: [{
			type: Input,
			args: ["clrSmall"]
		}],
		mediumClass: [{
			type: HostBinding,
			args: ["class.spinner-md"]
		}],
		clrMedium: [{
			type: Input,
			args: ["clrMedium"]
		}]
	}
});
const CLR_SPINNER_DIRECTIVES = [ClrSpinner];
var ClrSpinnerModule = class ClrSpinnerModule {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrSpinnerModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrSpinnerModule,
			declarations: [ClrSpinner],
			imports: [CommonModule],
			exports: [ClrSpinner]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrSpinnerModule,
			imports: [CommonModule]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrSpinnerModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [CommonModule],
			declarations: [CLR_SPINNER_DIRECTIVES],
			exports: [CLR_SPINNER_DIRECTIVES]
		}]
	}]
});
export { CLR_SPINNER_DIRECTIVES, ClrSpinner, ClrSpinnerModule };

//# sourceMappingURL=clr-angular-progress-spinner.mjs.map