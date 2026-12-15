/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { ClarityIcons, ClrIcon, moonIcon, sunIcon } from '@clr/angular/icon';
import { ThemeType } from '@clr/angular/utils';
import { Observable, Subscription } from 'rxjs';

import { ThemeLockService } from './theme-lock.service';

const themeLocalStorageKey = 'theme';

@Component({
  selector: 'app-theme-toggle',
  template: `
    <button
      class="btn btn-link nav-link"
      [attr.aria-label]="
        themeLockService.lightThemeLocked()
          ? 'theme toggle, locked to light theme'
          : 'toggle to ' + (theme === 'light' ? 'dark' : 'light') + ' theme'
      "
      [attr.aria-disabled]="themeLockService.lightThemeLocked()"
      [class.disabled]="themeLockService.lightThemeLocked()"
      (click)="toggleTheme()"
      (mouseenter)="themeIconInverse = true"
      (mouseleave)="themeIconInverse = false"
    >
      <clr-icon
        class="theme-toggle-icon"
        size="md"
        [solid]="!themeLockService.lightThemeLocked() && themeIconInverse"
        [shape]="theme === 'light' ? 'moon' : 'sun'"
      ></clr-icon>
      {{ theme === 'light' ? 'Dark' : 'Light' }}
    </button>
  `,
  styles: [
    `
      :host {
        display: flex;
        align-items: center;
        position: relative;
      }
      button.btn.nav-link.btn-link {
        &.disabled {
          color: var(--cds-alias-status-disabled-shade);

          clr-icon.theme-toggle-icon {
            color: var(--cds-alias-status-disabled-shade);
          }
        }

        &:not(.disabled),
        &:hover:not(.disabled) {
          clr-icon.theme-toggle-icon {
            color: var(--clr-header-font-color);
          }
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClrIcon],
})
export class ThemeToggleComponent implements OnInit, OnDestroy {
  protected theme = getPreferredTheme();
  protected themeIconInverse = false;

  protected readonly themeLockService = inject(ThemeLockService);

  private toggleThemeOnSystemThemeChangeSubscription: Subscription | undefined;
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  constructor() {
    ClarityIcons.addIcons(moonIcon, sunIcon);

    // Forces the light theme onto the page (without touching the user's stored preference
    // or `this.theme` itself) while app-theme-builder holds the lock, and restores the
    // preferred theme once released.
    effect(() => {
      this.applyThemeToDom(this.themeLockService.lightThemeLocked() ? 'light' : this.theme);
    });
  }

  ngOnInit() {
    if (!userHasSetTheme()) {
      this.toggleThemeOnSystemThemeChangeSubscription = this.toggleThemeOnSystemThemeChange().subscribe();
    }
  }

  ngOnDestroy() {
    this.toggleThemeOnSystemThemeChangeSubscription?.unsubscribe();
  }

  protected toggleTheme() {
    if (this.themeLockService.lightThemeLocked()) {
      return;
    }

    this.setTheme(this.theme === 'light' ? 'dark' : 'light');

    setPreferredTheme(this.theme);
    this.toggleThemeOnSystemThemeChangeSubscription?.unsubscribe();
  }

  /** Records `theme` as the user's actual preference, then applies it to the DOM. */
  private setTheme(theme: ThemeType) {
    this.theme = theme;
    this.changeDetectorRef.markForCheck();

    this.applyThemeToDom(theme);
  }

  /** Applies `theme` to the DOM only — doesn't touch `this.theme`, the remembered preference. */
  private applyThemeToDom(theme: ThemeType) {
    document.body.setAttribute('cds-theme', theme);
  }

  private toggleThemeOnSystemThemeChange() {
    return new Observable(() => {
      const darkThemeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

      const handler = (event: MediaQueryListEvent) => {
        if (!this.themeLockService.lightThemeLocked()) {
          this.setTheme(event.matches ? 'dark' : 'light');
        }
      };

      darkThemeMediaQuery.addEventListener('change', handler);

      return function teardown() {
        darkThemeMediaQuery.removeEventListener('change', handler);
      };
    });
  }
}

function getPreferredTheme(): ThemeType {
  const storedTheme = localStorage.getItem(themeLocalStorageKey);

  if (storedTheme) {
    return storedTheme === 'dark' ? 'dark' : 'light';
  } else {
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}

function userHasSetTheme(): boolean {
  return !!localStorage.getItem(themeLocalStorageKey);
}

function setPreferredTheme(theme: ThemeType) {
  return localStorage.setItem(themeLocalStorageKey, theme);
}
