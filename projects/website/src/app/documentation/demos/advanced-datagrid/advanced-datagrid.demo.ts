/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClrAccordionModule } from '@clr/angular/accordion';
import { ClrDatagridModule } from '@clr/angular/data/datagrid';
import { ClrAlertModule } from '@clr/angular/emphasis/alert';
import { circleIcon, ClarityIcons, dotCircleIcon, errorStandardIcon, successStandardIcon } from '@clr/angular/icon';
import { ClrIfExpanded } from '@clr/angular/utils/conditional';

import { ClientSideDatagridDemoComponent } from './ng/client-side';
import { ColumnActionsGridDemoComponent } from './ng/column-actions';
import { CustomColumnDefinitionsDemoComponent } from './ng/custom-column-definitions';
import { DetailPaneGridDemoComponent } from './ng/detail-pane';
import { DragDropGridDemoComponent } from './ng/drag-drop';
import { FiltersGridComponent } from './ng/filters';
import { PersistenceGridDemoComponent } from './ng/persistance';
import { PinnableColumnsGridDemoComponent } from './ng/pinnable-columns';
import { ServerDrivenGridDemoComponent } from './ng/server-driven';
import { TreeDataGridDemoComponent } from './ng/tree-data';
import { VirtualScrollGridDemoComponent } from './ng/virtual-scroll';
import { AiSkillComponent } from '../../../shared/ai-skill/ai-skill.component';
import { CodeSnippetComponent } from '../../../shared/code-snippet/code-snippet.component';
import { DocTabComponent } from '../../../shared/doc-tabs/doc-tab.component';
import { DocTabsComponent } from '../../../shared/doc-tabs/doc-tabs.component';
import { LinkCardsLink } from '../../../shared/link-cards/link-cards.component';
import { StackblitzExampleComponent } from '../../../shared/stackblitz-example/stackblitz-example.component';
import { ThemedImageComponent } from '../../../shared/themed-image/themed-image.component';
import { ClarityDocComponent } from '../clarity-doc';
import { multiStepPatternLink } from '../pattern-links';

const replaceComponentName = (file: string) => {
  file = file.replace(/(export class )\w+/, '$1ExampleComponent');
  return file;
};

const ClientSideHtml = require('!raw-loader!./ng/client-side.html').default;
const ClientSideTs = replaceComponentName(require('!raw-loader!./ng/client-side.ts').default);
const ColumnActionsHtml = require('!raw-loader!./ng/column-actions.html').default;
const ColumnActionsTs = replaceComponentName(require('!raw-loader!./ng/column-actions.ts').default);
const CustomColumnDefinitionsHtml = require('!raw-loader!./ng/custom-column-definitions.html').default;
const CustomColumnDefinitionsTs = replaceComponentName(
  require('!raw-loader!./ng/custom-column-definitions.ts').default
);
const DetailPaneHtml = require('!raw-loader!./ng/detail-pane.html').default;
const DetailPaneTs = replaceComponentName(require('!raw-loader!./ng/detail-pane.ts').default);
const DragDropHtml = require('!raw-loader!./ng/drag-drop.html').default;
const DragDropTs = replaceComponentName(require('!raw-loader!./ng/drag-drop.ts').default);
const FiltersHtml = require('!raw-loader!./ng/filters.html').default;
const FiltersTs = replaceComponentName(require('!raw-loader!./ng/filters.ts').default);
const PersistanceHtml = require('!raw-loader!./ng/persistance.html').default;
const PersistanceTs = replaceComponentName(require('!raw-loader!./ng/persistance.ts').default);
const PinnableColumnsHtml = require('!raw-loader!./ng/pinnable-columns.html').default;
const PinnableColumnsTs = replaceComponentName(require('!raw-loader!./ng/pinnable-columns.ts').default);
const ServerDrivenHtml = require('!raw-loader!./ng/server-driven.html').default;
const ServerDrivenTs = replaceComponentName(require('!raw-loader!./ng/server-driven.ts').default);
const TreeDataHtml = require('!raw-loader!./ng/tree-data.html').default;
const TreeDataTs = replaceComponentName(require('!raw-loader!./ng/tree-data.ts').default);
const VirtualScrollHtml = require('!raw-loader!./ng/virtual-scroll.html').default;
const VirtualScrollTs = replaceComponentName(require('!raw-loader!./ng/virtual-scroll.ts').default);

const BASIC_DATAGRID_EXAMPLE = `
<appfx-datagrid [columns]="columns" [gridItems]="gridItems"></appfx-datagrid>
// Component Class
export class ExampleComponent {
  public gridItems: MyInterface[] = [
    { name: "Peter", color: "green" },
    { name: "Peter", color: "green" },
    { name: "Maria", color: "red" },
  ];

  public columns: ColumnDefinition<MyInterface>[] = [
    {
      displayName: "Person name",
      field: "name"
    },
    {
      displayName: "Eye color",
      field: "color"
    },
  ];
}
`;

const APP_SETUP_EXAMPLE = `
import { Injectable, NgModule } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { DatagridStrings, ErrorNotifiable, provideAppfxDatagrid } from '@clr/addons/datagrid';

@Injectable()
export class MyErrorNotifier implements ErrorNotifiable {
  notifyError(title: string, message: string): void {
    // Show the error to the user.
  }
}

@Injectable()
export class MyDatagridStrings extends DatagridStrings {
  override noItemsFound = 'Keine Einträge gefunden';
}

// Standalone application
bootstrapApplication(AppComponent, {
  providers: [provideAppfxDatagrid({ errorNotifiable: MyErrorNotifier, strings: MyDatagridStrings })],
});

// NgModule application
@NgModule({
  providers: [provideAppfxDatagrid({ errorNotifiable: MyErrorNotifier })],
})
export class AppModule {}
`;

const additionalFiles = {
  'inventory/inventory.ts': require('!raw-loader!./ng/inventory/inventory.ts').default,
  'inventory/values.ts': require('!raw-loader!./ng/inventory/values.ts').default,
  'grid-config/grid-config-form.component.html': require('!raw-loader!./ng/grid-config/grid-config-form.component.html')
    .default,
  'grid-config/grid-config-form.component.ts': require('!raw-loader!./ng/grid-config/grid-config-form.component.ts')
    .default,
  'persistance-datagrid-local-storage.service.ts':
    require('!raw-loader!./ng/persistance-datagrid-local-storage.service.ts').default,
};

@Component({
  selector: 'clr-advanced-datagrid-demo',
  templateUrl: './advanced-datagrid.demo.html',
  styleUrl: './advanced-datagrid.demo.scss',
  host: {
    '[class.content-area]': 'true',
    '[class.dox-content-panel]': 'true',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DocTabsComponent,
    DocTabComponent,
    ThemedImageComponent,
    CodeSnippetComponent,
    AiSkillComponent,
    RouterLink,
    ClrAccordionModule,
    ClrDatagridModule,
    ClrIfExpanded,
    ClientSideDatagridDemoComponent,
    StackblitzExampleComponent,
    ServerDrivenGridDemoComponent,
    VirtualScrollGridDemoComponent,
    TreeDataGridDemoComponent,
    CustomColumnDefinitionsDemoComponent,
    DetailPaneGridDemoComponent,
    DragDropGridDemoComponent,
    FiltersGridComponent,
    ClrAlertModule,
    PersistenceGridDemoComponent,
    PinnableColumnsGridDemoComponent,
    ColumnActionsGridDemoComponent,
  ],
})
export class AdvancedDatagridDemo extends ClarityDocComponent {
  readonly customRendererCode = `@Component({
    selector: 'demo-text-renderer',
    template: \`
        <cds-icon shape="exclamation-circle" class="is-error" size="24"></cds-icon>
        <span>{{ displayText }} cell custom HTML</span>
    \`,
})
class DemoTextRendererComponent implements ColumnRenderer<unknown>, OnInit {
    protected displayText: string;
    public item: unknown;
    public column: ColumnDefinition<unknown>;

    public ngOnInit(): void {
        this.updateData();
    }

    public onChange(item: unknown, column: ColumnDefinition<unknown>): void {
        this.item = item;
        this.column = column;
        this.updateData();
    }

    private updateData(): void {
        this.displayText = this.item[this.column.field];
    }
}`;

  additionalFiles = additionalFiles;

  clientSideHtml = ClientSideHtml;
  clientSideTs = ClientSideTs;

  columnActionsHtml = ColumnActionsHtml;
  columnActionsTs = ColumnActionsTs;

  customColumnDefinitionsHtml = CustomColumnDefinitionsHtml;
  customColumnDefinitionsTs = CustomColumnDefinitionsTs;

  detailPaneHtml = DetailPaneHtml;
  detailPaneTs = DetailPaneTs;

  dragDropHtml = DragDropHtml;
  dragDropTs = DragDropTs;

  filtersHtml = FiltersHtml;
  filtersTs = FiltersTs;

  persistanceHtml = PersistanceHtml;
  persistanceTs = PersistanceTs;

  pinnableColumnsHtml = PinnableColumnsHtml;
  pinnableColumnsTs = PinnableColumnsTs;

  serverDrivenHtml = ServerDrivenHtml;
  serverDrivenTs = ServerDrivenTs;

  virtualScrollHtml = VirtualScrollHtml;
  virtualScrollTs = VirtualScrollTs;

  treeDataHtml = TreeDataHtml;
  treeDataTs = TreeDataTs;

  basicDatagridExample = BASIC_DATAGRID_EXAMPLE;
  appSetupExample = APP_SETUP_EXAMPLE;
  readonly patternLinks: LinkCardsLink[] = [multiStepPatternLink];

  constructor() {
    super('advanced-datagrid');
    ClarityIcons.addIcons(circleIcon, dotCircleIcon, successStandardIcon, errorStandardIcon);
  }
}
