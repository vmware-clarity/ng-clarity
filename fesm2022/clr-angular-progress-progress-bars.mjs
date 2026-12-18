import { CommonModule } from "@angular/common";
import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, HostBinding, Input, NgModule, signal } from "@angular/core";
import { isBooleanAttributeSet } from "@clr/angular/utils";
var ClrProgressBar = class ClrProgressBar {
	constructor() {
		this.externalId = "";
		this._max = signal(100, ...ngDevMode ? [{ debugName: "_max" }] : /* istanbul ignore next */ []);
		this._displayval = signal(void 0, ...ngDevMode ? [{ debugName: "_displayval" }] : /* istanbul ignore next */ []);
		this._value = signal(0, ...ngDevMode ? [{ debugName: "_value" }] : /* istanbul ignore next */ []);
		this._ID = signal(void 0, ...ngDevMode ? [{ debugName: "_ID" }] : /* istanbul ignore next */ []);
		this._labeled = signal(false, ...ngDevMode ? [{ debugName: "_labeled" }] : /* istanbul ignore next */ []);
		this._fade = false;
		this._loop = false;
		this._compact = false;
	}
	get max() {
		return this._max();
	}
	set max(value) {
		this._max.set(value);
	}
	get displayval() {
		return this._displayval();
	}
	set displayval(value) {
		this._displayval.set(value);
	}
	get value() {
		return this._value();
	}
	set value(value) {
		this._value.set(value);
	}
	get id() {
		return this._ID();
	}
	set id(value) {
		this._ID.set(value);
		this.externalId = null;
	}
	get progressClass() {
		return true;
	}
	set clrCompact(value) {
		this._compact = isBooleanAttributeSet(value);
	}
	get compactClass() {
		return this._compact;
	}
	set clrLabeled(value) {
		this._labeled.set(isBooleanAttributeSet(value));
	}
	get labeledClass() {
		return this._labeled();
	}
	set clrFade(value) {
		this._fade = isBooleanAttributeSet(value);
	}
	get fadeClass() {
		return this._fade;
	}
	set clrLoop(value) {
		this._loop = isBooleanAttributeSet(value);
	}
	get loopClass() {
		return this._loop;
	}
	get warningClass() {
		return this.color === "warning";
	}
	get successClass() {
		return this.color === "success";
	}
	get dangerClass() {
		return this.color === "danger";
	}
	get displayValue() {
		if (this.displayval) return this.displayval;
		return `${this.value || 0}%`;
	}
	displayStringValue() {
		return this._labeled();
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrProgressBar,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrProgressBar,
			isStandalone: false,
			selector: "clr-progress-bar",
			inputs: {
				color: ["clrColor", "color"],
				max: ["clrMax", "max"],
				displayval: ["clrDisplayval", "displayval"],
				value: ["clrValue", "value"],
				id: "id",
				clrCompact: "clrCompact",
				clrLabeled: "clrLabeled",
				clrFade: "clrFade",
				clrLoop: "clrLoop"
			},
			host: { properties: {
				"attr.id": "this.externalId",
				"class.progress": "this.progressClass",
				"class.compact": "this.compactClass",
				"class.labeled": "this.labeledClass",
				"class.progress-fade": "this.fadeClass",
				"class.loop": "this.loopClass",
				"class.warning": "this.warningClass",
				"class.success": "this.successClass",
				"class.danger": "this.dangerClass"
			} },
			ngImport: i0,
			template: `
    <progress [id]="id" [attr.max]="max" [attr.value]="value" [attr.data-displayval]="displayValue"></progress>
    @if (displayStringValue()) {
      <span>{{ displayValue }}</span>
    }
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
	type: ClrProgressBar,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-progress-bar",
			template: `
    <progress [id]="id" [attr.max]="max" [attr.value]="value" [attr.data-displayval]="displayValue"></progress>
    @if (displayStringValue()) {
      <span>{{ displayValue }}</span>
    }
  `,
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	propDecorators: {
		color: [{
			type: Input,
			args: ["clrColor"]
		}],
		externalId: [{
			type: HostBinding,
			args: ["attr.id"]
		}],
		max: [{
			type: Input,
			args: ["clrMax"]
		}],
		displayval: [{
			type: Input,
			args: ["clrDisplayval"]
		}],
		value: [{
			type: Input,
			args: ["clrValue"]
		}],
		id: [{ type: Input }],
		progressClass: [{
			type: HostBinding,
			args: ["class.progress"]
		}],
		clrCompact: [{
			type: Input,
			args: ["clrCompact"]
		}],
		compactClass: [{
			type: HostBinding,
			args: ["class.compact"]
		}],
		clrLabeled: [{
			type: Input,
			args: ["clrLabeled"]
		}],
		labeledClass: [{
			type: HostBinding,
			args: ["class.labeled"]
		}],
		clrFade: [{
			type: Input,
			args: ["clrFade"]
		}],
		fadeClass: [{
			type: HostBinding,
			args: ["class.progress-fade"]
		}],
		clrLoop: [{
			type: Input,
			args: ["clrLoop"]
		}],
		loopClass: [{
			type: HostBinding,
			args: ["class.loop"]
		}],
		warningClass: [{
			type: HostBinding,
			args: ["class.warning"]
		}],
		successClass: [{
			type: HostBinding,
			args: ["class.success"]
		}],
		dangerClass: [{
			type: HostBinding,
			args: ["class.danger"]
		}]
	}
});
const CLR_PROGRESS_BAR_DIRECTIVES = [ClrProgressBar];
var ClrProgressBarModule = class ClrProgressBarModule {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrProgressBarModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrProgressBarModule,
			declarations: [ClrProgressBar],
			imports: [CommonModule],
			exports: [ClrProgressBar]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrProgressBarModule,
			imports: [CommonModule]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrProgressBarModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [CommonModule],
			declarations: [CLR_PROGRESS_BAR_DIRECTIVES],
			exports: [CLR_PROGRESS_BAR_DIRECTIVES]
		}]
	}]
});
export { CLR_PROGRESS_BAR_DIRECTIVES, ClrProgressBar, ClrProgressBarModule };

//# sourceMappingURL=clr-angular-progress-progress-bars.mjs.map