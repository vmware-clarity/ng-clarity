/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

/**
 * Compact, serializable description of one piece of UI at the moment of the snapshot.
 *
 * @experimental
 */
export interface ClrComponentContext {
  /**
   * ARIA role, e.g. `'dialog'` or `'grid'`; `'generic'` without one, `'text'` for prose, `'frame'` for an iframe, or an
   * annotation's type.
   */
  type: string;
  /** Tag name when it adds to the role, e.g. the `clr-modal` rendering a dialog. */
  element?: string;
  /** Human-readable label: a title, heading or accessible name, cut to 100 characters. */
  label?: string;
  /** Current state that is relevant right now, e.g. `{ open: true }` or `{ checked: true }`. */
  state?: Record<string, unknown>;
  /**
   * Nested contexts, each a node with its own `type`. In an annotation, they replace the children the DOM gives the
   * node; put data that is not a node on the page in `state`.
   */
  children?: ClrComponentContext[];
}

/**
 * What a snapshot describes.
 *
 * @experimental
 */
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
   * How many levels of the snapshot tree to describe: `1` describes only the top-level nodes, `2` their children too.
   * Default: no limit.
   */
  depth?: number;
  /**
   * Describe only the elements annotated with `[clrContext]` or `publish()`, each with its content, such as an
   * open modal and a section; everything else on the page is left out. An annotated element inside another one is
   * described within it. With `root`, only annotated elements inside it. Default `false`: the whole page.
   */
  annotatedOnly?: boolean;
}

/**
 * The active route, when the application uses the Angular router.
 *
 * @experimental
 */
export interface ClrRouteContext {
  /** The current router URL without its query string and fragment, which may carry tokens, e.g. `/users/42`. */
  url: string;
  /**
   * The configured route path pattern, e.g. `users/:id`; `''` at the root, `*` for each segment a custom matcher
   * matched.
   */
  path: string;
  /** Route parameters of the active route chain; a child route's value wins over a parent's of the same name. */
  params?: Record<string, string>;
}

/**
 * A snapshot of the page context, always computed on demand from the live application.
 *
 * @experimental
 */
export interface ClrPageContext {
  /** Version of the snapshot format; any change to the format comes as a new version. */
  schemaVersion: string;
  /** The document title. */
  title: string;
  /** The browser location without its query string and fragment, which may carry tokens; on the server, the router URL. */
  url?: string;
  /** Route information, present when the application uses the Angular router. */
  route?: ClrRouteContext;
  /** Everything rendered with a role, name or text, as a tree. */
  components: ClrComponentContext[];
  /**
   * `true` when the page has more elements than one snapshot reads (25,000); narrow `root` to read the part that
   * matters.
   */
  truncated?: boolean;
  /** ISO timestamp of the moment the snapshot was taken. */
  collectedAt: string;
}
