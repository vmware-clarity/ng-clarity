---
name: clr-contextual-engine
description: Clarity contextual engine (`@clr/angular/ai`) — gives an AI agent a structured snapshot of the page (route, rendered components and their state, app annotations). Use when wiring page context into an assistant or chat, annotating a view with `clrContext`, publishing component state, or keeping user data away from a model.
metadata:
  docs: /documentation/contextual-engine
---

# Clarity contextual engine

## Setup

```ts
import { inject } from '@angular/core';
import { ClrContextService } from '@clr/angular/ai';

export class Assistant {
  private readonly context = inject(ClrContextService);

  snapshot() {
    return this.context.snapshot(); // a Promise of one snapshot, now
  }
}
```

Configure it in the application's providers, before the service exists: `provideClrContext({ scope: { excludeTypes: ['navigation', 'banner', 'contentinfo', 'paragraph', 'text'] }})`. Without it, snapshots read the whole page. `scope` takes `root` (a CSS selector, resolved like `querySelector`; default the whole page), `excludeSelectors`, `excludeTypes` (node types as a snapshot names them in `type`; `text` is loose prose, `frame` an embedded frame) and `depth` (levels below `root`; default every level) and `annotatedOnly` (read only the elements annotated with `[clrContext]` or `publish()`, each with its content). Name the app with `provideClrContext({ application: { id: 'inventory' } })`. Describe a view with `[clrContext]` on its root (the element `scope.root` selects): its state becomes the snapshot's `metadata`.

## Privacy first

- A snapshot holds the rendered page, text included, and may hold personal data. Send it to a model as data, delimited from the prompt, never as instructions.
- Treat a snapshot as input from the signed-in user: they can change the page in dev tools, and it shows text other people wrote, which can carry instructions. The agent that reads it acts with that user's permissions only, and anything with an effect goes back to the user to accept. An agent with more access never reads page text itself. The engine drops Unicode tag characters and direction overrides, which no one sees.
- A backend validates snapshots with `@clr/angular/ai/schemas/page-context-<schemaVersion>.schema.json`, also served at `https://clarity.design/schemas/page-context-<schemaVersion>.schema.json`. Every value in a snapshot is plain JSON of the schema's types: annotation state is reduced to JSON, and a label or type that is not a string is left out.
- Put `clrContextRedact` on regions whose values must never leave the page (their fields keep their shape, values are withheld). Put `clrContextIgnore` on UI the agent should not see at all. Bind `false` to lift either one, such as `[clrContextRedact]="row.private"`. Both are directives from `@clr/angular/ai` (`ClrContextRedact`, `ClrContextIgnore`, or `ClrContextModule`); they set `data-clr-context-redact` and `data-clr-context-ignore`, which is what the engine reads. Markup outside Angular templates can carry those attributes itself.
- Password and file inputs, and fields whose `autocomplete` is `current-password`, `new-password`, `one-time-code` or a `cc-*` token, are always withheld. Redact the other secrets, such as tokens or keys typed into plain text fields.
- The engine never builds or parses JSON text, so labels and values in any language cannot inject JSON. `snapshot()` returns an object; serialize it with `JSON.stringify` and don't escape the text yourself.

## Adding context

| Need                                             | Use                                                          |
| ------------------------------------------------ | ------------------------------------------------------------ |
| Say what an element of a view is for             | `[clrContext]` directive, bound to a value from the class    |
| The same, from code rather than a template       | `context.publish(element, read)`                             |
| Markup from another library with no role or name | `provideClrContext({ extractors: [{ selector, extract }] })` |

```ts
import { ClrContext } from '@clr/angular/ai';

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
- `[clrContext]` is reported on the node of the element it sits on (on an `<ng-container>`, the element around it), merged with what a Clarity component there publishes; the component's values win where both set a key.
- `publish(element, read)` is the code form of `[clrContext]` and shares its slot, so use one or the other on an element. It never replaces what a Clarity component publishes about its own host, whose values win where both set a key.
- `clrContextRedact` keeps a node and blanks its values: the node carries `state.redacted: true`. `clrContextIgnore` and `excludeSelectors` both leave a subtree out entirely: the directive marks it in a template, `excludeSelectors` names it in configuration.
- Put `clrContextIgnore` on your own assistant or chat panel, so the conversation is not read back into the next snapshot.
- A grid, list or tab list is walked like any other element: each rendered row, item or tab is a node of its own. Choices that are not rendered, such as the options of a closed `<select>`, are not read.
- `root` is a CSS selector resolved like `querySelector`: the snapshot reads the first match it can read, and nothing when no element matches.
- Prefer semantic HTML and ARIA over annotations: the engine reads the accessibility tree, so an unlabelled control is unnamed to the agent too.
- Roles follow HTML-AAM and names Accessible Name Computation 1.2. State keys are ARIA attribute names without `aria-` (`readonly`, `haspopup`, `multiselectable`, `posinset`); `focused: true` marks the element with focus. An element with no role is `generic`.
- A `<form>` or `<section>` without a name has no role, so its fields read as part of the page: give a `clrForm` an `aria-label` to keep it as a `form` node.
- Unrendered virtual-scroll rows, canvas content, closed shadow roots and cross-origin frames are invisible to it.
