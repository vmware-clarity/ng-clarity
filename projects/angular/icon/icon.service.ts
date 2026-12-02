/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { IconAlias, IconRegistry, IconRegistrySources, IconShapeTuple } from './interfaces/icon.interfaces';
import { GlobalStateService } from './services/global.service';
import { unknownIcon } from './shapes/unknown';

/**
 * ClarityIcons is a static class that gives users the ability to interact with
 * the icon registry. This includes capabilities to add, retrieve, or alias icons
 * in the registry.
 *
 * @privateRemarks
 *
 * The icon registry is private to the module. There is no way to access it directly
 * outside of the module.
 *
 */
// @dynamic
export class ClarityIcons {
  /**
   * Returns a readonly reference of the icon registry.
   */
  static get registry(): Readonly<IconRegistry> {
    return { unknown: unknownIcon[1] as string, ...GlobalStateService.state.iconRegistry };
  }

  /**
   * Looks up a single icon shape by name without copying the entire registry.
   *
   * Prefer this over indexing into `registry` (e.g. `registry[name]`) in hot paths like icon
   * rendering: `registry` spreads the whole (potentially large) registry into a new object on
   * every access, which becomes expensive/memory-churning when many icons render or re-render.
   */
  static getIconShape(name: string): IconRegistrySources[string] | undefined {
    const iconRegistry = GlobalStateService.state.iconRegistry;
    if (name in iconRegistry) {
      return iconRegistry[name] as IconRegistrySources[string];
    }
    return name === 'unknown' ? (unknownIcon[1] as string) : undefined;
  }

  static addIcons(...shapes: IconShapeTuple[]) {
    // Use the static GlobalStateService
    const currentRegistry = GlobalStateService.state.iconRegistry;
    // Filter out any icons that already exist. Components register their icons on every creation,
    // so registering only known icons must stay cheap and must not trigger a registry update.
    const newShapes = shapes.filter(([name]) => !currentRegistry[name]);
    if (!newShapes.length) {
      return;
    }

    GlobalStateService.setValue('iconRegistry', { ...currentRegistry, ...Object.fromEntries(newShapes) });
  }

  /**
   * @description
   * Use `addIcons` instead of `addAliases`
   *
   * This method is a backwords compatibility function to the old API
   *
   * The team will revisit this method for possible deprecation.
   */
  static addAliases(...aliases: IconAlias[]) {
    const currentGlobalRegistry = GlobalStateService.state.iconRegistry;

    const newAliases = aliases
      .filter(([name]) => ClarityIcons.getIconShape(name)) // Check if the icon to be aliased exists
      .map(([name, aliasNames]) => aliasNames.map(alias => [alias, ClarityIcons.getIconShape(name)])); // Map to [aliasName, iconTemplate]

    GlobalStateService.setValue('iconRegistry', {
      ...currentGlobalRegistry,
      ...Object.fromEntries(newAliases.flat()),
    });
  }

  static getIconNameFromShape(iconShape: IconShapeTuple) {
    return iconShape[0];
  }
}
