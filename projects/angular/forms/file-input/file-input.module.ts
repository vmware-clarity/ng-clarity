/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { NgModule } from '@angular/core';
import { ClrCommonFormsModule } from '@clr/angular/forms/common';

import { ClrFileInput } from './file-input';
import { ClrFileInputContainer } from './file-input-container';
import { ClrFileInputValidator } from './file-input-validator';
import { ClrFileInputValueAccessor } from './file-input-value-accessor';
import { ClrFileList } from './file-list';
import { ClrFileError, ClrFileInfo, ClrFileSuccess } from './file-messages';
import { ClrFileMessagesTemplate } from './file-messages-template';

@NgModule({
  imports: [
    ClrFileInput,
    ClrFileInputContainer,
    ClrFileInputValidator,
    ClrFileInputValueAccessor,
    ClrFileList,
    ClrFileMessagesTemplate,
    ClrFileInfo,
    ClrFileSuccess,
    ClrFileError,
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
    ClrFileError,
  ],
})
export class ClrFileInputModule {}
