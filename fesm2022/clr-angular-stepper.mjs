import * as i1 from "@angular/common";
import { CommonModule, isPlatformBrowser } from "@angular/common";
import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ContentChildren, Directive, HostBinding, HostListener, Inject, Injectable, Input, NgModule, Optional, PLATFORM_ID, ViewChild } from "@angular/core";
import { FormGroupDirective, FormGroupName, NgForm, NgModelGroup } from "@angular/forms";
import { CollapsiblePanel, CollapsiblePanelGroupModel, CollapsiblePanelModel, CollapsiblePanelService } from "@clr/angular/collapsible-panel";
import { ClrCommonStringsService, IfExpandService, triggerAllFormControlValidation } from "@clr/angular/utils";
import { distinctUntilChanged, filter, map, pairwise, startWith, tap } from "rxjs/operators";
import { Observable, Subject } from "rxjs";
import * as i2 from "@clr/angular/icon";
import { ClarityIcons, ClrIcon, angleIcon, errorStandardIcon, successStandardIcon } from "@clr/angular/icon";
var StepperPanelStatus;
(function(StepperPanelStatus) {
	StepperPanelStatus["Inactive"] = "inactive";
	StepperPanelStatus["Error"] = "error";
	StepperPanelStatus["Complete"] = "complete";
})(StepperPanelStatus || (StepperPanelStatus = {}));
var StepperPanelModel = class extends CollapsiblePanelModel {
	constructor() {
		super(...arguments);
		this.status = StepperPanelStatus.Inactive;
	}
};
var StepperModel = class extends CollapsiblePanelGroupModel {
	constructor() {
		super(...arguments);
		this._panels = {};
		this.stepperModelInitialize = false;
	}
	get panels() {
		return Object.keys(this._panels).map((id) => this._panels[id]);
	}
	get allPanelsCompleted() {
		return this.panels.length > 0 && this.getNumberOfIncompletePanels() === 0 && this.getNumberOfOpenPanels() === 0;
	}
	get shouldOpenFirstPanel() {
		return !this.initialPanel || this._panels && Object.keys(this._panels).length && !this._panels[this.initialPanel];
	}
	addPanel(id, open = false) {
		const panel = new StepperPanelModel(id, this.panelGroupCount);
		panel.open = open;
		panel.disabled = true;
		this._panels[id] = panel;
	}
	updatePanelOrder(ids) {
		super.updatePanelOrder(ids);
		if (this.stepperModelInitialize === false) this.openFirstPanel();
	}
	togglePanel(panelId) {
		if (this._panels[panelId]?.status === StepperPanelStatus.Complete) this._panels[panelId].open = !this._panels[panelId].open;
	}
	navigateToPreviousPanel(currentPanelId) {
		this.openPreviousPanel(this._panels[currentPanelId].id);
	}
	navigateToNextPanel(currentPanelId, currentPanelValid = true) {
		if (currentPanelValid) {
			this.completePanel(currentPanelId);
			this.openNextPanel(this._panels[currentPanelId].id);
		} else this.setPanelError(currentPanelId);
	}
	overrideInitialPanel(panelId) {
		this.initialPanel = panelId;
		const panelOverride = this._panels[panelId];
		if (!panelOverride) return;
		this.panels.forEach((panel) => {
			if (this.getPanelIndex(panel) < this.getPanelIndex(panelOverride)) this.completePanel(panel.id);
			else if (panel.id === panelId) this._panels[panel.id].open = true;
			else this._panels[panel.id].open = false;
		});
	}
	setPanelValid(panelId) {
		this._panels[panelId].status = StepperPanelStatus.Complete;
	}
	setPanelInvalid(panelId) {
		this._panels[panelId].status = StepperPanelStatus.Error;
	}
	setPanelsWithErrors(ids) {
		ids.forEach((id) => this.setPanelError(id));
	}
	resetPanels() {
		this.stepperModelInitialize = false;
		this.panels.forEach((p) => this.resetPanel(p.id));
		this.openFirstPanel();
	}
	getNextPanel(currentPanelId) {
		return this.panels.find((s) => s.index === this.getPanelIndex(this._panels[currentPanelId]) + 1);
	}
	getPreviousPanel(currentPanelId) {
		return this.panels.find((s) => s.index === this.getPanelIndex(this._panels[currentPanelId]) - 1);
	}
	resetAllFuturePanels(panelId) {
		this.panels.filter((panel) => this.getPanelIndex(panel) >= this.getPanelIndex(this._panels[panelId])).forEach((panel) => this.resetPanel(panel.id));
	}
	resetPanel(panelId) {
		this._panels[panelId].status = StepperPanelStatus.Inactive;
		this._panels[panelId].open = false;
		this._panels[panelId].disabled = true;
	}
	openFirstPanel() {
		if (!this.shouldOpenFirstPanel) return;
		const firstPanel = this.getFirstPanel();
		if (!firstPanel) return;
		this._panels[firstPanel.id].open = true;
		this._panels[firstPanel.id].disabled = true;
		this.stepperModelInitialize = true;
	}
	completePanel(panelId) {
		this._panels[panelId].status = StepperPanelStatus.Complete;
		this._panels[panelId].disabled = false;
		this._panels[panelId].open = false;
	}
	openNextPanel(currentPanelId) {
		const nextPanel = this.getNextPanel(currentPanelId);
		if (nextPanel) {
			this.resetAllFuturePanels(nextPanel.id);
			this._panels[nextPanel.id].open = true;
			this._panels[nextPanel.id].disabled = true;
		}
	}
	openPreviousPanel(currentPanelId) {
		const prevPanel = this.getPreviousPanel(currentPanelId);
		if (prevPanel) {
			this._panels[currentPanelId].open = false;
			this._panels[currentPanelId].disabled = false;
			this._panels[prevPanel.id].open = true;
			this._panels[prevPanel.id].disabled = true;
		}
	}
	setPanelError(panelId) {
		this.resetAllFuturePanels(panelId);
		this._panels[panelId].open = true;
		this._panels[panelId].status = StepperPanelStatus.Error;
	}
	getFirstPanel() {
		return this.panels.find((panel) => panel.index === 0);
	}
	getNumberOfIncompletePanels() {
		return this.panels.reduce((prev, next) => next.status !== StepperPanelStatus.Complete ? prev + 1 : prev, 0);
	}
	getNumberOfOpenPanels() {
		return this.panels.reduce((prev, next) => next.open !== false ? prev + 1 : prev, 0);
	}
	getPanelIndex(panel) {
		return panel.index ?? 0;
	}
};
var StepperService = class StepperService extends CollapsiblePanelService {
	constructor() {
		super();
		this.panelsCompleted = this.getAllCompletedPanelChanges();
		this.panelGroup = new StepperModel();
		this._activeStepChanges = new Subject();
		this.activeStep = this._activeStepChanges.asObservable();
	}
	resetPanels() {
		this.panelGroup.resetPanels();
		this.emitUpdatedPanels();
	}
	updatePanelOrder(ids, initialPanel) {
		this.panelGroup.updatePanelOrder(ids);
		if (initialPanel) this.panelGroup.overrideInitialPanel(initialPanel);
		this.emitUpdatedPanels();
	}
	setPanelValid(panelId) {
		this.panelGroup.setPanelValid(panelId);
		this.emitUpdatedPanels();
	}
	setPanelInvalid(panelId) {
		this.panelGroup.setPanelInvalid(panelId);
		this.emitUpdatedPanels();
	}
	setPanelsWithErrors(ids) {
		this.panelGroup.setPanelsWithErrors(ids);
		this.emitUpdatedPanels();
	}
	navigateToPreviousPanel(currentPanelId) {
		this.panelGroup.navigateToPreviousPanel(currentPanelId);
		this.updatePreviousStep(currentPanelId);
		this.emitUpdatedPanels();
	}
	navigateToNextPanel(currentPanelId, currentPanelValid = true) {
		this.panelGroup.navigateToNextPanel(currentPanelId, currentPanelValid);
		this.updateNextStep(currentPanelId, currentPanelValid);
		this.emitUpdatedPanels();
	}
	overrideInitialPanel(panelId) {
		this.panelGroup.overrideInitialPanel(panelId);
		this.emitUpdatedPanels();
	}
	updateNextStep(currentPanelId, currentPanelValid) {
		const nextPanel = this.panelGroup.getNextPanel(currentPanelId);
		if (currentPanelValid && nextPanel) this._activeStepChanges.next(nextPanel.id);
		else if (currentPanelValid) this._activeStepChanges.next(currentPanelId);
	}
	updatePreviousStep(currentPanelId) {
		const prevPanel = this.panelGroup.getPreviousPanel(currentPanelId);
		if (prevPanel) this._activeStepChanges.next(prevPanel.id);
	}
	getAllCompletedPanelChanges() {
		return this._panelsChanges.pipe(map(() => this.panelGroup.allPanelsCompleted), distinctUntilChanged());
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: StepperService,
			deps: [],
			target: i0.ɵɵFactoryTarget.Injectable
		});
	}
	static {
		this.ɵprov = i0.ɵɵngDeclareInjectable({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: StepperService
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: StepperService,
	decorators: [{ type: Injectable }],
	ctorParameters: () => []
});
var ClrStepDescription = class ClrStepDescription {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStepDescription,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrStepDescription,
			isStandalone: false,
			selector: "clr-step-description",
			host: { properties: { "class.clr-stepper-description": "true" } },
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
	type: ClrStepDescription,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-step-description",
			template: `<ng-content></ng-content>`,
			host: { "[class.clr-stepper-description]": "true" },
			changeDetection: ChangeDetectionStrategy.OnPush,
			standalone: false
		}]
	}]
});
var ClrStepperPanel = class ClrStepperPanel extends CollapsiblePanel {
	constructor(platformId, commonStrings, formGroupName, ngModelGroup, stepperService, ifExpandService, cdr) {
		if (!stepperService) throw new Error("clr-stepper-panel should only be used inside of clrStepper");
		super(stepperService, ifExpandService, cdr);
		this.platformId = platformId;
		this.commonStrings = commonStrings;
		this.formGroupName = formGroupName;
		this.ngModelGroup = ngModelGroup;
		this.stepperService = stepperService;
		this.disabled = false;
		this.PanelStatus = StepperPanelStatus;
		this.animatesCollapse = true;
		this.subscriptions = [];
	}
	get id() {
		return this.formGroupName ? String(this.formGroupName.name) : this.ngModelGroup.name;
	}
	set id(_value) {}
	get panelNumber() {
		return (this._panelIndex ?? 0) + 1;
	}
	get formGroup() {
		return this.formGroupName ? this.formGroupName.control : this.ngModelGroup.control;
	}
	getPanelStatus(panel) {
		return panel.status;
	}
	getPanelStateClasses(panel) {
		return `clr-stepper-panel-${this.getPanelStatus(panel)} ${panel.open ? "clr-stepper-panel-open" : ""}`;
	}
	getContentId(id) {
		return `clr-stepper-content-${id}`;
	}
	getHeaderId(id) {
		return `clr-stepper-header-${id}`;
	}
	ngOnInit() {
		super.ngOnInit();
		this.panel = this.panel.pipe(tap((panel) => this.triggerAllFormControlValidationIfError(panel)));
		this.stepperService.disablePanel(this.id, true);
		this.listenToFocusChanges();
		if (this.formGroup) this.subscriptions.push(this.formGroup.statusChanges.pipe(startWith(this.formGroup.status), pairwise(), filter(([prev, curr]) => prev !== curr), map(([, curr]) => curr)).subscribe((status) => {
			if (!this.formGroup.touched) return;
			if (status === "VALID") this.stepperService.setPanelValid(this.id);
			else if (status === "INVALID") this.stepperService.setPanelInvalid(this.id);
		}));
	}
	ngOnDestroy() {
		this.subscriptions.forEach((s) => s.unsubscribe());
	}
	stepCompleteText(panelNumber) {
		return this.commonStrings.parse(this.commonStrings.keys.stepComplete, { STEP: panelNumber.toString() });
	}
	stepErrorText(panelNumber) {
		return this.commonStrings.parse(this.commonStrings.keys.stepError, { STEP: panelNumber.toString() });
	}
	listenToFocusChanges() {
		this.subscriptions.push(this.stepperService.activeStep.pipe(filter((panelId) => isPlatformBrowser(this.platformId) && panelId === this.id)).subscribe(() => {
			this.headerButton.nativeElement.focus();
		}));
	}
	triggerAllFormControlValidationIfError(panel) {
		if (panel.status === StepperPanelStatus.Error) triggerAllFormControlValidation(this.formGroup);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStepperPanel,
			deps: [
				{ token: PLATFORM_ID },
				{ token: ClrCommonStringsService },
				{
					token: FormGroupName,
					optional: true
				},
				{
					token: NgModelGroup,
					optional: true
				},
				{
					token: StepperService,
					optional: true
				},
				{ token: IfExpandService },
				{ token: ChangeDetectorRef }
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrStepperPanel,
			isStandalone: false,
			selector: "clr-stepper-panel",
			host: { properties: {
				"class.clr-stepper-panel": "true",
				"class.clr-stepper-panel-disabled": "this.disabled"
			} },
			providers: [IfExpandService],
			queries: [{
				propertyName: "stepDescription",
				predicate: ClrStepDescription
			}],
			viewQueries: [{
				propertyName: "headerButton",
				first: true,
				predicate: ["headerButton"],
				descendants: true
			}],
			usesInheritance: true,
			ngImport: i0,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n@if (panel | async; as panel) {\n<div [ngClass]=\"getPanelStateClasses(panel)\">\n  <div class=\"clr-stepper-header\">\n    <button\n      type=\"button\"\n      class=\"clr-stepper-header-button\"\n      (click)=\"togglePanel()\"\n      [id]=\"getHeaderId(panel.templateId)\"\n      [attr.aria-disabled]=\"panel.disabled\"\n      [attr.aria-controls]=\"getContentId(panel.templateId)\"\n      [attr.aria-expanded]=\"panel.open\"\n      [class.clr-stepper-header-has-description]=\"(stepDescription.changes | async)?.length || stepDescription.length\"\n      #headerButton\n    >\n      <span class=\"clr-step-status\">\n        <clr-icon shape=\"angle\" direction=\"right\" class=\"clr-stepper-angle clr-step-angle\"></clr-icon>\n        <span class=\"clr-step-status-icon\">\n          @if (getPanelStatus(panel) === PanelStatus.Error) {\n          <clr-icon status=\"danger\" shape=\"error-standard\" class=\"clr-step-error-icon\"></clr-icon>\n          } @if (getPanelStatus(panel) === PanelStatus.Complete) {\n          <clr-icon status=\"success\" shape=\"success-standard\" class=\"clr-step-complete-icon\"></clr-icon>\n          }\n        </span>\n      </span>\n      <span class=\"clr-step-title-wrapper\">\n        <span class=\"clr-step-number\">{{panelNumber}}.</span>\n        <ng-content select=\"clr-step-title\"></ng-content>\n      </span>\n      <ng-content select=\"clr-step-description\"></ng-content>\n    </button>\n    <div class=\"clr-sr-only\" role=\"status\">\n      @if (getPanelStatus(panel) === PanelStatus.Error) { {{ stepErrorText(panelNumber)}} } @if (getPanelStatus(panel)\n      === PanelStatus.Complete) { {{ stepCompleteText(panelNumber)}} }\n    </div>\n  </div>\n  <div\n    role=\"region\"\n    class=\"clr-stepper-content-region\"\n    [id]=\"getContentId(panel.templateId)\"\n    [attr.aria-hidden]=\"!panel.open\"\n    [attr.aria-labelledby]=\"getHeaderId(panel.templateId)\"\n  >\n    @if (panel.open || contentCollapsing) {\n    <!-- The content of a closed panel is hidden by its styles, so it is shown while it collapses. -->\n    <div\n      class=\"clr-stepper-content\"\n      [style.display]=\"contentCollapsing ? 'block' : null\"\n      [attr.inert]=\"contentCollapsing ? '' : null\"\n      (animate.enter)=\"expandContent($event)\"\n    >\n      <div class=\"clr-stepper-inner-content\">\n        <ng-content></ng-content>\n      </div>\n    </div>\n    }\n  </div>\n</div>\n}\n",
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
					selector: "clr-icon",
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
					kind: "pipe",
					type: i1.AsyncPipe,
					name: "async"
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
	type: ClrStepperPanel,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-stepper-panel",
			host: { "[class.clr-stepper-panel]": "true" },
			changeDetection: ChangeDetectionStrategy.OnPush,
			providers: [IfExpandService],
			standalone: false,
			template: "<!--\n  ~ Copyright (c) 2016-2026 Broadcom. All Rights Reserved.\n  ~ The term \"Broadcom\" refers to Broadcom Inc. and/or its subsidiaries.\n  ~ This software is released under MIT license.\n  ~ The full license information can be found in LICENSE in the root directory of this project.\n  -->\n@if (panel | async; as panel) {\n<div [ngClass]=\"getPanelStateClasses(panel)\">\n  <div class=\"clr-stepper-header\">\n    <button\n      type=\"button\"\n      class=\"clr-stepper-header-button\"\n      (click)=\"togglePanel()\"\n      [id]=\"getHeaderId(panel.templateId)\"\n      [attr.aria-disabled]=\"panel.disabled\"\n      [attr.aria-controls]=\"getContentId(panel.templateId)\"\n      [attr.aria-expanded]=\"panel.open\"\n      [class.clr-stepper-header-has-description]=\"(stepDescription.changes | async)?.length || stepDescription.length\"\n      #headerButton\n    >\n      <span class=\"clr-step-status\">\n        <clr-icon shape=\"angle\" direction=\"right\" class=\"clr-stepper-angle clr-step-angle\"></clr-icon>\n        <span class=\"clr-step-status-icon\">\n          @if (getPanelStatus(panel) === PanelStatus.Error) {\n          <clr-icon status=\"danger\" shape=\"error-standard\" class=\"clr-step-error-icon\"></clr-icon>\n          } @if (getPanelStatus(panel) === PanelStatus.Complete) {\n          <clr-icon status=\"success\" shape=\"success-standard\" class=\"clr-step-complete-icon\"></clr-icon>\n          }\n        </span>\n      </span>\n      <span class=\"clr-step-title-wrapper\">\n        <span class=\"clr-step-number\">{{panelNumber}}.</span>\n        <ng-content select=\"clr-step-title\"></ng-content>\n      </span>\n      <ng-content select=\"clr-step-description\"></ng-content>\n    </button>\n    <div class=\"clr-sr-only\" role=\"status\">\n      @if (getPanelStatus(panel) === PanelStatus.Error) { {{ stepErrorText(panelNumber)}} } @if (getPanelStatus(panel)\n      === PanelStatus.Complete) { {{ stepCompleteText(panelNumber)}} }\n    </div>\n  </div>\n  <div\n    role=\"region\"\n    class=\"clr-stepper-content-region\"\n    [id]=\"getContentId(panel.templateId)\"\n    [attr.aria-hidden]=\"!panel.open\"\n    [attr.aria-labelledby]=\"getHeaderId(panel.templateId)\"\n  >\n    @if (panel.open || contentCollapsing) {\n    <!-- The content of a closed panel is hidden by its styles, so it is shown while it collapses. -->\n    <div\n      class=\"clr-stepper-content\"\n      [style.display]=\"contentCollapsing ? 'block' : null\"\n      [attr.inert]=\"contentCollapsing ? '' : null\"\n      (animate.enter)=\"expandContent($event)\"\n    >\n      <div class=\"clr-stepper-inner-content\">\n        <ng-content></ng-content>\n      </div>\n    </div>\n    }\n  </div>\n</div>\n}\n"
		}]
	}],
	ctorParameters: () => [
		{
			type: void 0,
			decorators: [{
				type: Inject,
				args: [PLATFORM_ID]
			}]
		},
		{ type: ClrCommonStringsService },
		{
			type: FormGroupName,
			decorators: [{ type: Optional }]
		},
		{
			type: NgModelGroup,
			decorators: [{ type: Optional }]
		},
		{
			type: StepperService,
			decorators: [{ type: Optional }]
		},
		{ type: IfExpandService },
		{ type: ChangeDetectorRef }
	],
	propDecorators: {
		headerButton: [{
			type: ViewChild,
			args: ["headerButton"]
		}],
		stepDescription: [{
			type: ContentChildren,
			args: [ClrStepDescription]
		}],
		disabled: [{
			type: HostBinding,
			args: ["class.clr-stepper-panel-disabled"]
		}]
	}
});
var ClrStepper = class ClrStepper {
	constructor(formGroup, ngForm, stepperService) {
		this.formGroup = formGroup;
		this.ngForm = ngForm;
		this.stepperService = stepperService;
		this.subscriptions = [];
	}
	ngOnInit() {
		if (!this.formGroup && !this.ngForm) throw new Error("To use stepper a Reactive or Template Form is required.");
		this.form = this.formGroup ? this.formGroup : this.ngForm;
		this.subscriptions.push(this.listenForPanelsCompleted());
		this.subscriptions.push(this.listenForFormResetChanges());
	}
	ngOnChanges(changes) {
		if (changes.initialPanel && !changes.initialPanel.firstChange && changes.initialPanel.currentValue !== changes.initialPanel.previousValue) this.stepperService.overrideInitialPanel(this.initialPanel);
	}
	ngAfterViewInit() {
		this.subscriptions.push(this.listenForDOMChanges());
	}
	ngOnDestroy() {
		this.subscriptions.forEach((s) => s.unsubscribe());
	}
	listenForFormResetChanges() {
		return fromControlReset(this.form.form).subscribe(() => this.stepperService.resetPanels());
	}
	listenForPanelsCompleted() {
		return this.stepperService.panelsCompleted.subscribe((panelsCompleted) => {
			if (panelsCompleted && this.form.valid) this.form.ngSubmit.emit();
			else if (!this.form.valid && this.form.touched) this.setPanelsWithFormErrors();
		});
	}
	setPanelsWithFormErrors() {
		const panelsWithErrors = this.panels.reduce((panels, p) => p.formGroup.invalid ? [...panels, p.id] : panels, []);
		this.stepperService.setPanelsWithErrors(panelsWithErrors);
	}
	listenForDOMChanges() {
		return this.panels.changes.pipe(startWith(this.panels)).subscribe((panels) => {
			this.stepperService.updatePanelOrder(panels.toArray().map((p) => p.id), this.initialPanel);
		});
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStepper,
			deps: [
				{
					token: FormGroupDirective,
					optional: true
				},
				{
					token: NgForm,
					optional: true
				},
				{ token: StepperService }
			],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrStepper,
			isStandalone: false,
			selector: "form[clrStepper]",
			inputs: { initialPanel: ["clrInitialStep", "initialPanel"] },
			host: { properties: { "class.clr-stepper-forms": "true" } },
			providers: [StepperService, {
				provide: CollapsiblePanelService,
				useExisting: StepperService
			}],
			queries: [{
				propertyName: "panels",
				predicate: ClrStepperPanel
			}],
			usesOnChanges: true,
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
	type: ClrStepper,
	decorators: [{
		type: Component,
		args: [{
			selector: "form[clrStepper]",
			template: `<ng-content></ng-content>`,
			host: { "[class.clr-stepper-forms]": "true" },
			providers: [StepperService, {
				provide: CollapsiblePanelService,
				useExisting: StepperService
			}],
			changeDetection: ChangeDetectionStrategy.OnPush,
			standalone: false
		}]
	}],
	ctorParameters: () => [
		{
			type: FormGroupDirective,
			decorators: [{ type: Optional }]
		},
		{
			type: NgForm,
			decorators: [{ type: Optional }]
		},
		{ type: StepperService }
	],
	propDecorators: {
		initialPanel: [{
			type: Input,
			args: ["clrInitialStep"]
		}],
		panels: [{
			type: ContentChildren,
			args: [ClrStepperPanel]
		}]
	}
});
function fromControlReset(control) {
	return new Observable((observer) => {
		const unpatchedControlReset = control.reset;
		control.reset = () => {
			observer.next();
			unpatchedControlReset.apply(control);
		};
		return () => {
			control.reset = unpatchedControlReset;
		};
	});
}
var ClrStepButtonType;
(function(ClrStepButtonType) {
	ClrStepButtonType["Next"] = "next";
	ClrStepButtonType["Previous"] = "previous";
	ClrStepButtonType["Submit"] = "submit";
})(ClrStepButtonType || (ClrStepButtonType = {}));
var ClrStepButton = class ClrStepButton {
	constructor(clrStep, stepperService) {
		this.clrStep = clrStep;
		this.stepperService = stepperService;
		this.type = ClrStepButtonType.Next;
		this.submitButton = false;
		this.previousButton = false;
		if (!clrStep || !stepperService) throw new Error("clrStepButton should only be used inside of clr-stepper-panel within clrStepper");
	}
	ngOnInit() {
		this.submitButton = this.type === ClrStepButtonType.Submit;
		this.previousButton = this.type === ClrStepButtonType.Previous;
	}
	navigateToNextPanel() {
		if (this.previousButton) {
			this.stepperService.navigateToPreviousPanel(this.clrStep.id);
			return;
		}
		this.stepperService.navigateToNextPanel(this.clrStep.id, this.clrStep.formGroup.valid);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStepButton,
			deps: [{
				token: ClrStepperPanel,
				optional: true
			}, {
				token: StepperService,
				optional: true
			}],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrStepButton,
			isStandalone: false,
			selector: "[clrStepButton]",
			inputs: { type: ["clrStepButton", "type"] },
			host: {
				listeners: { "click": "navigateToNextPanel()" },
				properties: {
					"class.clr-step-button": "true",
					"class.btn": "true",
					"type": "'button'",
					"class.btn-success": "this.submitButton",
					"class.btn-link": "this.previousButton"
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
	type: ClrStepButton,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrStepButton]",
			host: {
				"[class.clr-step-button]": "true",
				"[class.btn]": "true",
				"[type]": "'button'"
			},
			standalone: false
		}]
	}],
	ctorParameters: () => [{
		type: ClrStepperPanel,
		decorators: [{ type: Optional }]
	}, {
		type: StepperService,
		decorators: [{ type: Optional }]
	}],
	propDecorators: {
		type: [{
			type: Input,
			args: ["clrStepButton"]
		}],
		submitButton: [{
			type: HostBinding,
			args: ["class.btn-success"]
		}],
		previousButton: [{
			type: HostBinding,
			args: ["class.btn-link"]
		}],
		navigateToNextPanel: [{
			type: HostListener,
			args: ["click"]
		}]
	}
});
var ClrStepContent = class ClrStepContent {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStepContent,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrStepContent,
			isStandalone: false,
			selector: "clr-step-content",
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
	type: ClrStepContent,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-step-content",
			template: `<ng-content></ng-content>`,
			changeDetection: ChangeDetectionStrategy.OnPush,
			standalone: false
		}]
	}]
});
var ClrStepTitle = class ClrStepTitle {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStepTitle,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrStepTitle,
			isStandalone: false,
			selector: "clr-step-title",
			host: { properties: { "class.clr-stepper-title": "true" } },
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
	type: ClrStepTitle,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-step-title",
			template: `<ng-content></ng-content>`,
			host: { "[class.clr-stepper-title]": "true" },
			changeDetection: ChangeDetectionStrategy.OnPush,
			standalone: false
		}]
	}]
});
const declarations = [
	ClrStepper,
	ClrStepButton,
	ClrStepTitle,
	ClrStepDescription,
	ClrStepContent,
	ClrStepperPanel
];
var ClrStepperModule = class ClrStepperModule {
	constructor() {
		ClarityIcons.addIcons(angleIcon, successStandardIcon, errorStandardIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStepperModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStepperModule,
			declarations: [
				ClrStepper,
				ClrStepButton,
				ClrStepTitle,
				ClrStepDescription,
				ClrStepContent,
				ClrStepperPanel
			],
			imports: [CommonModule, ClrIcon],
			exports: [
				ClrStepper,
				ClrStepButton,
				ClrStepTitle,
				ClrStepDescription,
				ClrStepContent,
				ClrStepperPanel,
				ClrIcon
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrStepperModule,
			imports: [CommonModule, ClrIcon]
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrStepperModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [CommonModule, ClrIcon],
			declarations: [...declarations],
			exports: [...declarations, ClrIcon]
		}]
	}],
	ctorParameters: () => []
});
export { ClrStepButton, ClrStepButtonType, ClrStepContent, ClrStepDescription, ClrStepTitle, ClrStepper, ClrStepperModule, ClrStepperPanel, StepperPanelModel, StepperPanelStatus, StepperService };

//# sourceMappingURL=clr-angular-stepper.mjs.map