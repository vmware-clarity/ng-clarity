import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, DestroyRef, Directive, EventEmitter, HostBinding, Input, NgModule, Optional, Output, SkipSelf, contentChild, inject, signal } from "@angular/core";
import * as i2 from "@clr/angular/utils";
import { ClrCommonStringsService, ClrExpandableAnimationModule, uniqueIdFactory } from "@clr/angular/utils";
import * as i1 from "@clr/angular/icon";
import { ClarityIcons, ClrIcon, angleIcon } from "@clr/angular/icon";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
var ClrStackView = class ClrStackView {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStackView,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrStackView,
			isStandalone: false,
			selector: "clr-stack-view",
			ngImport: i0,
			template: `
    <ng-content select="clr-stack-header"></ng-content>
    <div class="stack-view"><ng-content></ng-content></div>
  `,
			isInline: true,
			styles: [":host{display:block}\n"],
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrStackView,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-stack-view",
			template: `
    <ng-content select="clr-stack-header"></ng-content>
    <div class="stack-view"><ng-content></ng-content></div>
  `,
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush,
			styles: [":host{display:block}\n"]
		}]
	}]
});
var ClrStackHeader = class ClrStackHeader {
	constructor(stackView) {
		this.stackView = stackView;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStackHeader,
			deps: [{ token: ClrStackView }],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrStackHeader,
			isStandalone: false,
			selector: "clr-stack-header",
			inputs: { ariaLevel: ["clrStackHeaderLevel", "ariaLevel"] },
			ngImport: i0,
			template: `
    <div class="stack-header">
      <div
        [attr.role]="ariaLevel ? 'heading' : null"
        [attr.aria-level]="ariaLevel ? ariaLevel : null"
        class="stack-title"
      >
        <ng-content></ng-content>
      </div>

      <span class="stack-actions">
        <ng-content select=".stack-action"></ng-content>
      </span>
    </div>
  `,
			isInline: true,
			styles: [":host{display:block}\n"],
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrStackHeader,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-stack-header",
			template: `
    <div class="stack-header">
      <div
        [attr.role]="ariaLevel ? 'heading' : null"
        [attr.aria-level]="ariaLevel ? ariaLevel : null"
        class="stack-title"
      >
        <ng-content></ng-content>
      </div>

      <span class="stack-actions">
        <ng-content select=".stack-action"></ng-content>
      </span>
    </div>
  `,
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush,
			styles: [":host{display:block}\n"]
		}]
	}],
	ctorParameters: () => [{ type: ClrStackView }],
	propDecorators: { ariaLevel: [{
		type: Input,
		args: ["clrStackHeaderLevel"]
	}] }
});
var ClrStackViewCustomTags = class ClrStackViewCustomTags {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStackViewCustomTags,
			deps: [],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrStackViewCustomTags,
			isStandalone: false,
			selector: "clr-stack-content",
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrStackViewCustomTags,
	decorators: [{
		type: Directive,
		args: [{
			selector: "clr-stack-content",
			standalone: false
		}]
	}]
});
var ClrStackViewLabel = class ClrStackViewLabel {
	constructor() {
		this.generatedId = "clr-stack-label-" + uniqueIdFactory();
		this.inputId = signal(null, ...ngDevMode ? [{ debugName: "inputId" }] : /* istanbul ignore next */ []);
	}
	get id() {
		return this.inputId() || this.generatedId;
	}
	set id(value) {
		this.inputId.set(value);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStackViewLabel,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrStackViewLabel,
			isStandalone: false,
			selector: "clr-stack-label",
			inputs: { id: "id" },
			host: { properties: { "attr.id": "id" } },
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
	type: ClrStackViewLabel,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-stack-label",
			template: "<ng-content></ng-content>",
			host: { "[attr.id]": "id" },
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	propDecorators: { id: [{ type: Input }] }
});
var ClrStackBlock = class ClrStackBlock {
	constructor(parent, commonStrings) {
		this.parent = parent;
		this.commonStrings = commonStrings;
		this.expandedChange = new EventEmitter(false);
		this.focused = false;
		this.uniqueId = uniqueIdFactory();
		this._expanded = signal(false, ...ngDevMode ? [{ debugName: "_expanded" }] : /* istanbul ignore next */ []);
		this._expandable = signal(false, ...ngDevMode ? [{ debugName: "_expandable" }] : /* istanbul ignore next */ []);
		this.changed = signal(false, ...ngDevMode ? [{ debugName: "changed" }] : /* istanbul ignore next */ []);
		this.changedChildren = signal(/* @__PURE__ */ new Set(), ...ngDevMode ? [{ debugName: "changedChildren" }] : /* istanbul ignore next */ []);
		this._stackBlockTitleOverride = signal(void 0, ...ngDevMode ? [{ debugName: "_stackBlockTitleOverride" }] : /* istanbul ignore next */ []);
		this.stackLabel = contentChild(ClrStackViewLabel, ...ngDevMode ? [{ debugName: "stackLabel" }] : /* istanbul ignore next */ []);
		if (parent) {
			parent.addChild();
			inject(DestroyRef).onDestroy(() => parent.setChildChanged(this, false));
		}
	}
	get expanded() {
		return this._expanded();
	}
	set expanded(value) {
		this._expanded.set(value);
	}
	get expandable() {
		return this._expandable();
	}
	set expandable(value) {
		this._expandable.set(value);
	}
	set setChangedValue(value) {
		this.changed.set(value);
		this.parent?.setChildChanged(this, value);
	}
	get getChangedValue() {
		return this.changed() || this.changedChildren().size > 0 && !this.expanded;
	}
	get onStackLabelFocus() {
		return this.expandable && !this.expanded && this.focused;
	}
	get stackBlockTitle() {
		return this._stackBlockTitleOverride() ?? this.stackLabel();
	}
	set stackBlockTitle(value) {
		this._stackBlockTitleOverride.set(value);
	}
	get labelledById() {
		return this.stackBlockTitle.id;
	}
	get caretDirection() {
		return this.expanded ? "down" : "right";
	}
	get role() {
		return this.expandable ? "button" : null;
	}
	get tabIndex() {
		return this.expandable ? "0" : null;
	}
	get ariaExpanded() {
		if (!this.expandable) return null;
		else return this.expanded ? "true" : "false";
	}
	addChild() {
		this.expandable = true;
	}
	toggleExpand(event) {
		if (eventIsInputEvent(event)) return;
		if (this.expandable) {
			this.expanded = !this.expanded;
			this.expandedChange.emit(this.expanded);
		}
	}
	getStackChildrenId() {
		return this.expanded ? `clr-stack-children-${this.uniqueId}` : null;
	}
	preventDefaultIfNotInputEvent(event) {
		if (eventIsInputEvent(event)) return;
		event.preventDefault();
	}
	setChildChanged(child, changed) {
		this.changedChildren.update((children) => {
			if (children.has(child) === changed) return children;
			const next = new Set(children);
			if (changed) next.add(child);
			else next.delete(child);
			return next;
		});
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStackBlock,
			deps: [{
				token: ClrStackBlock,
				optional: true,
				skipSelf: true
			}, { token: ClrCommonStringsService }],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrStackBlock,
			isStandalone: false,
			selector: "clr-stack-block",
			inputs: {
				ariaLevel: ["clrStackViewLevel", "ariaLevel"],
				expanded: ["clrSbExpanded", "expanded"],
				expandable: ["clrSbExpandable", "expandable"],
				setChangedValue: ["clrSbNotifyChange", "setChangedValue"]
			},
			outputs: { expandedChange: "clrSbExpandedChange" },
			host: { properties: {
				"class.stack-block": "true",
				"attr.role": "ariaLevel ? 'heading' : null",
				"attr.aria-level": "ariaLevel ? ariaLevel : null",
				"class.stack-block-expanded": "this.expanded",
				"class.stack-block-expandable": "this.expandable",
				"class.stack-block-changed": "this.getChangedValue",
				"class.on-focus": "this.onStackLabelFocus"
			} },
			queries: [{
				propertyName: "stackLabel",
				first: true,
				predicate: ClrStackViewLabel,
				descendants: true,
				isSignal: true
			}],
			ngImport: i0,
			template: `
    <!-- The 'preventDefault' for the space keydown event prevents the page
    from scrolling when a stack block is toggled via the space key. -->
    <div
      class="stack-block-label"
      (click)="toggleExpand($event)"
      (keyup.enter)="toggleExpand($event)"
      (keyup.space)="toggleExpand($event)"
      (keydown.space)="preventDefaultIfNotInputEvent($event)"
      (focus)="focused = true"
      (blur)="focused = false"
      [id]="uniqueId"
      [attr.role]="role"
      [attr.tabindex]="tabIndex"
      [attr.aria-expanded]="ariaExpanded"
      [attr.aria-controls]="getStackChildrenId()"
    >
      <cds-icon shape="angle" class="stack-block-caret" [direction]="caretDirection"></cds-icon>
      @if (getChangedValue) {
        <span class="clr-sr-only">{{ commonStrings.keys.stackViewChanged }}</span>
      }
      <div class="stack-view-key">
        <!-- This structure changed to fix #3567 and the a11y request was to move away from dl's -->
        <!-- I added the key class to update css targets for the original component style -->
        <ng-content select="clr-stack-label"></ng-content>
      </div>
      <div class="stack-block-content">
        <ng-content></ng-content>
      </div>
    </div>

    <clr-expandable-animation [clrExpandTrigger]="expanded" class="stack-children">
      @if (expanded) {
        <div
          [style.height]="expanded ? 'auto' : 0"
          role="region"
          [attr.id]="getStackChildrenId()"
          [attr.aria-labelledby]="labelledById"
        >
          <ng-content select="clr-stack-block"></ng-content>
        </div>
      }
    </clr-expandable-animation>
  `,
			isInline: true,
			styles: [":host{display:block}\n"],
			dependencies: [{
				kind: "component",
				type: i1.ClrIcon,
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
			}, {
				kind: "component",
				type: i2.ClrExpandableAnimation,
				selector: "clr-expandable-animation",
				inputs: ["clrExpandTrigger"]
			}],
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrStackBlock,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-stack-block",
			template: `
    <!-- The 'preventDefault' for the space keydown event prevents the page
    from scrolling when a stack block is toggled via the space key. -->
    <div
      class="stack-block-label"
      (click)="toggleExpand($event)"
      (keyup.enter)="toggleExpand($event)"
      (keyup.space)="toggleExpand($event)"
      (keydown.space)="preventDefaultIfNotInputEvent($event)"
      (focus)="focused = true"
      (blur)="focused = false"
      [id]="uniqueId"
      [attr.role]="role"
      [attr.tabindex]="tabIndex"
      [attr.aria-expanded]="ariaExpanded"
      [attr.aria-controls]="getStackChildrenId()"
    >
      <cds-icon shape="angle" class="stack-block-caret" [direction]="caretDirection"></cds-icon>
      @if (getChangedValue) {
        <span class="clr-sr-only">{{ commonStrings.keys.stackViewChanged }}</span>
      }
      <div class="stack-view-key">
        <!-- This structure changed to fix #3567 and the a11y request was to move away from dl's -->
        <!-- I added the key class to update css targets for the original component style -->
        <ng-content select="clr-stack-label"></ng-content>
      </div>
      <div class="stack-block-content">
        <ng-content></ng-content>
      </div>
    </div>

    <clr-expandable-animation [clrExpandTrigger]="expanded" class="stack-children">
      @if (expanded) {
        <div
          [style.height]="expanded ? 'auto' : 0"
          role="region"
          [attr.id]="getStackChildrenId()"
          [attr.aria-labelledby]="labelledById"
        >
          <ng-content select="clr-stack-block"></ng-content>
        </div>
      }
    </clr-expandable-animation>
  `,
			host: {
				"[class.stack-block]": "true",
				"[attr.role]": "ariaLevel ? 'heading' : null",
				"[attr.aria-level]": "ariaLevel ? ariaLevel : null"
			},
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush,
			styles: [":host{display:block}\n"]
		}]
	}],
	ctorParameters: () => [{
		type: ClrStackBlock,
		decorators: [{ type: SkipSelf }, { type: Optional }]
	}, { type: ClrCommonStringsService }],
	propDecorators: {
		ariaLevel: [{
			type: Input,
			args: ["clrStackViewLevel"]
		}],
		expandedChange: [{
			type: Output,
			args: ["clrSbExpandedChange"]
		}],
		stackLabel: [{
			type: i0.ContentChild,
			args: [i0.forwardRef(() => ClrStackViewLabel), { isSignal: true }]
		}],
		expanded: [{
			type: Input,
			args: ["clrSbExpanded"]
		}, {
			type: HostBinding,
			args: ["class.stack-block-expanded"]
		}],
		expandable: [{
			type: Input,
			args: ["clrSbExpandable"]
		}, {
			type: HostBinding,
			args: ["class.stack-block-expandable"]
		}],
		setChangedValue: [{
			type: Input,
			args: ["clrSbNotifyChange"]
		}],
		getChangedValue: [{
			type: HostBinding,
			args: ["class.stack-block-changed"]
		}],
		onStackLabelFocus: [{
			type: HostBinding,
			args: ["class.on-focus"]
		}]
	}
});
function eventIsInputEvent(event) {
	const targetElement = event?.target;
	return targetElement?.tagName ? [
		"INPUT",
		"TEXTAREA",
		"BUTTON",
		"A",
		"SELECT",
		"OPTION"
	].includes(targetElement.tagName) : false;
}
var ClrStackContentInput = class ClrStackContentInput {
	constructor() {
		this.uniqueId = uniqueIdFactory();
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStackContentInput,
			deps: [],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrStackContentInput,
			isStandalone: false,
			selector: "[clrStackInput]",
			host: { properties: {
				"class.clr-input": "true",
				"attr.aria-labelledby": "uniqueId"
			} },
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrStackContentInput,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrStackInput]",
			host: {
				"[class.clr-input]": "true",
				"[attr.aria-labelledby]": "uniqueId"
			},
			standalone: false
		}]
	}]
});
const CLR_STACK_VIEW_DIRECTIVES = [
	ClrStackView,
	ClrStackHeader,
	ClrStackBlock,
	ClrStackContentInput,
	ClrStackViewLabel,
	ClrStackViewCustomTags
];
var ClrStackViewModule = class ClrStackViewModule {
	constructor() {
		ClarityIcons.addIcons(angleIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStackViewModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStackViewModule,
			declarations: [
				ClrStackView,
				ClrStackHeader,
				ClrStackBlock,
				ClrStackContentInput,
				ClrStackViewLabel,
				ClrStackViewCustomTags
			],
			imports: [
				CommonModule,
				FormsModule,
				ClrIcon,
				ClrExpandableAnimationModule
			],
			exports: [
				ClrStackView,
				ClrStackHeader,
				ClrStackBlock,
				ClrStackContentInput,
				ClrStackViewLabel,
				ClrStackViewCustomTags
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStackViewModule,
			imports: [
				CommonModule,
				FormsModule,
				ClrIcon,
				ClrExpandableAnimationModule
			]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrStackViewModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				FormsModule,
				ClrIcon,
				ClrExpandableAnimationModule
			],
			declarations: [CLR_STACK_VIEW_DIRECTIVES],
			exports: [CLR_STACK_VIEW_DIRECTIVES]
		}]
	}],
	ctorParameters: () => []
});
export { CLR_STACK_VIEW_DIRECTIVES, ClrStackBlock, ClrStackContentInput, ClrStackHeader, ClrStackView, ClrStackViewCustomTags, ClrStackViewLabel, ClrStackViewModule };

//# sourceMappingURL=clr-angular-data-stack-view.mjs.map