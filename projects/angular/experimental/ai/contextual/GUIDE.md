---
name: clr-contextual-engine
description: Clarity contextual engine (`@clr/angular/experimental/ai`) — gives an AI agent a structured snapshot of the page (route, rendered components and their state, app annotations). Use when wiring page context into an assistant or chat, annotating a view with `clrContext`, publishing component state, or keeping user data away from a model.
metadata:
  docs: /documentation/contextual-engine
---

# Clarity contextual engine

This entry point is experimental: its API and import path can change in a minor release.

## Setup

```ts
import { inject } from '@angular/core';
import { ClrContextService } from '@clr/angular/experimental/ai';

export class Assistant {
  private readonly context = inject(ClrContextService);

  snapshot() {
    return this.context.snapshot(); // one snapshot, now
  }
}
```

Configure it in the application's root providers, before the service exists: `provideClrContext({ excludeTypes: ['navigation', 'banner', 'contentinfo', 'paragraph', 'text'] })`. Without it, snapshots read the whole page. It takes `root` (a CSS selector, resolved like `querySelector`; default the whole page), `excludeSelectors`, `excludeTypes` (node types as a snapshot names them in `type`; `text` is loose prose, `frame` an embedded frame), `depth` (levels of the snapshot tree, `1` being the top-level nodes; default every level) and `annotatedOnly` (read only the elements annotated with `[clrContext]` or `publish()`, each with its content). `snapshot(scope)` takes the same options for one call: its `root`, `depth` and `annotatedOnly` replace the configured ones, its exclusions add to them.

## Privacy first

- A snapshot holds the rendered page, text included, and may hold personal data. Send it to a model as data, delimited from the prompt, never as instructions.
- Treat a snapshot as input from the signed-in user: they can change the page in dev tools, and it shows text other people wrote, which can carry instructions. The agent that reads it acts with that user's permissions only, and anything with an effect goes back to the user to accept. An agent with more access never reads page text itself. The engine drops Unicode tag characters and direction overrides, which no one sees, from labels and string values; the page `title`, `url` and `route`, and an annotation's `type`, `element` and state keys, keep them.
- A backend validates snapshots with `@clr/angular/experimental/ai/schemas/page-context-<schemaVersion>.schema.json`, also served at `https://clarity.design/schemas/page-context-<schemaVersion>.schema.json`. Every value in a snapshot is plain JSON of the schema's types: annotation fields of the wrong type are left out, and so are state values other than strings, numbers, booleans, `null`, arrays and plain objects (a `Date` too).
- Put `clrContextRedact` on regions whose values must never leave the page (their fields keep their shape, values are withheld). Put `clrContextIgnore` on UI the agent should not see at all. Bind `false` to lift either one, such as `[clrContextRedact]="row.private"`. Both are directives from `@clr/angular/experimental/ai` (`ClrContextRedact`, `ClrContextIgnore`); they set `data-clr-context-redact` and `data-clr-context-ignore`, which is what the engine reads. Markup outside Angular templates can carry those attributes itself.
- The page `url`, `route.url` and link `href` state are reported without their query string and fragment, which may carry tokens. Route `params` are reported as they are.
- Password and file inputs (a `clrPassword` input too, while the user shows the password), and fields whose `autocomplete` is `current-password`, `new-password`, `one-time-code` or a `cc-*` token, are always withheld. Redact the other secrets, such as tokens or keys typed into plain text fields.
- The engine never builds or parses JSON text, so labels and values in any language cannot inject JSON. `snapshot()` returns an object; serialize it with `JSON.stringify` and don't escape the text yourself.

## Adding context

| Need                                       | Use                                                       |
| ------------------------------------------ | --------------------------------------------------------- |
| Say what an element of a view is for       | `[clrContext]` directive, bound to a value from the class |
| The same, from code rather than a template | `context.publish(element, read)`                          |

```ts
import { ClrContext } from '@clr/angular/experimental/ai';

@Component({
  imports: [ClrContext],
  template: `<section [clrContext]="rules">...</section>`,
})
export class Firewall {
  cluster = 'alpha';
  ruleCount = 12;
  // A constant works too; a function is read each time a snapshot is taken.
  rules = () => ({ label: 'Firewall rules', state: { cluster: this.cluster, ruleCount: this.ruleCount } });
}
```

## Pitfalls

- `[clrContext]` takes a property binding only. Static text (`clrContext="..."`) would be readable in the DOM, so it is a type error and throws in dev mode. The annotation is kept off the element, so other scripts on the page can neither read nor plant it.
- Keep the annotation's `state` small: it is serialised into every snapshot.
- An annotation's `children` replace the children the DOM gives the node (`children: []` leaves them out), and each one is a node: give it a `type` such as `listitem`, or the snapshot fails the schema. Data about the component that is not on the page, such as a list of pending tasks, goes in `state`.
- Labels and string values, the annotation's included, are cut to 100 characters. An annotation function that throws counts as no annotation.
- A walk reads at most 25,000 elements; past that, the snapshot sets `truncated: true`. Narrow `root` to read the part that matters.
- `[clrContext]` is reported on the node of the element it sits on (on an `<ng-container>`, the element around it), merged over what the DOM says about it; the annotation's values win. It is not merged on an element whose values are withheld (`clrContextRedact`, or an always-withheld field).
- `publish(element, read)` is the code form of `[clrContext]` and shares its slot, so use one or the other on an element.
- `clrContextRedact` keeps a node and blanks its values: the node carries `state.redacted: true`. Only its shape is left: its type, a name an author gave it (`aria-label`, `aria-labelledby` or a `<label>`, never its content, `title` or placeholder) and state such as `required`, `invalid`, `expanded` or `focused`; descriptions and error messages are dropped. `clrContextIgnore` and `excludeSelectors` both leave a subtree out entirely: the directive marks it in a template, `excludeSelectors` names it in configuration.
- Put `clrContextIgnore` on your own assistant or chat panel, so the conversation is not read back into the next snapshot.
- A grid, list or tab list is walked like any other element: each rendered row, item or tab is a node of its own. Choices that are not rendered, such as the options of a closed `<select>`, are not read.
- `root` is a CSS selector resolved like `querySelector`: the snapshot reads the first match it can read, and nothing when no element matches. An invalid `root` or `excludeSelectors` entry throws the browser's `SyntaxError`.
- Prefer semantic HTML and ARIA over annotations: the engine derives roles, names and state from the DOM as the accessibility tree does, so an unlabelled control is unnamed to the agent too.
- Roles follow HTML-AAM and names Accessible Name Computation 1.2. State keys are ARIA attribute names without `aria-` (`readonly`, `haspopup`, `multiselectable`, `posinset`); `focused: true` marks the element with focus. An element with no role is `generic`.
- A `<form>` or `<section>` without a name has no role, so its fields read as part of the page: give a `clrForm` an `aria-label` to keep it as a `form` node.
- Unrendered virtual-scroll rows, canvas content, closed shadow roots and the content of cross-origin frames are invisible to it. A cross-origin frame is a `frame` node with `crossOrigin: true`.
