/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */
import { loadCoreIconSet, loadEssentialIconSet } from '@clr/angular/icon';
import { setCompodocJson } from '@storybook/addon-docs/angular';
import { applicationConfig } from '@storybook/angular';

import docs from '../documentation.json';
import { DENSITY, THEMES } from './helpers/constants';
import { cdsThemeAttribute, isDarkThemeMatcher, setDocsTheme } from './helpers/theme.helper';
import AutoDocsTemplate from './stories/auto-docs.mdx';
import { CSP_NONCE, provideZonelessChangeDetection } from '@angular/core';

const privateModifier = 121;
const clrDensityAttribute = 'clr-density';

loadIcons();
addDocs(docs);

const customViewports = {
  large: {
    name: 'CLR Large',
    styles: {
      width: '992px',
      height: '100%',
    },
  },
  medium: {
    name: 'CLR Medium',
    styles: {
      width: '768px',
      height: '100%',
    },
  },
  small: {
    name: 'CLR Small',
    styles: {
      width: '576px',
      height: '100%',
    },
  },
  smallMobile: {
    name: 'Small mobile',
    styles: {
      width: '320px',
      height: '568px',
    },
  },
  largeMobile: {
    name: 'Large mobile',
    styles: {
      width: '414px',
      height: '896px',
    },
  },
  tablet: {
    name: 'Tablet',
    styles: {
      width: '834px',
      height: '1112px',
    },
  },
};

// dynamic theme change
isDarkThemeMatcher.addEventListener('change', change => {
  parameters.docs.theme = setDocsTheme(change.matches);
});

export const parameters = {
  docs: {
    page: AutoDocsTemplate,
    theme: setDocsTheme(isDarkThemeMatcher.matches),
  },
  options: {
    storySort: {
      method: 'alphabetical',
      order: ['Home', 'Themes', 'Foundations', 'Components', 'Addons', 'Patterns'],
    },
  },
  viewport: {
    options: {
      ...customViewports,
    },
  },
};

export const globalTypes = {
  theme: {
    name: 'Themes',
    description: 'Available Clarity themes',
    defaultValue: '',
    toolbar: {
      icon: 'paintbrush',
      showName: true,
      items: [
        { value: THEMES.LIGHT, title: 'Light Theme' },
        { value: THEMES.DARK, title: 'Dark Theme' },
      ],
    },
  },
  density: {
    name: 'Density',
    description: 'Available Clarity density models',
    defaultValue: '',
    toolbar: {
      icon: 'graphbar',
      showName: true,
      items: [
        { value: DENSITY.NONE, title: 'Regular' },
        { value: DENSITY.COMPACT, title: 'Compact' },
      ],
    },
  },
  focus: {
    name: 'Focus',
    description: 'Focus ring style',
    defaultValue: '',
    toolbar: {
      icon: 'eye',
      showName: true,
      items: [
        { value: '', title: 'Default focus' },
        { value: 'strong', title: 'Strong focus' },
      ],
    },
  },
};

const themeDecorator = (story, { globals }) => {
  let { theme } = globals;

  if (!theme) {
    theme = isDarkThemeMatcher.matches ? THEMES.DARK : THEMES.LIGHT;
  }

  document.body.setAttribute(cdsThemeAttribute, theme);

  document.documentElement.style.colorScheme = theme;

  return story();
};
const densityDecorator = (story, { globals }) => {
  const { density } = globals;
  if (density === DENSITY.NONE) {
    document.body.removeAttribute(clrDensityAttribute);
  } else {
    document.body.setAttribute(clrDensityAttribute, density);
  }

  return story();
};

// Opt-in strong focus ring (cds-focus="strong").
const focusDecorator = (story, { globals }) => {
  if (globals.focus) {
    document.body.setAttribute('cds-focus', globals.focus);
  } else {
    document.body.removeAttribute('cds-focus');
  }

  return story();
};

export const decorators = [
  themeDecorator,
  densityDecorator,
  focusDecorator,
  applicationConfig({
    providers: [
      provideZonelessChangeDetection(),
      // The visual regression test server (scripts/start-static-server.ts) serves the stories with a
      // Content-Security-Policy and adds its nonce to Storybook's inline scripts. Angular adds it to the
      // component styles it injects.
      { provide: CSP_NONCE, useFactory: () => document.querySelector('script[nonce]')?.nonce || null },
    ],
  }),
];

function loadIcons() {
  loadCoreIconSet();
  loadEssentialIconSet();
}

function addDocs(docs) {
  removeProperties(docs);
  removePrivateMethods(docs);
  removeAngularLifeCycleMethods(docs);
  setCompodocJson(docs);
}

function removeProperties(docs) {
  [...docs.components, ...docs.directives].forEach(declaration => {
    delete declaration.propertiesClass;
  });
}

function removePrivateMethods(docs) {
  [...docs.components, ...docs.directives].forEach(declaration => {
    declaration.methodsClass = declaration.methodsClass.filter(
      method => method.modifierKind?.includes(privateModifier) !== true
    );
  });
}

function removeAngularLifeCycleMethods(docs) {
  [...docs.components, ...docs.directives].forEach(declaration => {
    declaration.methodsClass = declaration.methodsClass.filter(method => method.name.startsWith('ng') === false);
  });
}
export const tags = ['autodocs'];
