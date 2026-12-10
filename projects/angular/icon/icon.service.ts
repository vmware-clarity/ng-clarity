/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Observable, Subject } from 'rxjs';

import { IconAlias, IconRegistry, IconRegistrySources, IconShapeTuple } from './interfaces/icon.interfaces';
import { unknownIcon } from './shapes/unknown';

// Outside the class so the public `updates` field can be declared first and still read it.
const registryUpdates = new Subject<void>();

/**
 * ClarityIcons is a static class that gives users the ability to interact with
 * the icon registry. This includes capabilities to add, retrieve, or alias icons
 * in the registry.
 *
 * @privateRemarks
 *
 * The icon registry is private to the class. There is no way to access it directly
 * outside the class.
 *
 */
// @dynamic
export class ClarityIcons {
  /**
   * Emits every time icons or aliases are added. Read the new shapes with `getIconShape` or `registry`.
   */
  static readonly updates: Observable<void> = registryUpdates.asObservable();

  /*
   * The registry is static because it is used outside an injection context (NgModule constructors, top-level code).
   * Register shapes once at startup. The registry belongs to this copy of @clr/angular, so it is not shared with
   * @cds/core or with other bundled copies on the page. On the server it lives for the whole process and `addIcons`
   * keeps the first registration, so a request-specific shape under a fixed name would be served to later requests.
   * It touches neither `window` nor `document`, so it is safe to import during server-side rendering.
   */
  private static _registry: IconRegistrySources = {};

  /**
   * Returns a readonly reference of the icon registry.
   */
  static get registry(): Readonly<IconRegistry> {
    return { unknown: unknownIcon[1] as string, ...ClarityIcons._registry };
  }

  /**
   * Looks up a single icon shape by name without copying the entire registry.
   *
   * Prefer this over indexing into `registry` (e.g. `registry[name]`) in hot paths like icon
   * rendering: `registry` spreads the whole (potentially large) registry into a new object on
   * every access, which becomes expensive/memory-churning when many icons render or re-render.
   */
  static getIconShape(name: string): IconRegistrySources[string] | undefined {
    const iconRegistry = ClarityIcons._registry;
    if (Object.hasOwn(iconRegistry, name)) {
      return iconRegistry[name];
    }
    return name === 'unknown' ? (unknownIcon[1] as string) : undefined;
  }

  static addIcons(...shapes: IconShapeTuple[]) {
    const currentRegistry = ClarityIcons._registry;

    // Filter out any icons that already exist
    const newShapes = shapes.filter(([name]) => !Object.hasOwn(currentRegistry, name));
    if (!newShapes.length) {
      return;
    }

    ClarityIcons.setRegistry({
      ...currentRegistry,
      ...Object.fromEntries(newShapes),
    });
  }

  /**
   * @description
   * Use `addIcons` instead of `addAliases`
   *
   * This method is a backwards compatibility function to the old API
   *
   * The team will revisit this method for possible deprecation.
   */
  static addAliases(...aliases: IconAlias[]) {
    /*
     * 1. filter([name]) => Check if the icon to be aliased exists
     * 2. flatMap([name, aliasNames]) => Map to [aliasName, iconTemplate]. `as const` keeps the pair a tuple, so step 3 gets `alias` as a string.
     * 3. filter([alias, shape]) => Skip aliases that already point to this shape
     */
    const newAliases = aliases
      .filter(([name]) => ClarityIcons.getIconShape(name))
      .flatMap(([name, aliasNames]) => aliasNames.map(alias => [alias, ClarityIcons.getIconShape(name)] as const))
      .filter(([alias, shape]) => ClarityIcons.getIconShape(alias) !== shape);

    if (!newAliases.length) {
      return;
    }

    ClarityIcons.setRegistry({
      ...ClarityIcons._registry,
      ...Object.fromEntries(newAliases),
    });
  }

  static getIconNameFromShape(iconShape: IconShapeTuple) {
    return iconShape[0];
  }

  private static setRegistry(registry: IconRegistrySources) {
    ClarityIcons._registry = registry;
    registryUpdates.next();
  }
}
