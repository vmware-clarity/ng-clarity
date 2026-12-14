/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ClrCheckboxModule } from '@clr/angular/forms/checkbox';
import { ClrInputModule } from '@clr/angular/forms/input';
import { ClrPasswordModule } from '@clr/angular/forms/password';
import { ClrSelectModule } from '@clr/angular/forms/select';
import { ClrDropdownModule } from '@clr/angular/popover/dropdown';
import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { CommonModules } from '@storybook-helpers/common';

/** A plain login layout with no component and no story wrapper, so the args are declared standalone. */
type LoginArgs = {
  type: string;
  username: string;
  password: string;
  rememberMe: boolean;
};

const meta = {
  title: 'Components/Flows/Login',
  decorators: [
    moduleMetadata({
      imports: [
        ...CommonModules,
        ClrCheckboxModule,
        ClrDropdownModule,
        ClrInputModule,
        ClrPasswordModule,
        ClrSelectModule,
      ],
    }),
  ],
  argTypes: {},
  args: {
    type: 'local',
    username: '',
    password: '',
    rememberMe: false,
  },
  render: args => ({
    template: `
      <div class="login-wrapper">
        <div class="login">
          <div class="login-header">
            <div class="logo"></div>
            <div class="actions">
              <clr-dropdown [clrCloseMenuOnItemClick]="clrCloseMenuOnItemClick">
                <button class="btn btn-link btn-sm" clrDropdownTrigger>
                  Language
                  <cds-icon shape="angle" direction="down"></cds-icon>
                </button>
                <clr-dropdown-menu>
                  <div aria-label="Language 1" clrDropdownItem>Language 1</div>
                  <div aria-label="Language 2" clrDropdownItem>Language 2</div>
                  <div aria-label="Language 3" clrDropdownItem>Language 3</div>
                </clr-dropdown-menu>
              </clr-dropdown>
            </div>
          </div>
          <div class="login-body">
            <section class="title">
              <h3 class="welcome">Welcome to</h3>
              Company Product Name
              <h5 class="hint">Use your Company ID to sign in or create one now</h5>
            </section>
            <form class="login-group">
              <clr-select-container>
                <label>User Role</label>
                <select clrSelect name="type" [(ngModel)]="type">
                  <option value="local">Local Users</option>
                  <option value="admin">Administrator</option>
                </select>
              </clr-select-container>
              <clr-input-container>
                <label>Username</label>
                <input
                  type="text"
                  name="username"
                  autocomplete="username"
                  clrInput
                  placeholder="Username"
                  [(ngModel)]="username"
                />
              </clr-input-container>
              <clr-password-container>
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  autocomplete="current-password"
                  clrPassword
                  placeholder="Password"
                  [(ngModel)]="password"
                />
              </clr-password-container>
              <clr-checkbox-wrapper>
                <label>Remember me</label>
                <input type="checkbox" name="rememberMe" clrCheckbox [(ngModel)]="rememberMe" />
              </clr-checkbox-wrapper>

              <div class="error active">Invalid user name or password</div>
              <button type="submit" class="btn btn-primary">NEXT</button>
              <a href="javascript://" class="signup">Sign up for a Company ID</a>
            </form>
          </div>
          <div class="login-footer">
            <span class="copyright">2023 VMware, Inc.</span>
            <a href="javascript://">Terms</a>
            <a href="javascript://">Privacy</a>
            <a href="javascript://">California Privacy Rights</a>
          </div>
        </div>
      </div>
    `,
    props: { ...args },
  }),
} satisfies Meta<LoginArgs>;

export default meta;

type Story = StoryObj<LoginArgs>;

export const Login: Story = {};
