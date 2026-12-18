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

3.  Include the necessary styles in the build. You can do this by either including the compiled/minified css in your angular.json
    file or by importing the scss/css directly in your top level styles.scss/css file.

```
  //...
  "styles": [
    "node_modules/@clr/ui/clr-ui.min.css",
    //... any other styles
  ]
  //...
```

```scss
@use '@clr/ui/clr-ui.min.css';
```

4.  Set the Theme
    Add the `cds-theme=”light”` attribute to the body element in your main HTML file:

```
<body cds-theme="light" />
```

You can toggle to dark theme by setting cds-theme="dark".
