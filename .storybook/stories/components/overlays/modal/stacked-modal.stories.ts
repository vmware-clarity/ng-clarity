/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ClrModalModule } from '@clr/angular/modal';
import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { hideControls } from '@storybook-helpers/arg-types';
import { CommonModules } from '@storybook-helpers/common';
import { type Element, elements } from '@storybook-helpers/elements.data';

/** The story hand-writes the modal markup, so there is no component behind the args. */
type StackedModalArgs = {
  elements: Element[];
};

const meta = {
  title: 'Components/Overlays/Modal/Stacked Modal',
  decorators: [
    moduleMetadata({
      imports: [...CommonModules, ClrModalModule],
    }),
  ],
  argTypes: {
    // story helpers
    ...hideControls('elements'),
  },
  args: {
    // story helpers
    elements,
  },
  render: args => ({
    template: `
      <div><strong>This story is NOT an endorsement of this UX pattern.</strong></div>

      <button type="button" class="btn btn-primary" (click)="modal1Open = true">Open Modal 1</button>

      <clr-modal [(clrModalOpen)]="modal1Open">
        <h3 class="modal-title">Modal 1</h3>
        <div class="modal-body">
          This is modal 1.

          <button type="button" class="btn btn-primary" (click)="modal2Open = true">Open Modal 2</button>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary" (click)="modal1Open = false">Close</button>
        </div>
      </clr-modal>

      <clr-modal [(clrModalOpen)]="modal2Open">
        <h3 class="modal-title">Modal 2</h3>
        <div class="modal-body">This is modal 2. Pressing escape should only close this modal, not both.</div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary" (click)="modal2Open = false">Close</button>
        </div>
      </clr-modal>
    `,
    props: args,
  }),
} satisfies Meta<StackedModalArgs>;

export default meta;

type Story = StoryObj<StackedModalArgs>;

export const StackedModal: Story = {};
