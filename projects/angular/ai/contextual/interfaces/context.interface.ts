/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

/** Compact, serializable description of one piece of UI at the moment of the snapshot. */
export interface ClrComponentContext {
  /** ARIA role, e.g. `'dialog'` or `'grid'`; `'generic'` for an element without one, `'text'` for prose. */
  type: string;
  /** Tag name when it adds to the role, e.g. the `clr-modal` rendering a dialog. */
  element?: string;
  /** Human-readable label: a title, heading or accessible name. */
  label?: string;
  /** Current state that is relevant right now, e.g. `{ open: true }` or `{ checked: true }`. */
  state?: Record<string, unknown>;
  /** Nested contexts; controls here are as invocable as top-level ones. */
  children?: ClrComponentContext[];
}

/** Context that application code publishes: a node as {@link ClrComponentContext} describes it, without a `ref`. */
export interface ClrPublishedContext {
  /** ARIA role, e.g. `'region'`, or a name of your own for what it is. */
  type: string;
  /** Tag name when it adds to the role. */
  element?: string;
  /** Human-readable label: a title, heading or accessible name. */
  label?: string;
  /** Current state that is relevant right now, e.g. `{ open: true }`. */
  state?: Record<string, unknown>;
  /** Nested contexts. */
  children?: ClrPublishedContext[];
}

/** What a snapshot describes. */
export interface ClrContextSnapshotOptions {
  /**
   * A CSS selector for the element to describe, resolved like `querySelector`: the first match the snapshot can
   * read. A selector that matches nothing describes nothing. Default: the whole page.
   */
  root?: string;
  /**
   * CSS selectors for elements to leave out with their subtree, shadow content included. A selector matches
   * within one tree, so `main .secret` does not reach into a shadow root; select the host instead. Default none.
   */
  excludeSelectors?: string[];
  /**
   * Node types to leave out with their subtree, as a snapshot names them in `type`, e.g.
   * `['navigation', 'banner', 'paragraph', 'text']`. Default none.
   */
  excludeTypes?: string[];
  /**
   * How many levels of the snapshot tree below `root` to describe: `1` describes only the top-level nodes, `2` their
   * children too. Default: no limit.
   */
  depth?: number;
  /**
   * Describe only the elements annotated with `[clrContext]` or `publish()`, each with its content, such as an
   * open modal and a section; everything else on the page is left out. An annotated element inside another one is
   * described within it. With `root`, only annotated elements inside it. Default `false`: the whole page.
   */
  annotatedOnly?: boolean;
}

/** The active route, when the application uses the Angular router. */
export interface ClrRouteContext {
  /** The current router URL, e.g. `/users/42?tab=details`. */
  url: string;
  /** The configured route path pattern, e.g. `users/:id`. */
  path?: string;
  /** Route parameters of the active route chain. */
  params?: Record<string, string>;
}

/** A snapshot of the page context, always computed on demand from the live application. */
export interface ClrPageContext {
  /** Version of the snapshot format; it changes when a field changes meaning. */
  schemaVersion: string;
  /** The document title. */
  title: string;
  /** The current URL (browser location, or router URL when available). */
  url?: string;
  /** Route information, present when the application uses the Angular router. */
  route?: ClrRouteContext;
  /** Everything rendered with a role, name or text, as a tree. */
  components: ClrComponentContext[];
  /** `true` when the page was too large or too deeply nested to read in full; narrow `root` to read the part that matters. */
  truncated?: boolean;
  /** ISO timestamp of the moment the snapshot was taken. */
  collectedAt: string;
}
