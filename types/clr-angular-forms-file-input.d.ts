/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { AfterContentChecked, ElementRef, InjectionToken, Injector, OnDestroy, OnInit, Renderer2, TemplateRef, ViewContainerRef } from "@angular/core";
import { AbstractControl, ControlValueAccessor, NgControl, ValidationErrors, Validator } from "@angular/forms";
import * as i10 from "@clr/angular/forms/common";
import { ClrAbstractContainer, WrappedFormControl } from "@clr/angular/forms/common";
import { ClrCommonStringsService } from "@clr/angular/utils";
import * as i8 from "@angular/common";
import * as i9 from "@clr/angular/icon";
export interface ClrFileListValidationErrors {
  required?: boolean;
  accept?: ClrFileAcceptError[];
  minFileSize?: ClrFileMinFileSizeError[];
  maxFileSize?: ClrFileMaxFileSizeError[];
}
export interface ClrFileAcceptError {
  /**
   * The name of the selected file.
   */
  name: string;
  /**
   * The file types that are accepted by the file input.
   */
  accept: string[];
  /**
   * The actual MIME type of the selected file.
   */
  type: string;
  /**
   * The actual extension of the selected file.
   */
  extension: string;
}
export interface ClrFileMinFileSizeError {
  /**
   * The name of the selected file.
   */
  name: string;
  /**
   * The minimum file size that is accepted by the file input.
   */
  minFileSize: number;
  /**
   * The actual size of the selected file.
   */
  actualFileSize: number;
}
export interface ClrFileMaxFileSizeError {
  /**
   * The name of the selected file.
   */
  name: string;
  /**
   * The maximum file size that is accepted by the file input.
   */
  maxFileSize: number;
  /**
   * The actual size of the selected file.
   */
  actualFileSize: number;
}
export interface ClrSingleFileValidationErrors {
  accept?: ClrFileAcceptError;
  minFileSize?: ClrFileMinFileSizeError;
  maxFileSize?: ClrFileMaxFileSizeError;
}
export interface ClrFileMessagesTemplateContext {
  $implicit: File;
  success: boolean;
  errors: ClrSingleFileValidationErrors;
}
export declare class ClrFileMessagesTemplate {
  readonly templateRef: TemplateRef<ClrFileMessagesTemplateContext>;
  static ngTemplateContextGuard(_directive: ClrFileMessagesTemplate, _context: unknown): _context is ClrFileMessagesTemplateContext;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrFileMessagesTemplate, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrFileMessagesTemplate, "ng-template[clr-file-messages]", never, {}, {}, never, never, false, never>;
}
export declare class ClrFileList {
  protected readonly fileMessagesTemplate: import("@angular/core").Signal<ClrFileMessagesTemplate | undefined>;
  protected injectorCache: Map<File, Injector>;
  private contextCache;
  private readonly injector;
  private readonly commonStrings;
  private readonly ngControlService;
  private readonly fileInputContainer;
  constructor();
  protected get files(): File[];
  protected getClearFileLabel(filename: string): string;
  protected clearFile(fileToRemove: File): void;
  protected createFileMessagesTemplateContext(file: File): ClrFileMessagesTemplateContext;
  private createFileMessagesTemplateInjector;
  private errorsEqual;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrFileList, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrFileList, "clr-file-list", never, {}, {}, ["fileMessagesTemplate"], never, false, never>;
}
export declare class ClrFileInputContainer extends ClrAbstractContainer implements AfterContentChecked {
  customButtonLabel?: string | null;
  protected readonly fileList: import("@angular/core").Signal<ClrFileList | undefined>;
  private readonly fileInputQuery;
  private browseButtonElementRef;
  private fileListFileInputElementRef;
  private readonly fileSuccessComponent;
  private readonly fileErrorComponent;
  private readonly inputAttributes;
  private readonly commonStrings;
  private readonly inputAttributesObserver;
  get fileInput(): ClrFileInput;
  protected get accept(): string;
  protected get multiple(): boolean;
  protected get disabled(): boolean | null;
  protected get browseButtonText(): string;
  protected get browseButtonDescribedBy(): string;
  protected get successMessagePresent(): boolean;
  protected get errorMessagePresent(): boolean;
  ngAfterContentChecked(): void;
  focusBrowseButton(): void;
  protected browse(): void;
  protected clearSelectedFiles(): void;
  protected addFilesToSelection(newFiles: FileList | null): void;
  private readInputAttributes;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrFileInputContainer, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrFileInputContainer, "clr-file-input-container", never, {
    "customButtonLabel": {
      "alias": "clrButtonLabel";
      "required": false;
    };
  }, {}, ["fileList", "fileInputQuery", "fileSuccessComponent", "fileErrorComponent"], ["label", "[clrFileInput]", "clr-control-helper", "clr-control-error", "clr-control-success", "clr-file-list"], false, never>;
}
export interface ClrFileInputSelection {
  fileCount: number;
  buttonLabel: string;
  clearFilesButtonLabel: string;
}
export declare class ClrFileInput extends WrappedFormControl<ClrFileInputContainer> implements OnInit, OnDestroy {
  readonly elementRef: ElementRef<HTMLInputElement>;
  private readonly control;
  private readonly commonStrings;
  private readonly selectedFiles;
  private readonly currentSelection;
  private removeResetListener?;
  constructor(injector: Injector, renderer: Renderer2, viewContainerRef: ViewContainerRef, elementRef: ElementRef<HTMLInputElement>, control: NgControl, commonStrings: ClrCommonStringsService);
  /** The selected files, in the order of the native input. */
  get files(): readonly File[];
  get selection(): ClrFileInputSelection | undefined;
  set selection(value: ClrFileInputSelection | undefined);
  ngOnInit(): void;
  ngOnDestroy(): void;
  private handleChange;
  private updateSelection;
  private summarize;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrFileInput, [null, null, null, null, {
    optional: true;
    self: true;
  }, null]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrFileInput, "input[type=\"file\"][clrFileInput]", never, {}, {}, never, never, false, never>;
}
export declare class ClrFileInputValidator implements Validator {
  private readonly elementRef;
  minFileSize?: number;
  maxFileSize?: number;
  constructor(elementRef: ElementRef<HTMLInputElement>);
  validate(control: AbstractControl<FileList>): ValidationErrors | null;
  private getSuffixByDepth;
  private validateAccept;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrFileInputValidator, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrFileInputValidator, "input[type=\"file\"][clrFileInput]", never, {
    "minFileSize": {
      "alias": "clrMinFileSize";
      "required": false;
    };
    "maxFileSize": {
      "alias": "clrMaxFileSize";
      "required": false;
    };
  }, {}, never, never, false, never>;
}
export declare class ClrFileInputValueAccessor implements ControlValueAccessor {
  private readonly elementRef;
  constructor(elementRef: ElementRef<HTMLInputElement>);
  writeValue(value: FileList | null | undefined): void;
  registerOnChange(fn: (value: FileList | null) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(isDisabled: boolean): void;
  private handleChange;
  private onChange;
  private onTouched;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrFileInputValueAccessor, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrFileInputValueAccessor, "input[type=\"file\"][clrFileInput]", never, {}, {}, never, never, false, never>;
}
export declare const CLR_FILE_MESSAGES_TEMPLATE_CONTEXT: InjectionToken<ClrFileMessagesTemplateContext>;
export declare class ClrFileInfo {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrFileInfo, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrFileInfo, "clr-file-info", never, {}, {}, never, ["*"], false, never>;
}
export declare class ClrFileSuccess {
  protected readonly context: ClrFileMessagesTemplateContext;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrFileSuccess, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrFileSuccess, "clr-file-success", never, {}, {}, never, ["*"], false, never>;
}
export declare class ClrFileError {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrFileError, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrFileError, "clr-file-error", never, {}, {}, never, ["*"], false, never>;
}
export declare class ClrFileInputModule {
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrFileInputModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrFileInputModule, [typeof ClrFileInput, typeof ClrFileInputContainer, typeof ClrFileInputValidator, typeof ClrFileInputValueAccessor, typeof ClrFileList, typeof ClrFileMessagesTemplate, typeof ClrFileInfo, typeof ClrFileSuccess, typeof ClrFileError], [typeof i8.CommonModule, typeof i9.ClrIcon, typeof i10.ClrCommonFormsModule], [typeof i10.ClrCommonFormsModule, typeof ClrFileInput, typeof ClrFileInputContainer, typeof ClrFileInputValidator, typeof ClrFileInputValueAccessor, typeof ClrFileList, typeof ClrFileMessagesTemplate, typeof ClrFileInfo, typeof ClrFileSuccess, typeof ClrFileError]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrFileInputModule>;
}
export declare function buildFileList(files: File[]): FileList;
export declare function selectFiles(fileInputElement: HTMLInputElement, files: File[] | FileList): void;
export declare function clearFiles(fileInputElement: HTMLInputElement): void;