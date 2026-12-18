/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  Directive,
  ElementRef,
  HostListener,
  Injector,
  linkedSignal,
  OnDestroy,
  OnInit,
  Optional,
  Renderer2,
  Self,
  signal,
  ViewContainerRef,
} from '@angular/core';
import { NgControl } from '@angular/forms';
import { WrappedFormControl } from '@clr/angular/forms/common';
import { ClrCommonStringsService } from '@clr/angular/utils';

import { ClrFileInputContainer } from './file-input-container';

export interface ClrFileInputSelection {
  fileCount: number;
  buttonLabel: string;
  clearFilesButtonLabel: string;
}

@Directive({
  selector: 'input[type="file"][clrFileInput]',
  host: {
    tabindex: '-1', // Remove the hidden file `input` element from the tab order because the browse `button` replaces it.
    'aria-hidden': 'true', // Remove the hidden file `input` element from the accessibility tree because the browse `button` replaces it.
    '[class.clr-file-input]': 'true',
  },
  standalone: false,
})
export class ClrFileInput extends WrappedFormControl<ClrFileInputContainer> implements OnInit, OnDestroy {
  // Undefined until the first selection change, so that `selection` is undefined until then (as before).
  private readonly selectedFiles = signal<readonly File[] | undefined>(undefined);

  // Follows the selected files and the localized strings. A value assigned by the consumer is kept until they change.
  private readonly currentSelection = linkedSignal(() => this.summarize(this.selectedFiles()));

  private removeResetListener?: () => void;

  constructor(
    injector: Injector,
    renderer: Renderer2,
    viewContainerRef: ViewContainerRef,
    readonly elementRef: ElementRef<HTMLInputElement>,
    @Self() @Optional() private readonly control: NgControl,
    private readonly commonStrings: ClrCommonStringsService
  ) {
    super(viewContainerRef, ClrFileInputContainer, injector, control, renderer, elementRef);
  }

  /** The selected files, in the order of the native input. */
  get files(): readonly File[] {
    return this.selectedFiles() ?? [];
  }

  get selection(): ClrFileInputSelection | undefined {
    return this.currentSelection();
  }
  set selection(value: ClrFileInputSelection | undefined) {
    this.currentSelection.set(value);
  }

  override ngOnInit() {
    super.ngOnInit();

    // A native form reset clears the input without firing a `change` event.
    // The form owner is read once, so an input moved to another form later keeps the first one.
    const form = this.elementRef.nativeElement.form;

    if (form) {
      // Listen on the form, because a `reset` event does not leave a shadow root.
      this.removeResetListener = this.renderer.listen(form, 'reset', (event: Event) => {
        // The `reset` event fires before the form controls are reset, and a later listener can still cancel it.
        queueMicrotask(() => {
          if (!event.defaultPrevented) {
            this.updateSelection();
          }
        });
      });
    }
  }

  override ngOnDestroy() {
    super.ngOnDestroy();
    this.removeResetListener?.();
  }

  @HostListener('change')
  private handleChange() {
    this.updateSelection();
  }

  private updateSelection() {
    const files = this.elementRef.nativeElement.files;

    if (!files) {
      return;
    }

    this.selectedFiles.set(Array.from(files));
  }

  private summarize(files: readonly File[] | undefined): ClrFileInputSelection | undefined {
    if (!files) {
      return undefined;
    }

    let selectionButtonLabel = '';
    let clearFilesButtonLabel = '';

    if (files.length === 1) {
      const filename = files[0].name;

      selectionButtonLabel = filename;

      clearFilesButtonLabel = this.commonStrings.parse(this.commonStrings.keys.clearFile, {
        FILE: filename,
      });
    } else if (files.length > 1) {
      const fileCount = files.length.toString();

      selectionButtonLabel = this.commonStrings.parse(this.commonStrings.keys.fileCount, {
        COUNT: fileCount,
      });

      clearFilesButtonLabel = this.commonStrings.parse(this.commonStrings.keys.clearFiles, {
        COUNT: fileCount,
      });
    }

    return {
      fileCount: files.length,
      buttonLabel: selectionButtonLabel,
      clearFilesButtonLabel,
    };
  }
}
