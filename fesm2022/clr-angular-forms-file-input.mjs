import * as i0 from "@angular/core";
import { ChangeDetectionStrategy, Component, Directive, ElementRef, HostListener, InjectionToken, Injector, Input, NgModule, Optional, Renderer2, Self, TemplateRef, ViewChild, ViewContainerRef, contentChild, effect, forwardRef, inject, linkedSignal, signal } from "@angular/core";
import { NG_VALIDATORS, NG_VALUE_ACCESSOR, NgControl } from "@angular/forms";
import * as i3 from "@clr/angular/forms/common";
import { ClrAbstractContainer, ClrCommonFormsModule, ControlClassService, ControlIdService, NgControlService, WrappedFormControl } from "@clr/angular/forms/common";
import { ClrCommonStringsService } from "@clr/angular/utils";
import * as i1$1 from "@clr/angular/icon";
import { ClarityIcons, ClrIcon, errorStandardIcon, folderOpenIcon, successStandardIcon, timesIcon } from "@clr/angular/icon";
import * as i1 from "@angular/common";
import { CommonModule } from "@angular/common";
function buildFileList(files) {
	const dataTransfer = new DataTransfer();
	for (const file of files) dataTransfer.items.add(file);
	return dataTransfer.files;
}
function selectFiles(fileInputElement, files) {
	fileInputElement.files = files instanceof FileList ? files : buildFileList(files);
	fileInputElement.dispatchEvent(new Event("change", {
		bubbles: true,
		cancelable: true
	}));
}
function clearFiles(fileInputElement) {
	fileInputElement.value = "";
	fileInputElement.dispatchEvent(new Event("change", {
		bubbles: true,
		cancelable: true
	}));
}
const CLR_FILE_MESSAGES_TEMPLATE_CONTEXT = new InjectionToken("ClrFileMessagesTemplateContext");
var ClrFileInfo = class ClrFileInfo {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrFileInfo,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrFileInfo,
			isStandalone: false,
			selector: "clr-file-info",
			host: { properties: { "class.clr-subtext-wrapper": "true" } },
			ngImport: i0,
			template: `
    <span class="clr-subtext">
      <ng-content></ng-content>
    </span>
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
	type: ClrFileInfo,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-file-info",
			template: `
    <span class="clr-subtext">
      <ng-content></ng-content>
    </span>
  `,
			host: { "[class.clr-subtext-wrapper]": "true" },
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}]
});
var ClrFileSuccess = class ClrFileSuccess {
	constructor() {
		this.context = inject(CLR_FILE_MESSAGES_TEMPLATE_CONTEXT);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrFileSuccess,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrFileSuccess,
			isStandalone: false,
			selector: "clr-file-success",
			host: { properties: {
				"style.display": "context.success ? \"flex\" : \"none\"",
				"class.clr-subtext-wrapper": "true",
				"class.success": "true"
			} },
			ngImport: i0,
			template: `
    @if (context.success) {
      <cds-icon class="clr-validate-icon" shape="success-standard" status="success" aria-hidden="true"></cds-icon>
      <span class="clr-subtext">
        <ng-content></ng-content>
      </span>
    }
  `,
			isInline: true,
			dependencies: [{
				kind: "component",
				type: i1$1.ClrIcon,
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
			}],
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrFileSuccess,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-file-success",
			template: `
    @if (context.success) {
      <cds-icon class="clr-validate-icon" shape="success-standard" status="success" aria-hidden="true"></cds-icon>
      <span class="clr-subtext">
        <ng-content></ng-content>
      </span>
    }
  `,
			host: {
				"[style.display]": "context.success ? \"flex\" : \"none\"",
				"[class.clr-subtext-wrapper]": "true",
				"[class.success]": "true"
			},
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}]
});
var ClrFileError = class ClrFileError {
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrFileError,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrFileError,
			isStandalone: false,
			selector: "clr-file-error",
			host: { properties: {
				"class.clr-subtext-wrapper": "true",
				"class.error": "true"
			} },
			ngImport: i0,
			template: `
    <cds-icon class="clr-validate-icon" shape="error-standard" status="danger" aria-hidden="true"></cds-icon>
    <span class="clr-subtext">
      <ng-content></ng-content>
    </span>
  `,
			isInline: true,
			dependencies: [{
				kind: "component",
				type: i1$1.ClrIcon,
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
			}],
			changeDetection: i0.ChangeDetectionStrategy.OnPush
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrFileError,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-file-error",
			template: `
    <cds-icon class="clr-validate-icon" shape="error-standard" status="danger" aria-hidden="true"></cds-icon>
    <span class="clr-subtext">
      <ng-content></ng-content>
    </span>
  `,
			host: {
				"[class.clr-subtext-wrapper]": "true",
				"[class.error]": "true"
			},
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}]
});
var ClrFileMessagesTemplate = class ClrFileMessagesTemplate {
	constructor() {
		this.templateRef = inject(TemplateRef);
	}
	static ngTemplateContextGuard(_directive, _context) {
		return true;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrFileMessagesTemplate,
			deps: [],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrFileMessagesTemplate,
			isStandalone: false,
			selector: "ng-template[clr-file-messages]",
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrFileMessagesTemplate,
	decorators: [{
		type: Directive,
		args: [{
			selector: "ng-template[clr-file-messages]",
			standalone: false
		}]
	}]
});
var ClrFileList = class ClrFileList {
	constructor() {
		this.fileMessagesTemplate = contentChild(ClrFileMessagesTemplate, ...ngDevMode ? [{ debugName: "fileMessagesTemplate" }] : /* istanbul ignore next */ []);
		this.injectorCache = /* @__PURE__ */ new Map();
		this.contextCache = /* @__PURE__ */ new Map();
		this.injector = inject(Injector);
		this.commonStrings = inject(ClrCommonStringsService);
		const ngControlService = inject(NgControlService, { optional: true });
		const fileInputContainer = inject(ClrFileInputContainer, { optional: true });
		if (!ngControlService || !fileInputContainer) throw new Error("The clr-file-list component can only be used within a clr-file-input-container.");
		this.ngControlService = ngControlService;
		this.fileInputContainer = fileInputContainer;
	}
	get files() {
		return [...this.fileInputContainer.fileInput?.files ?? []].sort((a, b) => a.name.localeCompare(b.name));
	}
	getClearFileLabel(filename) {
		return this.commonStrings.parse(this.commonStrings.keys.clearFile, { FILE: filename });
	}
	clearFile(fileToRemove) {
		if (!this.fileInputContainer.fileInput) return;
		const fileInputElement = this.fileInputContainer.fileInput.elementRef.nativeElement;
		selectFiles(fileInputElement, Array.from(fileInputElement.files ?? []).filter((file) => file !== fileToRemove));
		this.fileInputContainer.focusBrowseButton();
	}
	createFileMessagesTemplateContext(file) {
		const fileInputErrors = this.ngControlService.controls[0]?.errors || {};
		const errors = {
			accept: fileInputErrors.accept?.find((error) => error.name === file.name),
			minFileSize: fileInputErrors.minFileSize?.find((error) => error.name === file.name),
			maxFileSize: fileInputErrors.maxFileSize?.find((error) => error.name === file.name)
		};
		const success = Object.values(errors).every((error) => !error);
		const cached = this.contextCache.get(file);
		if (cached && cached.success === success && this.errorsEqual(cached.errors, errors)) return cached;
		const context = {
			$implicit: file,
			success,
			errors
		};
		this.contextCache.set(file, context);
		const injector = this.createFileMessagesTemplateInjector(context);
		this.injectorCache.set(file, injector);
		return context;
	}
	createFileMessagesTemplateInjector(fileMessagesTemplateContext) {
		return Injector.create({
			parent: this.injector,
			providers: [{
				provide: CLR_FILE_MESSAGES_TEMPLATE_CONTEXT,
				useValue: fileMessagesTemplateContext
			}]
		});
	}
	errorsEqual(a, b) {
		return a.accept === b.accept && a.minFileSize === b.minFileSize && a.maxFileSize === b.maxFileSize;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrFileList,
			deps: [],
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrFileList,
			isStandalone: false,
			selector: "clr-file-list",
			host: { properties: {
				"attr.role": "\"list\"",
				"class.clr-file-list": "true"
			} },
			queries: [{
				propertyName: "fileMessagesTemplate",
				first: true,
				predicate: ClrFileMessagesTemplate,
				descendants: true,
				isSignal: true
			}],
			ngImport: i0,
			template: `
    @for (file of files; track file) {
      @if (createFileMessagesTemplateContext(file); as fileMessagesTemplateContext) {
        <div
          role="listitem"
          class="clr-file-list-item"
          [ngClass]="{
            'clr-error': !fileMessagesTemplateContext.success,
            'clr-success': fileMessagesTemplateContext.success,
          }"
        >
          <div class="clr-file-label-and-status-icon">
            <span class="label clr-file-label">
              {{ file.name }}
              <button
                class="btn btn-sm btn-link-neutral btn-icon clr-file-clear-button"
                [attr.aria-label]="getClearFileLabel(file.name)"
                (click)="clearFile(file)"
              >
                <cds-icon shape="times"></cds-icon>
              </button>
            </span>
          </div>
          @if (fileMessagesTemplate(); as fileMessagesTemplate) {
            <ng-container
              [ngTemplateOutlet]="fileMessagesTemplate.templateRef"
              [ngTemplateOutletContext]="fileMessagesTemplateContext"
              [ngTemplateOutletInjector]="injectorCache.get(file)"
            ></ng-container>
          }
        </div>
      }
    }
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
					type: i1.NgTemplateOutlet,
					selector: "[ngTemplateOutlet]",
					inputs: [
						"ngTemplateOutletContext",
						"ngTemplateOutlet",
						"ngTemplateOutletInjector"
					]
				},
				{
					kind: "component",
					type: i1$1.ClrIcon,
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
	type: ClrFileList,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-file-list",
			template: `
    @for (file of files; track file) {
      @if (createFileMessagesTemplateContext(file); as fileMessagesTemplateContext) {
        <div
          role="listitem"
          class="clr-file-list-item"
          [ngClass]="{
            'clr-error': !fileMessagesTemplateContext.success,
            'clr-success': fileMessagesTemplateContext.success,
          }"
        >
          <div class="clr-file-label-and-status-icon">
            <span class="label clr-file-label">
              {{ file.name }}
              <button
                class="btn btn-sm btn-link-neutral btn-icon clr-file-clear-button"
                [attr.aria-label]="getClearFileLabel(file.name)"
                (click)="clearFile(file)"
              >
                <cds-icon shape="times"></cds-icon>
              </button>
            </span>
          </div>
          @if (fileMessagesTemplate(); as fileMessagesTemplate) {
            <ng-container
              [ngTemplateOutlet]="fileMessagesTemplate.templateRef"
              [ngTemplateOutletContext]="fileMessagesTemplateContext"
              [ngTemplateOutletInjector]="injectorCache.get(file)"
            ></ng-container>
          }
        </div>
      }
    }
  `,
			host: {
				"[attr.role]": "\"list\"",
				"[class.clr-file-list]": "true"
			},
			standalone: false,
			changeDetection: ChangeDetectionStrategy.OnPush
		}]
	}],
	ctorParameters: () => [],
	propDecorators: { fileMessagesTemplate: [{
		type: i0.ContentChild,
		args: [i0.forwardRef(() => ClrFileMessagesTemplate), { isSignal: true }]
	}] }
});
var ClrFileInputContainer = class ClrFileInputContainer extends ClrAbstractContainer {
	constructor() {
		super(...arguments);
		this.fileList = contentChild(forwardRef(() => ClrFileList), ...ngDevMode ? [{ debugName: "fileList" }] : /* istanbul ignore next */ []);
		this.fileInputQuery = contentChild(forwardRef(() => ClrFileInput), ...ngDevMode ? [{ debugName: "fileInputQuery" }] : /* istanbul ignore next */ []);
		this.fileSuccessComponent = contentChild(ClrFileSuccess, ...ngDevMode ? [{ debugName: "fileSuccessComponent" }] : /* istanbul ignore next */ []);
		this.fileErrorComponent = contentChild(ClrFileError, ...ngDevMode ? [{ debugName: "fileErrorComponent" }] : /* istanbul ignore next */ []);
		this.inputAttributes = signal({
			accept: "",
			multiple: false,
			disabled: false
		}, {
			...ngDevMode ? { debugName: "inputAttributes" } : /* istanbul ignore next */ {},
			equal: (a, b) => a.accept === b.accept && a.multiple === b.multiple && a.disabled === b.disabled
		});
		this.commonStrings = inject(ClrCommonStringsService);
		this.inputAttributesObserver = effect((onCleanup) => {
			const input = this.fileInputQuery()?.elementRef.nativeElement;
			if (!input) return;
			const observer = new MutationObserver(() => this.readInputAttributes());
			observer.observe(input, { attributeFilter: [
				"accept",
				"multiple",
				"disabled"
			] });
			onCleanup(() => observer.disconnect());
		}, ...ngDevMode ? [{ debugName: "inputAttributesObserver" }] : /* istanbul ignore next */ []);
	}
	get fileInput() {
		return this.fileInputQuery();
	}
	get accept() {
		return this.inputAttributes().accept;
	}
	get multiple() {
		return this.inputAttributes().multiple;
	}
	get disabled() {
		return this.control ? this.control.disabled : this.inputAttributes().disabled;
	}
	get browseButtonText() {
		return (this.fileList() ? void 0 : this.fileInput?.selection?.buttonLabel) || this.customButtonLabel || this.commonStrings.keys.browse;
	}
	get browseButtonDescribedBy() {
		return `${this.label?.forAttr} ${this.fileInput.elementRef.nativeElement.getAttribute("aria-describedby")}`;
	}
	get successMessagePresent() {
		return super.successMessagePresent || !!this.fileSuccessComponent();
	}
	get errorMessagePresent() {
		return super.errorMessagePresent || !!this.fileErrorComponent();
	}
	ngAfterContentChecked() {
		this.readInputAttributes();
	}
	focusBrowseButton() {
		this.browseButtonElementRef.nativeElement.focus();
	}
	browse() {
		(this.fileList() && this.multiple ? this.fileListFileInputElementRef : this.fileInput.elementRef).nativeElement.click();
	}
	clearSelectedFiles() {
		this.fileInput.elementRef.nativeElement.value = "";
		this.fileInput.elementRef.nativeElement.dispatchEvent(new Event("change", {
			bubbles: true,
			cancelable: true
		}));
		this.focusBrowseButton();
	}
	addFilesToSelection(newFiles) {
		if (!newFiles?.length) return;
		const mergedFiles = [...newFiles];
		for (const existingFile of this.fileInput.elementRef.nativeElement.files ?? []) if (!mergedFiles.some((file) => file.name === existingFile.name)) mergedFiles.push(existingFile);
		selectFiles(this.fileInput.elementRef.nativeElement, mergedFiles);
	}
	readInputAttributes() {
		const input = this.fileInput?.elementRef.nativeElement;
		if (input) this.inputAttributes.set({
			accept: input.accept,
			multiple: input.multiple,
			disabled: input.disabled
		});
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrFileInputContainer,
			deps: null,
			target: i0.ɵɵFactoryTarget.Component
		});
	}
	static {
		this.ɵcmp = i0.ɵɵngDeclareComponent({
			minVersion: "17.0.0",
			version: "22.3.2",
			type: ClrFileInputContainer,
			isStandalone: false,
			selector: "clr-file-input-container",
			inputs: { customButtonLabel: ["clrButtonLabel", "customButtonLabel"] },
			host: { properties: {
				"class.clr-form-control": "true",
				"class.clr-form-control-disabled": "disabled",
				"class.clr-row": "addGrid()"
			} },
			providers: [
				NgControlService,
				ControlIdService,
				ControlClassService
			],
			queries: [
				{
					propertyName: "fileList",
					first: true,
					predicate: i0.forwardRef(() => ClrFileList),
					descendants: true,
					isSignal: true
				},
				{
					propertyName: "fileInputQuery",
					first: true,
					predicate: i0.forwardRef(() => ClrFileInput),
					descendants: true,
					isSignal: true
				},
				{
					propertyName: "fileSuccessComponent",
					first: true,
					predicate: ClrFileSuccess,
					descendants: true,
					isSignal: true
				},
				{
					propertyName: "fileErrorComponent",
					first: true,
					predicate: ClrFileError,
					descendants: true,
					isSignal: true
				}
			],
			viewQueries: [{
				propertyName: "browseButtonElementRef",
				first: true,
				predicate: ["browseButton"],
				descendants: true
			}, {
				propertyName: "fileListFileInputElementRef",
				first: true,
				predicate: ["fileListFileInput"],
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
      <div class="clr-file-input-wrapper">
        <ng-content select="[clrFileInput]"></ng-content>

        <!-- file input to handle adding new files to selection when file list is present (prevent replacing selected files on the main file input) -->
        @if (fileList()) {
          <input
            #fileListFileInput
            type="file"
            class="clr-file-input"
            tabindex="-1"
            aria-hidden="true"
            [accept]="accept"
            [multiple]="multiple"
            [disabled]="disabled"
            (change)="addFilesToSelection(fileListFileInput.files)"
          />
        }

        <button
          #browseButton
          type="button"
          class="btn btn-sm clr-file-input-browse-button"
          [attr.aria-describedby]="browseButtonDescribedBy"
          [disabled]="disabled"
          (click)="browse()"
        >
          <cds-icon shape="folder-open"></cds-icon>
          <span class="clr-file-input-browse-button-text">{{ browseButtonText }}</span>
        </button>
        @if (!fileList() && fileInput?.selection?.fileCount) {
          <button
            type="button"
            class="btn btn-sm clr-file-input-clear-button"
            [attr.aria-label]="fileInput?.selection?.clearFilesButtonLabel"
            (click)="clearSelectedFiles()"
          >
            <cds-icon shape="times" status="neutral"></cds-icon>
          </button>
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

      <!-- If this is present, this file input becomes an "advanced" file input. -->
      <ng-container>
        <div class="clr-file-list-break"></div>
        <ng-content select="clr-file-list"></ng-content>
      </ng-container>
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
					type: i1$1.ClrIcon,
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
	type: ClrFileInputContainer,
	decorators: [{
		type: Component,
		args: [{
			selector: "clr-file-input-container",
			template: `
    <ng-content select="label"></ng-content>
    @if (!label && addGrid()) {
      <label></label>
    }
    <div class="clr-control-container" [ngClass]="controlClass()">
      <div class="clr-file-input-wrapper">
        <ng-content select="[clrFileInput]"></ng-content>

        <!-- file input to handle adding new files to selection when file list is present (prevent replacing selected files on the main file input) -->
        @if (fileList()) {
          <input
            #fileListFileInput
            type="file"
            class="clr-file-input"
            tabindex="-1"
            aria-hidden="true"
            [accept]="accept"
            [multiple]="multiple"
            [disabled]="disabled"
            (change)="addFilesToSelection(fileListFileInput.files)"
          />
        }

        <button
          #browseButton
          type="button"
          class="btn btn-sm clr-file-input-browse-button"
          [attr.aria-describedby]="browseButtonDescribedBy"
          [disabled]="disabled"
          (click)="browse()"
        >
          <cds-icon shape="folder-open"></cds-icon>
          <span class="clr-file-input-browse-button-text">{{ browseButtonText }}</span>
        </button>
        @if (!fileList() && fileInput?.selection?.fileCount) {
          <button
            type="button"
            class="btn btn-sm clr-file-input-clear-button"
            [attr.aria-label]="fileInput?.selection?.clearFilesButtonLabel"
            (click)="clearSelectedFiles()"
          >
            <cds-icon shape="times" status="neutral"></cds-icon>
          </button>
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

      <!-- If this is present, this file input becomes an "advanced" file input. -->
      <ng-container>
        <div class="clr-file-list-break"></div>
        <ng-content select="clr-file-list"></ng-content>
      </ng-container>
    </div>
  `,
			host: {
				"[class.clr-form-control]": "true",
				"[class.clr-form-control-disabled]": "disabled",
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
	propDecorators: {
		customButtonLabel: [{
			type: Input,
			args: ["clrButtonLabel"]
		}],
		fileList: [{
			type: i0.ContentChild,
			args: [forwardRef(() => ClrFileList), { isSignal: true }]
		}],
		fileInputQuery: [{
			type: i0.ContentChild,
			args: [forwardRef(() => ClrFileInput), { isSignal: true }]
		}],
		browseButtonElementRef: [{
			type: ViewChild,
			args: ["browseButton"]
		}],
		fileListFileInputElementRef: [{
			type: ViewChild,
			args: ["fileListFileInput"]
		}],
		fileSuccessComponent: [{
			type: i0.ContentChild,
			args: [i0.forwardRef(() => ClrFileSuccess), { isSignal: true }]
		}],
		fileErrorComponent: [{
			type: i0.ContentChild,
			args: [i0.forwardRef(() => ClrFileError), { isSignal: true }]
		}]
	}
});
var ClrFileInput = class ClrFileInput extends WrappedFormControl {
	constructor(injector, renderer, viewContainerRef, elementRef, control, commonStrings) {
		super(viewContainerRef, ClrFileInputContainer, injector, control, renderer, elementRef);
		this.elementRef = elementRef;
		this.control = control;
		this.commonStrings = commonStrings;
		this.selectedFiles = signal(void 0, ...ngDevMode ? [{ debugName: "selectedFiles" }] : /* istanbul ignore next */ []);
		this.currentSelection = linkedSignal(() => this.summarize(this.selectedFiles()), ...ngDevMode ? [{ debugName: "currentSelection" }] : /* istanbul ignore next */ []);
	}
	get files() {
		return this.selectedFiles() ?? [];
	}
	get selection() {
		return this.currentSelection();
	}
	set selection(value) {
		this.currentSelection.set(value);
	}
	ngOnInit() {
		super.ngOnInit();
		const form = this.elementRef.nativeElement.form;
		if (form) this.removeResetListener = this.renderer.listen(form, "reset", (event) => {
			queueMicrotask(() => {
				if (!event.defaultPrevented) this.updateSelection();
			});
		});
	}
	ngOnDestroy() {
		super.ngOnDestroy();
		this.removeResetListener?.();
	}
	handleChange() {
		this.updateSelection();
	}
	updateSelection() {
		const files = this.elementRef.nativeElement.files;
		if (!files) return;
		this.selectedFiles.set(Array.from(files));
	}
	summarize(files) {
		if (!files) return;
		let selectionButtonLabel = "";
		let clearFilesButtonLabel = "";
		if (files.length === 1) {
			const filename = files[0].name;
			selectionButtonLabel = filename;
			clearFilesButtonLabel = this.commonStrings.parse(this.commonStrings.keys.clearFile, { FILE: filename });
		} else if (files.length > 1) {
			const fileCount = files.length.toString();
			selectionButtonLabel = this.commonStrings.parse(this.commonStrings.keys.fileCount, { COUNT: fileCount });
			clearFilesButtonLabel = this.commonStrings.parse(this.commonStrings.keys.clearFiles, { COUNT: fileCount });
		}
		return {
			fileCount: files.length,
			buttonLabel: selectionButtonLabel,
			clearFilesButtonLabel
		};
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrFileInput,
			deps: [
				{ token: Injector },
				{ token: Renderer2 },
				{ token: ViewContainerRef },
				{ token: ElementRef },
				{
					token: NgControl,
					optional: true,
					self: true
				},
				{ token: ClrCommonStringsService }
			],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrFileInput,
			isStandalone: false,
			selector: "input[type=\"file\"][clrFileInput]",
			host: {
				attributes: {
					"tabindex": "-1",
					"aria-hidden": "true"
				},
				listeners: { "change": "handleChange()" },
				properties: { "class.clr-file-input": "true" }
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
	type: ClrFileInput,
	decorators: [{
		type: Directive,
		args: [{
			selector: "input[type=\"file\"][clrFileInput]",
			host: {
				tabindex: "-1",
				"aria-hidden": "true",
				"[class.clr-file-input]": "true"
			},
			standalone: false
		}]
	}],
	ctorParameters: () => [
		{ type: Injector },
		{ type: Renderer2 },
		{ type: ViewContainerRef },
		{ type: ElementRef },
		{
			type: NgControl,
			decorators: [{ type: Self }, { type: Optional }]
		},
		{ type: ClrCommonStringsService }
	],
	propDecorators: { handleChange: [{
		type: HostListener,
		args: ["change"]
	}] }
});
var ClrFileInputValidator = class ClrFileInputValidator {
	constructor(elementRef) {
		this.elementRef = elementRef;
	}
	validate(control) {
		const files = control.value;
		const fileInputElement = this.elementRef.nativeElement;
		const errors = {};
		if (fileInputElement.required && files?.length === 0) errors.required = true;
		const accept = fileInputElement.accept ? fileInputElement.accept.split(",").map((type) => type.trim()) : null;
		if (files?.length > 0 && (accept || this.minFileSize || this.maxFileSize)) for (let i = 0; i < files.length; i++) {
			const file = files[i];
			if (accept && accept.length) {
				if (!this.validateAccept(file, accept)) {
					errors.accept = errors.accept || [];
					errors.accept.push({
						name: file.name,
						accept,
						type: file.type || "",
						extension: this.getSuffixByDepth(file.name, 2)
					});
				}
			}
			if (this.minFileSize && file.size < this.minFileSize) {
				errors.minFileSize = errors.minFileSize || [];
				errors.minFileSize.push({
					name: file.name,
					minFileSize: this.minFileSize,
					actualFileSize: file.size
				});
			}
			if (this.maxFileSize && file.size > this.maxFileSize) {
				errors.maxFileSize = errors.maxFileSize || [];
				errors.maxFileSize.push({
					name: file.name,
					maxFileSize: this.maxFileSize,
					actualFileSize: file.size
				});
			}
		}
		return Object.keys(errors).length ? errors : null;
	}
	getSuffixByDepth(filename, depth) {
		const match = filename.toLowerCase().match(new RegExp(`(\\.[^.]+){1,${depth}}$`, "i"));
		return match ? match[0] : "";
	}
	validateAccept(file, acceptList) {
		const name = file.name.toLowerCase();
		const type = (file.type || "").toLowerCase();
		for (const entryRaw of acceptList) {
			const entry = entryRaw.trim().toLowerCase();
			if (!entry) continue;
			if (entry.startsWith(".")) {
				const depth = (entry.match(/\./g) || []).length;
				if (this.getSuffixByDepth(name, depth) === entry) return true;
				continue;
			}
			if (entry.endsWith("/*")) {
				const prefix = entry.slice(0, entry.length - 1);
				if (type.startsWith(prefix)) return true;
			} else if (entry.includes("/") && type === entry) return true;
		}
		return false;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrFileInputValidator,
			deps: [{ token: ElementRef }],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrFileInputValidator,
			isStandalone: false,
			selector: "input[type=\"file\"][clrFileInput]",
			inputs: {
				minFileSize: ["clrMinFileSize", "minFileSize"],
				maxFileSize: ["clrMaxFileSize", "maxFileSize"]
			},
			providers: [{
				provide: NG_VALIDATORS,
				useExisting: ClrFileInputValidator,
				multi: true
			}],
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrFileInputValidator,
	decorators: [{
		type: Directive,
		args: [{
			selector: "input[type=\"file\"][clrFileInput]",
			providers: [{
				provide: NG_VALIDATORS,
				useExisting: ClrFileInputValidator,
				multi: true
			}],
			standalone: false
		}]
	}],
	ctorParameters: () => [{ type: ElementRef }],
	propDecorators: {
		minFileSize: [{
			type: Input,
			args: ["clrMinFileSize"]
		}],
		maxFileSize: [{
			type: Input,
			args: ["clrMaxFileSize"]
		}]
	}
});
var ClrFileInputValueAccessor = class ClrFileInputValueAccessor {
	constructor(elementRef) {
		this.elementRef = elementRef;
		this.onChange = (_value) => {};
		this.onTouched = () => {};
	}
	writeValue(value) {
		if (value !== void 0 && value !== null && !(value instanceof FileList)) throw new Error("The value of a file input control must be a FileList.");
		if (value) selectFiles(this.elementRef.nativeElement, value);
		else if (this.elementRef.nativeElement.files?.length) clearFiles(this.elementRef.nativeElement);
	}
	registerOnChange(fn) {
		this.onChange = fn;
	}
	registerOnTouched(fn) {
		this.onTouched = fn;
	}
	setDisabledState(isDisabled) {
		this.elementRef.nativeElement.disabled = isDisabled;
	}
	handleChange() {
		this.onTouched();
		this.onChange(this.elementRef.nativeElement.files);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrFileInputValueAccessor,
			deps: [{ token: ElementRef }],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "14.0.0",
			version: "22.3.2",
			type: ClrFileInputValueAccessor,
			isStandalone: false,
			selector: "input[type=\"file\"][clrFileInput]",
			host: { listeners: { "change": "handleChange()" } },
			providers: [{
				provide: NG_VALUE_ACCESSOR,
				useExisting: ClrFileInputValueAccessor,
				multi: true
			}],
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrFileInputValueAccessor,
	decorators: [{
		type: Directive,
		args: [{
			selector: "input[type=\"file\"][clrFileInput]",
			providers: [{
				provide: NG_VALUE_ACCESSOR,
				useExisting: ClrFileInputValueAccessor,
				multi: true
			}],
			standalone: false
		}]
	}],
	ctorParameters: () => [{ type: ElementRef }],
	propDecorators: { handleChange: [{
		type: HostListener,
		args: ["change"]
	}] }
});
var ClrFileInputModule = class ClrFileInputModule {
	constructor() {
		ClarityIcons.addIcons(folderOpenIcon, successStandardIcon, errorStandardIcon, timesIcon);
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrFileInputModule,
			deps: [],
			target: i0.ɵɵFactoryTarget.NgModule
		});
	}
	static {
		this.ɵmod = i0.ɵɵngDeclareNgModule({
			minVersion: "14.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrFileInputModule,
			declarations: [
				ClrFileInput,
				ClrFileInputContainer,
				ClrFileInputValidator,
				ClrFileInputValueAccessor,
				ClrFileList,
				ClrFileMessagesTemplate,
				ClrFileInfo,
				ClrFileSuccess,
				ClrFileError
			],
			imports: [
				CommonModule,
				ClrIcon,
				ClrCommonFormsModule
			],
			exports: [
				ClrCommonFormsModule,
				ClrFileInput,
				ClrFileInputContainer,
				ClrFileInputValidator,
				ClrFileInputValueAccessor,
				ClrFileList,
				ClrFileMessagesTemplate,
				ClrFileInfo,
				ClrFileSuccess,
				ClrFileError
			]
		});
	}
	static {
		this.ɵinj = i0.ɵɵngDeclareInjector({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrFileInputModule,
			imports: [
				CommonModule,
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
	type: ClrFileInputModule,
	decorators: [{
		type: NgModule,
		args: [{
			imports: [
				CommonModule,
				ClrIcon,
				ClrCommonFormsModule
			],
			declarations: [
				ClrFileInput,
				ClrFileInputContainer,
				ClrFileInputValidator,
				ClrFileInputValueAccessor,
				ClrFileList,
				ClrFileMessagesTemplate,
				ClrFileInfo,
				ClrFileSuccess,
				ClrFileError
			],
			exports: [
				ClrCommonFormsModule,
				ClrFileInput,
				ClrFileInputContainer,
				ClrFileInputValidator,
				ClrFileInputValueAccessor,
				ClrFileList,
				ClrFileMessagesTemplate,
				ClrFileInfo,
				ClrFileSuccess,
				ClrFileError
			]
		}]
	}],
	ctorParameters: () => []
});
export { CLR_FILE_MESSAGES_TEMPLATE_CONTEXT, ClrFileError, ClrFileInfo, ClrFileInput, ClrFileInputContainer, ClrFileInputModule, ClrFileInputValidator, ClrFileInputValueAccessor, ClrFileList, ClrFileMessagesTemplate, ClrFileSuccess, buildFileList, clearFiles, selectFiles };

//# sourceMappingURL=clr-angular-forms-file-input.mjs.map