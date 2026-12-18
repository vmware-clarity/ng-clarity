/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { EnvironmentProviders, OnDestroy, OnInit } from "@angular/core";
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
/**
 * Reads the current page for an AI agent: the title, the URL, the route and the rendered components.
 *
 * @experimental
 */
export declare class ClrContextService {
  private readonly scope;
  private readonly platformId;
  private readonly document;
  private readonly router;
  /** What `[clrContext]` and `publish()` say, by element. Kept off the elements, so other scripts cannot read it. */
  private readonly annotations;
  /**
   * Says what the DOM cannot show about `element`: the code form of `[clrContext]`, sharing its slot, so use one
   * or the other on an element. `read` is called on every snapshot and merged over what the DOM says; its values
   * win. Returns the teardown.
   */
  publish(element: Element, read: () => Partial<ClrComponentContext> | null | undefined): () => void;
  /**
   * A fresh snapshot of the page, with `scope` applied over the configured one.
   * Throws the browser's SyntaxError when `root` or an `excludeSelectors` entry is not a valid CSS selector.
   */
  snapshot(scope?: ClrContextSnapshotOptions): ClrPageContext;
  private routeContext;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrContextService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
/**
 * Sets what every snapshot reads. Add it to the application's root providers, next to `provideRouter()`;
 * without it, snapshots read the whole page with the defaults. A snapshot's own `scope` replaces `root`, `depth` and
 * `annotatedOnly` and adds to the exclusions.
 *
 * @experimental
 */
export declare function provideClrContext(scope: ClrContextSnapshotOptions): EnvironmentProviders;
/**
 * JSON Schema (2020-12) of {@link ClrPageContext} at the current `schemaVersion`, for consumers that validate
 * snapshots outside TypeScript. Component `state` is application-specific and left open.
 *
 * @experimental
 */
export declare const CLR_PAGE_CONTEXT_SCHEMA: Readonly<Record<string, unknown>>;
/**
 * Hides the element and everything inside it from AI page context, by setting `data-clr-context-ignore`.
 * Put it on UI that consumes context, such as a chat panel, to avoid feedback loops.
 *
 * @experimental
 */
export declare class ClrContextIgnore {
  /** `false` lifts the mark, such as `[clrContextIgnore]="isInternal(item)"` on one item of a list. */
  readonly clrContextIgnore: import("@angular/core").InputSignalWithTransform<boolean, unknown>;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrContextIgnore, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrContextIgnore, "[clrContextIgnore]", never, {
    "clrContextIgnore": {
      "alias": "clrContextIgnore";
      "required": false;
      "isSignal": true;
    };
  }, {}, never, never, true, never>;
}
/**
 * Withholds the values and text of the element and everything inside it from AI page context, by setting
 * `data-clr-context-redact`. The element is still described, so an agent knows the value is withheld.
 *
 * @experimental
 */
export declare class ClrContextRedact {
  /** `false` lifts the mark, such as `[clrContextRedact]="account.private"` on one row of a grid. */
  readonly clrContextRedact: import("@angular/core").InputSignalWithTransform<boolean, unknown>;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrContextRedact, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrContextRedact, "[clrContextRedact]", never, {
    "clrContextRedact": {
      "alias": "clrContextRedact";
      "required": false;
      "isSignal": true;
    };
  }, {}, never, never, true, never>;
}
/**
 * What `[clrContext]` takes: the annotation, or a function that returns it when a snapshot is taken. Its label and
 * state strings are cut to 100 characters; state values other than strings, numbers, booleans, `null`, arrays and
 * plain objects, such as a `Date`, are left out; a function that throws counts as no annotation.
 *
 * @experimental
 */
export type ClrContextAnnotation = Partial<ClrComponentContext> | (() => Partial<ClrComponentContext> | null | undefined);
/**
 * Annotates the element it sits on with context for AI agents, such as what a section is for. It takes a
 * property binding only, so nothing it says is written to the DOM:
 * ```ts
 * readonly rules = () => ({ label: 'Firewall rules', state: { cluster: this.cluster() } });
 * ```
 * ```html
 * <section [clrContext]="rules">
 * ```
 * The annotation is reported on that element's node in `components`, merged over what the DOM says about it.
 *
 * @experimental
 */
export declare class ClrContext implements OnInit, OnDestroy {
  /** `{ label, type, state }` for the element, or a function returning it. Read each time a snapshot is taken. */
  readonly clrContext: import("@angular/core").InputSignal<ClrContextAnnotation>;
  private readonly host;
  private readonly context;
  private readonly staticText;
  private unannotate;
  ngOnInit(): void;
  ngOnDestroy(): void;
  private annotation;
  /** On an `<ng-container>`, the element it sits in. */
  private anchor;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrContext, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrContext, "[clrContext]", never, {
    "clrContext": {
      "alias": "clrContext";
      "required": true;
      "isSignal": true;
    };
  }, {}, never, never, true, never>;
}