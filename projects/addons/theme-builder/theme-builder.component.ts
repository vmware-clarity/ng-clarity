/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { CommonModule } from '@angular/common';
import {
  afterNextRender,
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Injector,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClrAccordionModule } from '@clr/angular/accordion';
import { ClrDatagridModule } from '@clr/angular/data/datagrid';
import { ClrStackViewModule } from '@clr/angular/data/stack-view';
import { ClrTreeViewModule } from '@clr/angular/data/tree-view';
import { ClrAlertModule } from '@clr/angular/emphasis/alert';
import { ClrLabel } from '@clr/angular/emphasis/label';
import { ClrCheckboxModule } from '@clr/angular/forms/checkbox';
import { ClrInputModule } from '@clr/angular/forms/input';
import { ClrRadioModule } from '@clr/angular/forms/radio';
import { ClrTextareaModule } from '@clr/angular/forms/textarea';
import { ClarityIcons, ClrIcon, cogIcon, homeIcon, moonIcon, sunIcon, undoIcon, userIcon } from '@clr/angular/icon';
import { ClrBreadcrumbsModule } from '@clr/angular/layout/breadcrumbs';
import { ClrTabsModule } from '@clr/angular/layout/tabs';
import { ClrVerticalNavModule } from '@clr/angular/layout/vertical-nav';
import { ClrTooltipModule } from '@clr/angular/popover/tooltip';
import { ClrProgressBarModule } from '@clr/angular/progress/progress-bars';
import { ClrStepperModule } from '@clr/angular/stepper';
import { ClrTimelineModule, ClrTimelineStepState } from '@clr/angular/timeline';
import { ThemeType } from '@clr/angular/utils';
import { ClrWizardModule } from '@clr/angular/wizard';

import { Color } from './utils/color';
import { generateCSS } from './utils/css-generator';
import { parseGeneratedCSS, validateGeneratedCSS } from './utils/css-parser';
import {
  BACKGROUND_TOKENS,
  CLARITY_DEFAULT_PRESET,
  DEFAULT_OVERRIDES,
  PRESETS,
  SAMPLE_ROWS,
  TOKEN_KEYS,
} from './utils/presets';
import { CdsThemeStructure, ContrastResult, DataRow, HslColor, ThemeColor, ThemePreset } from './utils/types';
import { contrastRatio, wcagScore } from './utils/wcag';

const THEMES: readonly ThemeType[] = ['light', 'dark'];

@Component({
  // Stays Eager for now: the preview renders Clarity components that are not migrated yet (datagrid, wizard,
  // forms). Their asynchronous updates would be skipped under an OnPush builder in a Zone app.
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'clr-theme-builder',
  templateUrl: './theme-builder.component.html',
  styleUrl: './theme-builder.component.scss',
  imports: [
    CommonModule,
    FormsModule,
    ClrAccordionModule,
    ClrAlertModule,
    ClrBreadcrumbsModule,
    ClrCheckboxModule,
    ClrDatagridModule,
    ClrIcon,
    ClrInputModule,
    ClrLabel,
    ClrProgressBarModule,
    ClrRadioModule,
    ClrStackViewModule,
    ClrStepperModule,
    ClrTabsModule,
    ClrTextareaModule,
    ClrTimelineModule,
    ClrTooltipModule,
    ClrTreeViewModule,
    ClrVerticalNavModule,
    ClrWizardModule,
  ],
})
export class ThemeBuilderComponent implements OnInit, AfterViewInit {
  /** Emits the generated CSS override text whenever a color, preset, reset, or override toggle changes. */
  @Output() generatedCSS = new EventEmitter<string>();

  @ViewChild('previewWrapper') previewWrapper!: ElementRef<HTMLElement>;
  @ViewChild('previewDarkWrapper') previewDarkWrapper!: ElementRef<HTMLElement>;

  // Tracks which preset is active so CSS output can use token refs instead of hex values.
  // Set to null when the user manually edits any color.
  activePreset: ThemePreset | null = null;

  activeTheme: ThemeType = 'light';

  // Forces black text on the warning color for legibility — toggled via the "Warning text override" switch.
  warningTextOverrideEnabled = true;

  colorStruct: CdsThemeStructure = {
    light: {},
    dark: {},
  };

  backgrounds: CdsThemeStructure<Color> = {
    light: {},
    dark: {},
  };

  themeColors: ThemeColor[] = [];

  // State backing the built-in default preview content.
  breadcrumbs = [
    { label: 'Framework', href: '#' },
    { label: 'Angular', href: '#' },
    { label: 'Clarity', href: '#' },
  ];
  wizardOpen = false;
  rows: DataRow[] = SAMPLE_ROWS;
  description = '';
  stepperForm = {
    account: { fullName: '' },
    confirm: { agree: false },
  };

  readonly timelineStates = ClrTimelineStepState;

  private initialized = false;
  private pendingTheme: (() => void) | undefined;
  private readonly injector = inject(Injector);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  private _presets: ThemePreset[] = [CLARITY_DEFAULT_PRESET, ...PRESETS];

  constructor() {
    ClarityIcons.addIcons(sunIcon, moonIcon, undoIcon, homeIcon, cogIcon, userIcon);
  }

  /**
   * Presets available in the preset selector. Defaults to Clarity's built-in preset list.
   * The Clarity Default preset is always prepended, so it's guaranteed to remain available
   * as a fallback even when a custom list is provided. Preset names are unique, ignoring
   * case (see `uniquePresets`).
   */
  @Input()
  get presets(): ThemePreset[] {
    return this._presets;
  }

  set presets(value: ThemePreset[]) {
    this._presets = this.uniquePresets([CLARITY_DEFAULT_PRESET, ...(value ?? [])]);
  }

  get isDarkTheme(): boolean {
    return this.activeTheme === 'dark';
  }

  get generatedCss(): string {
    return generateCSS(this.colorStruct, this.warningTextOverrideEnabled).join('\n');
  }

  ngOnInit(): void {
    this.activePreset = this.presets?.[0] ?? null;
  }

  ngAfterViewInit(): void {
    // Computed colors require the rendered preview. Initialize after the current check so
    // populating the controls and emitting the initial CSS cannot change checked bindings.
    afterNextRender(
      () => {
        this.buildColorStructure();
        this.initialized = true;
        const pendingTheme = this.pendingTheme;
        this.pendingTheme = undefined;
        if (pendingTheme) {
          pendingTheme();
        } else {
          this.applyPreviewStyles();
        }
        this.changeDetectorRef.markForCheck();
      },
      { injector: this.injector }
    );
  }

  toggleActiveTheme(): void {
    this.activeTheme = this.activeTheme === 'dark' ? 'light' : 'dark';

    this.applyPreviewStyles();
    this.refreshThemeColors();
  }

  setCurrentColor(colorVariant: Color, hex: string, colorGroup: Color[] = []): void {
    if (Color.isHex(hex)) {
      colorVariant.color = Color.hexToHsl(hex);

      this.colorBuilder(colorVariant, colorGroup);

      this.applyPreviewStyles();
      this.refreshThemeColors();
      this.resetActivePreset();
    }
  }

  /**
   * Applies a preset. Each group in `preset.light`/`preset.dark` is a `Color[]` — the
   * same shape as `colorStruct` — since a preset can now specify a full set of variants
   * per group, not just the base color. The base token (if included) is applied first
   * and drives `colorBuilder`'s tint/shade/dark derivation; any other color present in
   * the group is then applied on top, so an explicit variant override isn't lost to
   * that derivation.
   */
  applyPreset(preset: ThemePreset): void {
    if (!this.initialized) {
      this.pendingTheme = () => this.applyPreset(preset);
      return;
    }
    this.activePreset = preset;

    for (const theme of THEMES) {
      this.resetAllThemeColors(theme);

      const themeColors = preset[theme];

      if (!themeColors) {
        continue;
      }

      for (const [key, colors] of Object.entries(themeColors)) {
        this.applyGroupOverrides(theme, key, colors);
      }
    }

    this.applyPreviewStyles();
    this.refreshThemeColors();
  }

  /** Swatch color for a preset card. */
  presetSwatchColor(preset: ThemePreset): string | undefined {
    const primary = preset.light?.primary;

    if (!primary?.length) {
      return undefined;
    }

    return primary[0].hex;
  }

  /**
   * Re-applies previously generated CSS (e.g. the output of the `generatedCSS` event,
   * pasted back in by the user) by parsing it into a `CdsThemeStructure` (see
   * `parseGeneratedCSS`), grouped exactly like `colorStruct`. Applied the same way as a
   * preset (see `applyGroupOverrides`). CSS that `validateGeneratedCSS` rejects is not
   * applied at all, so the current colors are left untouched.
   *
   * Before initialization, the latest valid CSS or preset request is retained and applied after the preview renders.
   * @returns `true` when the CSS was accepted, `false` when it was rejected as malformed.
   */
  importCSS(css: string): boolean {
    if (!validateGeneratedCSS(css).valid) {
      return false;
    }

    if (!this.initialized) {
      this.pendingTheme = () => this.importCSS(css);
      return true;
    }

    const parsed = parseGeneratedCSS(css);

    for (const theme of THEMES) {
      this.resetAllThemeColors(theme);

      for (const key of Object.keys(parsed[theme])) {
        this.applyGroupOverrides(theme, key, parsed[theme][key]);
      }
    }

    this.activePreset = null;
    this.applyPreviewStyles();
    this.refreshThemeColors();

    return true;
  }

  resetAllThemeColors(theme: ThemeType) {
    for (const key of Object.keys(this.colorStruct[theme])) {
      const tokenGroup = this.colorStruct[theme][key];

      for (let i = 0; i < tokenGroup.length; i++) {
        tokenGroup[i].reset();
      }
    }
  }

  resetColor($event: Event, color: Color, colorGroup: Color[] = []) {
    $event.stopPropagation();
    color.reset();

    colorGroup?.forEach(color => {
      color.reset();
    });

    this.applyPreviewStyles();
    this.refreshThemeColors();
    this.resetActivePreset();
  }

  onWarningTextOverrideChange(): void {
    this.applyPreviewStyles();
    this.generatedCSS.emit(this.generatedCss);
  }

  applyPreviewStyles(): void {
    const el = this.previewWrapper?.nativeElement;
    if (!el) {
      return;
    }

    const colorGroups = this.colorStruct[this.activeTheme];

    for (const colorGroupKey in colorGroups) {
      const colorVariants = colorGroups[colorGroupKey];
      for (let i = 0; i < colorVariants.length; i++) {
        const color = colorVariants[i] as Color;

        el.style.setProperty(color.name, color.hsl);

        // warning text override — toggled via the "Warning text override" switch; light theme only
        if (color.name === '--cds-alias-status-warning') {
          const override = '--cds-alias-typography-color-black';

          if (this.activeTheme !== 'light' || !this.warningTextOverrideEnabled || color.isOriginalColor) {
            el.style.removeProperty(override);
          } else {
            el.style.setProperty(override, 'var(--cds-alias-typography-color-100)');
          }
        }

        DEFAULT_OVERRIDES[color.name]?.forEach((override: string) => {
          // remove override if color isOriginalColor
          // another shorter variant is:
          // el.style.setProperty(override, color.isOriginalColor ? null : `var(${color.name})`);
          if (color.isOriginalColor) {
            el.style.removeProperty(override);
          } else {
            el.style.setProperty(override, `var(${color.name})`);
          }
        });
      }
    }
  }

  /**
   * Applies a set of color overrides (from a preset or imported CSS) onto one token
   * group of `colorStruct`. The base token (if present among `overrides`) is applied
   * first and drives `colorBuilder`'s tint/shade/dark derivation; any other override
   * present is then applied on top, so an explicit variant override isn't lost to that
   * derivation. Assumes the theme's colors were already reset by the caller.
   */
  private applyGroupOverrides(theme: ThemeType, key: string, overrides: Color[]): void {
    const colorGroup = this.colorStruct[theme][key];

    if (!colorGroup) {
      return;
    }

    const base = overrides.find(c => TOKEN_KEYS.baseTokens.includes(c.name));
    const activeBase = base ? colorGroup.find(c => c.name === base.name) : undefined;

    if (base && activeBase) {
      activeBase.color = base.color;
      this.colorBuilder(activeBase, colorGroup, theme === 'dark');
    }

    for (const override of overrides) {
      if (override === base) {
        continue;
      }

      const activeColor = colorGroup.find(c => c.name === override.name);

      if (activeColor) {
        activeColor.color = override.color;
      }
    }
  }

  private getContrast(color: Color): ContrastResult {
    const backgrounds: ContrastResult['backgrounds'] = [];

    let minScore = 10;
    for (const bgName in this.backgrounds[this.activeTheme]) {
      const background = this.backgrounds[this.activeTheme][bgName];

      const score = Math.max(contrastRatio(color.rgb, background.rgb), 0);

      if (minScore > score) {
        minScore = score;
      }

      backgrounds.push({
        name: bgName,
        score,
        wcag: wcagScore(score),
      });
    }

    return {
      minContrast: { wcag: wcagScore(minScore), score: minScore },
      backgrounds,
    };
  }

  private refreshThemeColors(): void {
    const themeColors: ThemeColor[] = [];
    const colorGroups = this.colorStruct[this.activeTheme];

    for (const key of Object.keys(colorGroups)) {
      const colorGroup = colorGroups[key];
      const baseColor = colorGroup.find(c => c.label === 'Base');

      if (!baseColor) {
        continue;
      }

      themeColors.push({
        key,
        base: baseColor,
        variants: colorGroup.filter(c => c.label !== 'Base'),
        contrast: this.getContrast(baseColor),
      });
    }

    this.themeColors = themeColors;
    this.generatedCSS.emit(this.generatedCss);
  }

  private resetActivePreset(): void {
    const themes = Object.values(this.colorStruct) as Record<string, Color[]>[];
    const allOriginal = themes.every(theme => {
      return Object.values(theme).every(colors => {
        return colors.every(color => color.isOriginalColor);
      });
    });

    this.activePreset = allOriginal ? (this.presets?.[0] ?? null) : null;
  }

  private colorBuilder(colorVariant: Color, colorGroup: Color[], isDarkTheme = this.isDarkTheme) {
    if (TOKEN_KEYS.baseTokens.includes(colorVariant.name)) {
      const baseColorHSL = colorVariant.color;

      colorGroup.forEach(item => {
        if (item.name.endsWith('-tint')) {
          item.color = new HslColor(baseColorHSL.h, baseColorHSL.s, isDarkTheme ? 25 : 94);
        } else if (item.name.endsWith('-tint-dark')) {
          item.color = new HslColor(baseColorHSL.h, baseColorHSL.s, isDarkTheme ? 18 : 95);
        } else if (item.name.endsWith('-shade')) {
          item.color = Color.shiftL(baseColorHSL, isDarkTheme ? 7 : -7);
        } else if (item.name.endsWith('-dark')) {
          item.color = Color.shiftL(baseColorHSL, isDarkTheme ? 20 : -10);
        }
      });
    }
  }

  private buildColorStructure(): void {
    const lightEl = this.previewWrapper?.nativeElement;
    const darkEl = this.previewDarkWrapper?.nativeElement;
    if (!lightEl || !darkEl) {
      return;
    }

    const lightStyles = window.getComputedStyle(lightEl);
    const darkStyles = window.getComputedStyle(darkEl);

    for (const key in TOKEN_KEYS) {
      if (key === 'baseTokens') {
        continue;
      }

      const tokenGroup = TOKEN_KEYS[key];
      this.colorStruct['light'][key] = [];
      this.colorStruct['dark'][key] = [];
      for (let i = 0; i < tokenGroup.length; i++) {
        this.colorStruct['light'][key].push(new Color(tokenGroup[i], lightStyles.getPropertyValue(tokenGroup[i])));
        this.colorStruct['dark'][key].push(new Color(tokenGroup[i], darkStyles.getPropertyValue(tokenGroup[i])));
      }
    }

    BACKGROUND_TOKENS.forEach(bg => {
      this.backgrounds['light'][bg.name] = new Color(bg.token, lightStyles.getPropertyValue(bg.token));
      this.backgrounds['dark'][bg.name] = new Color(bg.token, darkStyles.getPropertyValue(bg.token));
    });

    this.refreshThemeColors();
  }

  /**
   * Keeps one preset per name, ignoring case, and warns about each duplicate. The first preset
   * with a name wins, so the Clarity Default preset and the presets listed before a duplicate
   * can't be overridden.
   */
  private uniquePresets(presets: ThemePreset[]): ThemePreset[] {
    const byName = new Map<string, ThemePreset>();

    for (const preset of presets) {
      const key = preset.name.toLowerCase();

      if (byName.has(key)) {
        console.warn(`Theme builder: more than one preset is named "${preset.name}", so only the first one is kept.`);
      } else {
        byName.set(key, preset);
      }
    }

    return [...byName.values()];
  }
}
