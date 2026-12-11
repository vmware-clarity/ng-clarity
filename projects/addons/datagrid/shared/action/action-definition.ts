/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

/**
 * Expose most common datagrid actionbar layout styles.
 */
export enum ActionBarLayout {
  flatCompact = 'btn btn-sm btn-link',
  flat = 'btn btn-link',
  outlined = 'btn btn-sm btn-secondary',
}

/**
 * Configuration for actions.
 */
export interface ActionDefinition<T = string> {
  id: string;
  label: T;
  ariaLabel?: string;
  enabled: boolean;
  tooltip?: T;

  /** Tooltip shown on hover or keyboard focus when a footer action button is disabled. */
  tooltipWhenDisabled?: T;

  /**
   * Name of a registered Clarity icon shape to lead the action with.
   * @note Applicable only for column actions, where the built-in items all carry an icon and a
   * label-only entry would not line up with them. The shape has to be registered by the application,
   * the same way it would be for a `cds-icon` of its own.
   */
  icon?: string;

  /**
   * Specify style class to be applied.
   * @note Applicable only for ActionBar actions.
   * Footer actions are with default style for footer actions - ('btn btn-sm column-toggle-action').
   * Default style for ActionBar actions is flatCompact - ('btn btn-sm btn-link').
   * {@see ActionBarLayout}
   */
  class?: string;

  /**
   * True if the action button is visible above the grid, otherwise the button
   * is placed within a dropdown.
   * @note Applicable only for ActionBar actions.
   */
  isVisible?: boolean;

  /**
   * When an action has children, it is displayed like a dropdown and
   * the children are the dropdown items.
   */
  children?: ActionDefinition[];
}
