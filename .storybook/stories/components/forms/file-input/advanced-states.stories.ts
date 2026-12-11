/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { FormsModule } from '@angular/forms';
import { ClrFormLayout } from '@clr/angular/forms/common';
import { ClrFileInputModule } from '@clr/angular/forms/file-input';
import { type Meta, moduleMetadata, type StoryContext, type StoryObj } from '@storybook/angular';
import { toCamelCase, toKebabCase } from '@storybook-helpers/casing.helpers';

import { clearFiles, selectFiles } from '../../../../../projects/angular/forms/file-input/file-input.helpers';

/**
 * This file has no `component:` and the single arg is named after `ClrForm`'s input alias
 * (`@Input('clrLayout') layout`), so no class can serve as the args base.
 */
type AdvancedFileInputStatesArgs = {
  clrLayout: ClrFormLayout | string;
};

const meta = {
  title: 'Components/Forms/File Input/Advanced States',
  decorators: [
    moduleMetadata({
      imports: [FormsModule, ClrFileInputModule],
    }),
  ],
  argTypes: {
    // form inputs
    clrLayout: { control: { disable: true } },
  },
  render: args => ({
    template: `
      <form clrForm [clrLayout]="clrLayout">
        <div>${advancedFileInputTemplateFn('Success State')}</div>
        <div>${advancedFileInputTemplateFn('Empty Error State')}</div>
        <div>${advancedFileInputTemplateFn('Multiple Files Success State')}</div>
        <div>${advancedFileInputTemplateFn('Multiple Files Error State')}</div>
        <div>${advancedFileInputTemplateFn('Multiple Files Mixed State')}</div>
        <div>${advancedFileInputTemplateFn('Long Filename')}</div>

        <clr-file-input-container>
          <label>Disabled</label>
          <input type="file" clrFileInput disabled />
        </clr-file-input-container>
      </form>
    `,
    props: { ...args },
  }),
} satisfies Meta<AdvancedFileInputStatesArgs>;

export default meta;

type Story = StoryObj<AdvancedFileInputStatesArgs>;

export const VerticalAdvancedFileInputStates: Story = {
  play: fileInputStatesPlayFn,
  args: {
    clrLayout: ClrFormLayout.VERTICAL,
  },
};

export const HorizontalAdvancedFileInputStates: Story = {
  play: fileInputStatesPlayFn,
  args: {
    clrLayout: ClrFormLayout.HORIZONTAL,
  },
};

export const CompactAdvancedFileInputStates: Story = {
  play: fileInputStatesPlayFn,
  args: {
    clrLayout: ClrFormLayout.COMPACT,
  },
};

function advancedFileInputTemplateFn(label: string) {
  const id = `${toKebabCase(label)}-file-input`;
  const ngModel = `${toCamelCase(label)}File`;

  return `
<clr-file-input-container>
  <label>${label}</label>
  <input
    id="${id}"
    name="${id}"
    type="file"
    accept=".txt,text/plain"
    multiple
    required
    clrFileInput
    [clrMinFileSize]="50"
    [clrMaxFileSize]="500"
    [(ngModel)]="${ngModel}"
    #${ngModel}NgModel="ngModel"
  />
  <clr-control-helper>Helper text for file input control</clr-control-helper>
  <clr-control-success>Success message for file input control</clr-control-success>
  <clr-control-error *clrIfError="'required'">Required</clr-control-error>
  @if (${ngModel}NgModel.invalid && !${ngModel}NgModel.control.hasError('required')) {
    <clr-control-error>Error message for file input control</clr-control-error>
  }

  <!-- This makes this file input an "advanced" file input. -->
  <clr-file-list>
    <ng-template clr-file-messages let-file let-errors="errors">
      <clr-file-info>Info text for {{ file.name }}</clr-file-info>
      <clr-file-success>Success message for {{ file.name }}</clr-file-success>
      @if (errors.accept) { <clr-file-error>File type not accepted</clr-file-error> }
      @if (errors.minFileSize) { <clr-file-error>File size too small</clr-file-error> }
      @if (errors.maxFileSize) { <clr-file-error>File size too large</clr-file-error> }
    </ng-template>
  </clr-file-list>
</clr-file-input-container>
`;
}

function fileInputStatesPlayFn({ canvasElement }: StoryContext) {
  const successStateFileInputElement = canvasElement.querySelector('#success-state-file-input') as HTMLInputElement;
  selectFiles(successStateFileInputElement, [new File(['.'.repeat(50)], 'file.txt')]);

  const emptyErrorStateFileInputElement = canvasElement.querySelector(
    '#empty-error-state-file-input'
  ) as HTMLInputElement;
  selectFiles(emptyErrorStateFileInputElement, [new File([''], 'file.txt')]);
  clearFiles(emptyErrorStateFileInputElement);

  const multipleFilesSuccessStateFileInputElement = canvasElement.querySelector(
    '#multiple-files-success-state-file-input'
  ) as HTMLInputElement;
  selectFiles(multipleFilesSuccessStateFileInputElement, [
    new File(['.'.repeat(50)], 'file-1.txt'),
    new File(['.'.repeat(50)], 'file-2.txt'),
    new File(['.'.repeat(50)], 'file-3.txt'),
  ]);

  const multipleFilesErrorStateFileInputElement = canvasElement.querySelector(
    '#multiple-files-error-state-file-input'
  ) as HTMLInputElement;
  selectFiles(multipleFilesErrorStateFileInputElement, [
    new File(['.'.repeat(25)], 'file-1.txt'),
    new File(['.'.repeat(501)], 'file-2.txt'),
    new File(['.'.repeat(50)], 'file-3.png'),
  ]);

  const multipleFilesMixedStateFileInputElement = canvasElement.querySelector(
    '#multiple-files-mixed-state-file-input'
  ) as HTMLInputElement;
  selectFiles(multipleFilesMixedStateFileInputElement, [
    new File(['.'.repeat(25)], 'file-1.txt'),
    new File(['.'.repeat(50)], 'file-2.txt'),
    new File(['.'.repeat(501)], 'file-3.txt'),
  ]);

  const longFilenameFileInputElement = canvasElement.querySelector('#long-filename-file-input') as HTMLInputElement;
  selectFiles(longFilenameFileInputElement, [
    new File(
      [''],
      'long-filename-lorem-ipsum-dolor-sit-amet-consectetur-adipiscing-elit-mauris-a-ante-pharetra-hendrerit-turpis-nec-volutpat-leo-duis-consectetur-tincidunt-risus-non-lobortis.txt'
    ),
  ]);
}
