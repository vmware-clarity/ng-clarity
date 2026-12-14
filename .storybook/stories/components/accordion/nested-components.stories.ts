/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ClrAccordionModule } from '@clr/angular/accordion';
import { argsToTemplate, type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { hideControls } from '@storybook-helpers/arg-types';
import { CommonModules } from '@storybook-helpers/common';
import { RenderComponentStorybook } from '@storybook-helpers/render-component';
import { StandardAlertStorybookComponent } from 'stories/components/alert/standard-alert.storybook.component';
import { BadgeStoryBookComponent } from 'stories/components/badge/badge.storybook.component';
import { ButtonGroupStorybookComponent } from 'stories/components/button/button-group.storybook.component';
import { ButtonStorybookComponent } from 'stories/components/button/button.storybook.component';
import { CardStorybookComponent } from 'stories/components/card/card.storybook.component';
import { CheckboxToggleStorybookComponent } from 'stories/components/forms/checkbox-toggle/checkbox-toggle.storybook.component';
import { LinkStorybookComponent } from 'stories/components/link/link.storybook.component';

import { AccordionStorybookComponent } from './accordion.storybook.component';

/** The only arg is the list `<storybook-render-component>` instantiates, so its `@Input()` is the args type. */
type NestedComponentsArgs = RenderComponentStorybook;

const nestedComponents = [
  { type: AccordionStorybookComponent, options: { panelCount: 1 } },
  {
    type: AccordionStorybookComponent,
    options: { panelCount: 3, openIndices: [false, true, false], showDescriptions: true },
  },
  {
    type: AccordionStorybookComponent,
    options: { panelCount: 1, openIndices: [false], clrAccordionPanelDisabled: true },
  },
  {
    type: AccordionStorybookComponent,
    options: { panelCount: 1, openIndices: [true], clrAccordionPanelDisabled: true },
  },
  {
    type: AccordionStorybookComponent,
    options: { panelCount: 3, openIndices: [true, false, false] },
  },
  {
    type: StandardAlertStorybookComponent,
    options: { alertCount: 1, alertTypes: ['info'], componentDescription: `Standard Alerts` },
  },
  {
    type: StandardAlertStorybookComponent,
    options: { alertCount: 1, alertTypes: ['danger'], showActions: true, clrAlertClosable: true },
  },
  { type: StandardAlertStorybookComponent, options: { alertCount: 1, alertTypes: ['warning'], showActions: true } },
  {
    type: StandardAlertStorybookComponent,
    options: { alertCount: 1, alertTypes: ['success'], clrAlertClosable: true },
  },
  { type: StandardAlertStorybookComponent, options: { alertTypes: ['info'] } },
  {
    type: StandardAlertStorybookComponent,
    options: { alertTypes: ['danger'], showActions: true, clrAlertClosable: true },
  },
  { type: StandardAlertStorybookComponent, options: { alertTypes: ['warning'], showActions: true } },
  { type: StandardAlertStorybookComponent, options: { alertTypes: ['success'], clrAlertClosable: true } },
  {
    type: StandardAlertStorybookComponent,
    options: {
      alertCount: 1,
      clrAlertSizeSmall: true,
      alertTypes: ['info'],
      componentDescription: `Standard Small Alerts`,
    },
  },
  {
    type: StandardAlertStorybookComponent,
    options: {
      alertCount: 1,
      clrAlertSizeSmall: true,
      alertTypes: ['danger'],
      showActions: true,
      clrAlertClosable: true,
    },
  },
  {
    type: StandardAlertStorybookComponent,
    options: { alertCount: 1, clrAlertSizeSmall: true, alertTypes: ['warning'], showActions: true },
  },
  {
    type: StandardAlertStorybookComponent,
    options: { alertCount: 1, clrAlertSizeSmall: true, alertTypes: ['success'], clrAlertClosable: true },
  },
  { type: StandardAlertStorybookComponent, options: { alertTypes: ['info'], clrAlertSizeSmall: true } },
  {
    type: StandardAlertStorybookComponent,
    options: { alertTypes: ['danger'], clrAlertSizeSmall: true, showActions: true, clrAlertClosable: true },
  },
  {
    type: StandardAlertStorybookComponent,
    options: { alertTypes: ['warning'], clrAlertSizeSmall: true, showActions: true },
  },
  {
    type: StandardAlertStorybookComponent,
    options: { alertTypes: ['success'], clrAlertSizeSmall: true, clrAlertClosable: true },
  },
  {
    type: StandardAlertStorybookComponent,
    options: {
      alertCount: 1,
      clrAlertLightweight: true,
      alertTypes: ['info'],
      componentDescription: `Lightweight Small Alerts`,
    },
  },
  {
    type: StandardAlertStorybookComponent,
    options: { alertCount: 1, clrAlertLightweight: true, alertTypes: ['danger'], showActions: true },
  },
  {
    type: StandardAlertStorybookComponent,
    options: {
      alertCount: 1,
      alertTypes: ['info'],
      components: [{ type: BadgeStoryBookComponent, options: { badgeTypes: [''] } }],
    },
  },
  { type: BadgeStoryBookComponent },
  { type: BadgeStoryBookComponent, options: { context: 'VM' } },
  { type: ButtonStorybookComponent, options: { buttonStyle: 'solid' } },
  { type: ButtonStorybookComponent, options: { buttonStyle: 'outline' } },
  { type: ButtonStorybookComponent, options: { buttonStyle: 'flat' } },
  { type: ButtonGroupStorybookComponent, options: { buttonStyle: 'solid', inMenuButtonCount: 0 } },
  { type: ButtonGroupStorybookComponent, options: { buttonStyle: 'outline', buttonCount: 1 } },
  { type: ButtonGroupStorybookComponent, options: { buttonStyle: 'flat' } },
  {
    type: ButtonGroupStorybookComponent,
    options: { buttonStyle: 'solid', btnSmallSize: true, loading: true, inMenuButtonCount: 0 },
  },
  { type: ButtonGroupStorybookComponent, options: { buttonStyle: 'outline', btnSmallSize: true } },
  { type: ButtonGroupStorybookComponent, options: { buttonStyle: 'flat', btnSmallSize: true, inMenuButtonCount: 0 } },
  { type: CardStorybookComponent },
  { type: CheckboxToggleStorybookComponent, options: { containerLabel: 'Options', optionCount: 3 } },
  { type: LinkStorybookComponent },
];

const meta = {
  title: 'Components/Accordion/Nested Components',
  decorators: [
    moduleMetadata({
      imports: [...CommonModules, ClrAccordionModule, RenderComponentStorybook],
    }),
  ],
  argTypes: {
    ...hideControls('components'),
  },
  args: {
    // story helpers
    components: nestedComponents,
  },
  render: args => ({
    props: {
      ...args,
    },
    template: `
      <clr-accordion>
        <clr-accordion-panel [clrAccordionPanelOpen]="true">
          <clr-accordion-title>A11Y Rule: Short title</clr-accordion-title>
          <clr-accordion-content>
            A11Y Rules:
            <br />
            The Accordion header should include only a title and brief info (if needed). Clickable elements are not
            allowed.
            <br />
            Keep the Accordion Description short without any clickable elements or components.
            <br />
            Withing the Accordion Body you can nest components.
            <br />
            Accordions can be nested up to 2 levels
            <br />
            <br />
            <storybook-render-component ${argsToTemplate(args)}></storybook-render-component>
          </clr-accordion-content>
        </clr-accordion-panel>
      </clr-accordion>
    `,
  }),
} satisfies Meta<NestedComponentsArgs>;

export default meta;

type Story = StoryObj<NestedComponentsArgs>;

export const Default: Story = {};
