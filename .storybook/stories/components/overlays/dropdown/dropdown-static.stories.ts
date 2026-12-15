/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ClrDropdown, ClrDropdownModule } from '@clr/angular/popover/dropdown';
import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { CommonModules } from '@storybook-helpers/common';

/**
 * The template is static Clarity markup rather than `<clr-dropdown>` bindings, so no aliased
 * `ClrDropdown` input is an arg here; `showIcon` is the one story-only prop.
 */
type DropdownStaticArgs = ClrDropdown & {
  showIcon: boolean;
};

const meta = {
  title: 'Components/Overlays/Dropdown/Static',
  decorators: [
    moduleMetadata({
      imports: [...CommonModules, ClrDropdownModule],
    }),
  ],
  component: ClrDropdown,
  args: {
    showIcon: false,
  },
  render: args => ({
    template: `
      <div style="margin-bottom: 200px; text-align: center">
        <div class="dropdown open">
          <button class="dropdown-toggle btn btn-primary" type="button">
            Dropdown
            <cds-icon shape="angle" direction="down"></cds-icon>
          </button>
          <div class="dropdown-menu" role="menu">
            <label class="dropdown-header" aria-hidden="true">Dropdown header</label>
            <div aria-label="Dropdown header Action" class="dropdown-item active" role="menuitem">
              @if (showIcon) {
                <cds-icon shape="user"></cds-icon>
              }
              <span>Action</span>
            </div>
            <div
              aria-label="Dropdown header Disabled Link"
              class="dropdown-item disabled"
              role="menuitem"
              aria-disabled="true"
            >
              @if (showIcon) {
                <cds-icon shape="user"></cds-icon>
              }
              <span>Disabled Link</span>
            </div>
            <div class="dropdown-divider" role="separator" aria-hidden="true"></div>
            <button class="dropdown-item" role="menuitem">Lorem</button>
            <div class="dropdown open right-bottom">
              <button class="dropdown-item active expandable" role="menuitem" aria-expanded="true" aria-haspopup="menu">
                Lorem ipsum
              </button>
              <div class="dropdown-menu" role="menu">
                <button class="dropdown-item" role="menuitem">
                  @if (showIcon) {
                    <cds-icon shape="user"></cds-icon>
                  }
                  <span>Foo.</span>
                </button>
                <div class="dropdown open right-top">
                  <button
                    class="dropdown-item active expandable"
                    role="menuitem"
                    aria-expanded="true"
                    aria-haspopup="menu"
                  >
                    @if (showIcon) {
                      <cds-icon shape="user"></cds-icon>
                    }
                    <span>Bar</span>
                  </button>
                  <div class="dropdown-menu" role="menu">
                    <div class="dropdown-item" role="menuitem">
                      @if (showIcon) {
                        <cds-icon shape="user"></cds-icon>
                      }
                      <span>Baz</span>
                    </div>
                  </div>
                </div>
                <div class="dropdown-item" role="menuitem">Foo 2</div>
              </div>
            </div>
            <div class="dropdown-item" role="menuitem">Ipsum</div>
          </div>
        </div>
      </div>
    `,
    props: args,
  }),
} satisfies Meta<DropdownStaticArgs>;

export default meta;

type Story = StoryObj<DropdownStaticArgs>;

export const DropdownStatic: Story = {};

export const DropdownWithIconsStatic: Story = {
  args: {
    showIcon: true,
  },
};
