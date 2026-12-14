/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CodeSnippetComponent } from '../../../shared/code-snippet/code-snippet.component';
import { DocTabComponent } from '../../../shared/doc-tabs/doc-tab.component';
import { DocTabsComponent } from '../../../shared/doc-tabs/doc-tabs.component';
import { ClarityDocComponent } from '../clarity-doc';
import { ApiContextualEngineDemo } from './api-contextual-engine.demo';
import { ContextPlaygroundComponent } from './context-playground.component';

const INSTALL_EXAMPLE = `npm install @clr/angular`;

const SNAPSHOT_EXAMPLE = `
import { Component, inject } from '@angular/core';
import { ClrContextService } from '@clr/angular/experimental/ai';

@Component({
  selector: 'app-assistant',
  templateUrl: './assistant.component.html',
})
export class AssistantComponent {
  private readonly context = inject(ClrContextService);
  private readonly assistant = inject(AssistantApi); // your own service that calls your backend

  ask(question: string) {
    const page = this.context.snapshot();
    return this.assistant.ask(question, page);
  }
}
`;

const SNAPSHOT_SHAPE_EXAMPLE = `
{
  "schemaVersion": "1",
  "title": "Cluster alpha",
  "url": "https://app.example/clusters/alpha",
  "route": { "url": "/clusters/alpha", "path": "clusters/:id", "params": { "id": "alpha" } },
  "components": [
    { "type": "heading", "label": "Cluster alpha", "state": { "level": 1 } },
    {
      "type": "grid",
      "element": "clr-datagrid",
      "label": "Hosts",
      "children": [
        { "type": "columnheader", "label": "Name", "state": { "sort": "ascending" } },
        { "type": "row", "label": "esx-01 ok" }
      ]
    },
    {
      "type": "form",
      "label": "Edit cluster",
      "children": [
        {
          "type": "spinbutton",
          "label": "CPU count",
          "state": { "value": 64, "min": 1, "max": 32, "invalid": true, "error": "Enter at most 32" }
        },
        { "type": "button", "label": "Save", "state": { "disabled": true } }
      ]
    }
  ],
  "collectedAt": "2026-11-24T10:00:00.000Z"
}
`;

const MARKS_EXAMPLE = `
<!-- The field is described, its value is not. -->
<input clrInput formControlName="apiToken" clrContextRedact />

<!-- The field is left out of the snapshot. -->
<input clrInput formControlName="apiToken" clrContextIgnore />
`;

const PROVIDE_EXAMPLE = `
import { ApplicationConfig } from '@angular/core';
import { provideClrContext } from '@clr/angular/experimental/ai';

export const appConfig: ApplicationConfig = {
  providers: [
    // Every snapshot starts from this scope: no header, navigation, footer or prose.
    provideClrContext({ excludeTypes: ['banner', 'navigation', 'contentinfo', 'paragraph', 'text'] }),
  ],
};
`;

const DIRECTIVE_EXAMPLE = `
import { Component, input } from '@angular/core';
import { ClrContext } from '@clr/angular/experimental/ai';

@Component({
  selector: 'app-firewall-rules',
  imports: [ClrContext],
  template: \`<section [clrContext]="context">...</section>\`,
})
export class FirewallRulesComponent {
  readonly rules = input<FirewallRule[]>([]);

  readonly context = () => ({
    label: 'Firewall rules for the selected cluster',
    state: { ruleCount: this.rules().length, blocksInternet: this.rules().some(rule => rule.blocksInternet) },
  });
}
`;

const PROVIDERS_EXAMPLE = `
import { ApplicationConfig } from '@angular/core';
import { provideClrContext } from '@clr/angular/experimental/ai';

export const appConfig: ApplicationConfig = {
  providers: [
    // The context engine: reads the page for the assistant.
    provideClrContext({ excludeTypes: ['banner', 'navigation', 'contentinfo'] }),
  ],
};
`;

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './contextual-engine.demo.html',
  host: {
    '[class.content-area]': 'true',
    '[class.dox-content-panel]': 'true',
  },
  imports: [
    RouterLink,
    DocTabsComponent,
    DocTabComponent,
    CodeSnippetComponent,
    ApiContextualEngineDemo,
    ContextPlaygroundComponent,
  ],
})
export class ContextualEngineDemo extends ClarityDocComponent {
  installExample = INSTALL_EXAMPLE;
  snapshotExample = SNAPSHOT_EXAMPLE;
  snapshotShapeExample = SNAPSHOT_SHAPE_EXAMPLE;
  marksExample = MARKS_EXAMPLE;
  provideExample = PROVIDE_EXAMPLE;
  directiveExample = DIRECTIVE_EXAMPLE;
  providersExample = PROVIDERS_EXAMPLE;

  constructor() {
    super('contextual-engine');
  }
}
