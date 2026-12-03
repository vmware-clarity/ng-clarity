/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  AfterContentChecked,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  effect,
  ElementRef,
  forwardRef,
  inject,
  Input,
  signal,
  ViewChild,
} from '@angular/core';
import {
  ClrAbstractContainer,
  ControlClassService,
  ControlIdService,
  NgControlService,
} from '@clr/angular/forms/common';
import { ClrCommonStringsService } from '@clr/angular/utils';

import { ClrFileInput } from './file-input';
import { selectFiles } from './file-input.helpers';
import { ClrFileList } from './file-list';
import { ClrFileError, ClrFileSuccess } from './file-messages';

@Component({
  selector: 'clr-file-input-container',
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
    '[class.clr-form-control]': 'true',
    '[class.clr-form-control-disabled]': 'disabled',
    '[class.clr-row]': 'addGrid()',
  },
  providers: [NgControlService, ControlIdService, ControlClassService],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClrFileInputContainer extends ClrAbstractContainer implements AfterContentChecked {
  @Input('clrButtonLabel') customButtonLabel?: string;

  protected readonly fileList = contentChild<ClrFileList>(forwardRef(() => ClrFileList));

  private readonly fileInputQuery = contentChild<ClrFileInput>(forwardRef(() => ClrFileInput));

  @ViewChild('browseButton') private browseButtonElementRef!: ElementRef<HTMLButtonElement>;
  @ViewChild('fileListFileInput') private fileListFileInputElementRef!: ElementRef<HTMLInputElement>;

  // These are for the "message present" override properties
  private readonly fileSuccessComponent = contentChild(ClrFileSuccess);
  private readonly fileErrorComponent = contentChild(ClrFileError);

  // Consumers set these attributes on the native input, so they change without notifying the container.
  private readonly inputAttributes = signal<InputAttributes>(
    { accept: '', multiple: false, disabled: false },
    { equal: sameAttributes }
  );

  private readonly commonStrings = inject(ClrCommonStringsService);

  // Host bindings and direct writes change the attributes after the content check, so they are observed too.
  private readonly inputAttributesObserver = effect(onCleanup => {
    const input = this.fileInputQuery()?.elementRef.nativeElement;

    if (!input) {
      return;
    }

    const observer = new MutationObserver(() => this.readInputAttributes());

    observer.observe(input, { attributeFilter: ['accept', 'multiple', 'disabled'] });
    onCleanup(() => observer.disconnect());
  });

  get fileInput(): ClrFileInput {
    return this.fileInputQuery();
  }

  protected get accept() {
    return this.inputAttributes().accept;
  }

  protected get multiple() {
    return this.inputAttributes().multiple;
  }

  protected get disabled() {
    return this.control ? this.controlState().disabled : this.inputAttributes().disabled;
  }

  protected get browseButtonText() {
    const selectionButtonLabel = this.fileList() ? undefined : this.fileInput?.selection?.buttonLabel;

    return selectionButtonLabel || this.customButtonLabel || this.commonStrings.keys.browse;
  }

  protected get browseButtonDescribedBy() {
    return `${this.label?.forAttr} ${this.fileInput.elementRef.nativeElement.getAttribute('aria-describedby')}`;
  }

  protected override get successMessagePresent() {
    return super.successMessagePresent || !!this.fileSuccessComponent();
  }

  protected override get errorMessagePresent() {
    return super.errorMessagePresent || !!this.fileErrorComponent();
  }

  // Runs after the consumer's template bindings on the native input, and before this view is checked.
  ngAfterContentChecked() {
    this.readInputAttributes();
  }

  focusBrowseButton() {
    this.browseButtonElementRef.nativeElement.focus();
  }

  protected browse() {
    const fileInputElementRef =
      this.fileList() && this.multiple ? this.fileListFileInputElementRef : this.fileInput.elementRef;

    fileInputElementRef.nativeElement.click();
  }

  protected clearSelectedFiles() {
    this.fileInput.elementRef.nativeElement.value = '';
    this.fileInput.elementRef.nativeElement.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));

    this.focusBrowseButton();
  }

  protected addFilesToSelection(newFiles: FileList | null) {
    if (!newFiles?.length) {
      return;
    }

    // start with new files
    const mergedFiles = [...newFiles];

    // add existing files if a new file doesn't have the same name
    // (read from the input, because code may have set its files without a `change` event)
    for (const existingFile of Array.from(this.fileInput.elementRef.nativeElement.files ?? [])) {
      if (!mergedFiles.some(file => file.name === existingFile.name)) {
        mergedFiles.push(existingFile);
      }
    }

    // update file selection
    selectFiles(this.fileInput.elementRef.nativeElement, mergedFiles);
  }

  private readInputAttributes() {
    const input = this.fileInput?.elementRef.nativeElement;

    if (input) {
      this.inputAttributes.set({ accept: input.accept, multiple: input.multiple, disabled: input.disabled });
    }
  }
}

type InputAttributes = Pick<HTMLInputElement, 'accept' | 'multiple' | 'disabled'>;

function sameAttributes(a: InputAttributes, b: InputAttributes) {
  return a.accept === b.accept && a.multiple === b.multiple && a.disabled === b.disabled;
}
