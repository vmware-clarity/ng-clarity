# Installing the Clarity Design System

## Installing Clarity UI [![npm version](https://badge.fury.io/js/%40clr%2Fui.svg)](https://badge.fury.io/js/%40clr%2Fui)

1.  Install Clarity UI package through npm:

    ```
    npm install @clr/ui
    ```

2.  Include clr-ui.min.css in your HTML file:

    ```
    <link rel="stylesheet" href="path/to/node_modules/@clr/ui/clr-ui.min.css">
    ```

3.  Write your HTML with the Clarity CSS class names and markup.

## Installing Clarity Angular [![npm version](https://badge.fury.io/js/%40clr%2Fangular.svg)](https://badge.fury.io/js/%40clr%2Fangular)

1.  Install Clarity packages through npm:

    ```
    npm install @clr/ui @clr/angular
    ```

2.  Import the Clarity modules and components you use from their entry points, for example `@clr/angular/data/datagrid`.
    Importing from the `@clr/angular` root and `ClarityModule` are deprecated. Register the icon shapes your templates use
    with `ClarityIcons.addIcons(...)`. A component might look like this:

    ```ts
    import { Component } from '@angular/core';
    import { ClrDatagridModule } from '@clr/angular/data/datagrid';
    import { ClarityIcons, ClrIcon, userIcon } from '@clr/angular/icon';
    import { ClrModalModule } from '@clr/angular/modal';

    ClarityIcons.addIcons(userIcon);

    @Component({
      selector: 'app-root',
      imports: [ClrDatagridModule, ClrIcon, ClrModalModule],
      templateUrl: './app.component.html',
    })
    export class AppComponent {}
    ```

## Using Features Before Release

You can install unreleased builds of the `@clr/ui` and `@clr/angular` packages by installing our preview build branches.
These branches are automatically built after each commit to the `main` branch, so you can use features before we release
to npm.

```bash
npm install @clr/ui@github:vmware-clarity/ng-clarity.git#preview-build/main/clr-ui --force
npm install @clr/angular@github:vmware-clarity/ng-clarity.git#preview-build/main/clr-angular --force
npm install @clr/angular@github:vmware-clarity/ng-clarity.git#preview-build/main/clr-addons --force
```
