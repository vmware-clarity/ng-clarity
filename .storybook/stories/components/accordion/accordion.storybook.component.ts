/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ClrAccordionModule } from '@clr/angular/accordion';
import { HeadingLevel } from '@clr/angular/utils';
import { createArray } from '@storybook-helpers/common';

@Component({
  selector: 'storybook-accordion',
  standalone: true,
  template: `
    @if (componentDescription) {
      <section [innerHTML]="componentDescription"></section>
    }
    <clr-accordion [clrAccordionMultiPanel]="clrAccordionMultiPanel">
      @for (_ of createArray(panelCount); track $index; let i = $index) {
        <clr-accordion-panel
          [clrAccordionPanelOpen]="!!openIndices[i]"
          [clrAccordionPanelDisabled]="clrAccordionPanelDisabled"
          [clrAccordionPanelHeadingLevel]="clrAccordionPanelHeadingLevel"
        >
          <clr-accordion-title>
            {{ title }} {{ i + 1 }}
            {{ alignmentTest && ((panelCount > 1 && i === 2) || panelCount === 1) ? '(alignment test)' : '' }}
          </clr-accordion-title>
          @if (showDescriptions) {
            <clr-accordion-description>Panel {{ i + 1 }} description.</clr-accordion-description>
          }
          <clr-accordion-content>{{ content }} {{ i + 1 }} </clr-accordion-content>
        </clr-accordion-panel>
      }
    </clr-accordion>
  `,
  imports: [ClrAccordionModule],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class AccordionStorybookComponent {
  @Input() componentDescription: string | null = null;
  @Input() clrAccordionMultiPanel = false;
  @Input() clrAccordionPanelHeadingLevel: HeadingLevel = 1;
  @Input() clrAccordionPanelDisabled = false;
  @Input() panelCount = 5;
  @Input() title = 'Title';
  @Input() content = 'Hello World!';
  @Input() showDescriptions = false;
  @Input() openIndices: boolean[] = [];
  @Input() alignmentTest = false;
  createArray = createArray;
}
