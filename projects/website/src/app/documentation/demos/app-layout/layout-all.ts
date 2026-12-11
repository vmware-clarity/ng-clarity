/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ClrAlertModule } from '@clr/angular/emphasis/alert';
import {
  ClarityIcons,
  cloudIcon,
  ClrIcon,
  ClrIconModule,
  folderIcon,
  infoCircleIcon,
  timesIcon,
  vmBugIcon,
} from '@clr/angular/icon';
import { ClrVerticalNavModule } from '@clr/angular/layout/vertical-nav';

import { StackblitzExampleComponent } from '../../../shared/stackblitz-example/stackblitz-example.component';

const HTML_EXAMPLE = `
<div class="main-container">
  <div class="alert alert-app-level alert-info">
    <div class="alert-items">
      <div class="alert-item static">
        <div class="alert-icon-wrapper">
          <clr-icon class="alert-icon" shape="info-circle"></clr-icon>
        </div>
        <div class="alert-text">App Level Alert</div>
        <div class="alert-actions">
          <button class="btn btn-sm alert-action">Action</button>
        </div>
      </div>
    </div>
    <button type="button" class="close" aria-label="Close">
      <clr-icon shape="times"></clr-icon>
    </button>
  </div>
  <header class="header header-1">
    <div class="branding">
      <a href="javascript://">
        <clr-icon shape="vm-bug"></clr-icon>
        <span class="title">Clarity Design</span>
      </a>
    </div>
    <div class="header-nav">
      <a href="javascript://" class="nav-link nav-icon" aria-label="cloud service">
        <clr-icon shape="cloud"></clr-icon>
      </a>
      <a href="javascript://" class="active nav-link nav-icon" aria-label="storage service">
        <clr-icon shape="folder"></clr-icon>
      </a>
    </div>
  </header>
  <nav class="subnav">
    <ul class="nav">
      <li class="nav-item">
        <a class="nav-link active" href="javascript://">Subnav Link 1</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="javascript://">Subnav Link 2</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="javascript://">Subnav Link 3</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="javascript://">Subnav Link 4</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="javascript://">Subnav Link 5</a>
      </li>
    </ul>
  </nav>
  <div class="content-container">
    <div class="content-area" cds-layout="m-t:md">
      <p cds-text="body">Content Area</p>
      <p cds-text="body" cds-layout="m-t:md">
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque eu odio nisi. Vestibulum
        dignissim eget massa sit amet feugiat. Quisque auctor mattis quam eu suscipit. Morbi ipsum
        risus, feugiat vitae sem at, tincidunt elementum magna. Phasellus tristique posuere dui, ut
        tempus felis sagittis quis. Integer iaculis ultrices elit, sed venenatis eros. Vivamus interdum
        semper velit eget gravida. Sed finibus eget lacus sed semper. Suspendisse fringilla, tellus in
        molestie cursus, sapien purus volutpat lacus, eget venenatis erat est vitae libero. Aliquam et
        orci hendrerit, consequat purus non, imperdiet ipsum.
      </p>
    </div>
    <clr-vertical-nav>
      <a clrVerticalNavLink>Link 1</a>
      <a clrVerticalNavLink>Link 2</a>
      <a clrVerticalNavLink class="active">Link 3</a>
      <a clrVerticalNavLink>Link 4</a>
      <a clrVerticalNavLink>Link 5</a>
      <a clrVerticalNavLink>Link 6</a>
    </clr-vertical-nav>
  </div>
</div>
`;

@Component({
  selector: 'clr-layout-all-demo',
  templateUrl: './layout-all.html',
  styleUrl: './layout.demo.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrIcon, ClrIconModule, ClrAlertModule, ClrVerticalNavModule, StackblitzExampleComponent],
})
export class LayoutAllDemo {
  readonly showCode = input(false);
  htmlExample = HTML_EXAMPLE;

  constructor() {
    ClarityIcons.addIcons(timesIcon, infoCircleIcon, vmBugIcon, cloudIcon, folderIcon);
  }
}
