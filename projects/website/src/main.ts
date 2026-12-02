/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { bootstrapApplication } from '@angular/platform-browser';
import {
  angleDoubleIcon,
  angleIcon,
  arrowIcon,
  banIcon,
  barsIcon,
  calendarIcon,
  checkIcon,
  circleIcon,
  ClarityIcons,
  dotCircleIcon,
  dragHandleIcon,
  ellipsisGridCircleIcon,
  ellipsisHorizontalIcon,
  ellipsisVerticalIcon,
  errorStandardIcon,
  eventIcon,
  exclamationCircleIcon,
  eyeHideIcon,
  eyeIcon,
  filterGridCircleIcon,
  filterGridIcon,
  folderOpenIcon,
  helpIcon,
  infoCircleIcon,
  infoStandardIcon,
  minusIcon,
  noteIcon,
  pencilIcon,
  pinIcon,
  plusIcon,
  refreshIcon,
  searchIcon,
  stepForward2Icon,
  successStandardIcon,
  timesIcon,
  twoWayArrowsIcon,
  unpinIcon,
  viewColumnsIcon,
  warningStandardIcon,
  windowCloseIcon,
} from '@clr/angular';

import { appConfig } from './app/app-config';
import { AppComponent } from './app/app.component';

// Before v19 the Clarity NgModules registered these shapes, and the examples' own markup (static HTML demos,
// `<clr-icon shape="info-circle">`) relies on them. Components now register only the shapes they render.
ClarityIcons.addIcons(
  angleDoubleIcon,
  angleIcon,
  arrowIcon,
  banIcon,
  barsIcon,
  calendarIcon,
  checkIcon,
  circleIcon,
  dotCircleIcon,
  dragHandleIcon,
  ellipsisGridCircleIcon,
  ellipsisHorizontalIcon,
  ellipsisVerticalIcon,
  errorStandardIcon,
  eventIcon,
  exclamationCircleIcon,
  eyeHideIcon,
  eyeIcon,
  filterGridCircleIcon,
  filterGridIcon,
  folderOpenIcon,
  helpIcon,
  infoCircleIcon,
  infoStandardIcon,
  minusIcon,
  noteIcon,
  pencilIcon,
  pinIcon,
  plusIcon,
  refreshIcon,
  searchIcon,
  stepForward2Icon,
  successStandardIcon,
  timesIcon,
  twoWayArrowsIcon,
  unpinIcon,
  viewColumnsIcon,
  warningStandardIcon,
  windowCloseIcon
);

// The datagrid demos size their columns from the rendered text once. Chromium lays text out in a fallback font until
// a web font face has loaded, even the inline base64 ones, so a grid that renders before the badges' Metropolis
// weight-500 face has loaded keeps columns sized for the fallback font (the flaky website visual snapshots, #2797).
// Load the faces declared by the inline critical CSS before bootstrapping to avoid that.
Promise.allSettled([...document.fonts].map(fontFace => fontFace.load())).then(() =>
  bootstrapApplication(AppComponent, appConfig).catch(err => console.error(err))
);
