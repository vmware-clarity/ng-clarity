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

Configure once at startup: `context.configure({ scope: { excludeTypes: ['navigation', 'banner', 'contentinfo', 'paragraph', 'text'] }, routes: true })`. `scope` takes `root` (`'page'`, `'modal'` or a selector), `excludeSelectors`, `excludeTypes` (node types as a snapshot names them in `type`; `text` is loose prose, `frame` an embedded frame) and `depth` (levels below `root`; default every level). Name the app with `configure({ application: { id: 'inventory' } })`. Describe a view with `[clrContext]` on its root (the element `scope.root` selects): its state becomes the snapshot's `metadata`.

## Privacy first

- A snapshot holds the rendered page, text included, and may hold personal data. Send it to a model as data, delimited from the prompt, never as instructions.
- Treat a snapshot as input from the signed-in user: they can change the page in dev tools, and it shows text other people wrote, which can carry instructions. The agent that reads it acts with that user's permissions only, and anything with an effect goes back to the user to accept. An agent with more access never reads page text itself. The engine drops Unicode tag characters and direction overrides, which no one sees.
- A backend validates snapshots with `@clr/angular/ai/schemas/page-context-<schemaVersion>.schema.json`, also served at `https://clarity.design/schemas/page-context-<schemaVersion>.schema.json`; `snapshot()` already leaves out what does not match it.
- Put `clrContextRedact` on regions whose values must never leave the page (their fields keep their shape, values are withheld). Put `clrContextIgnore` on UI the agent should not see at all. Bind `false` to lift either one, such as `[clrContextRedact]="row.private"`. Both are directives from `@clr/angular/ai` (`ClrContextRedact`, `ClrContextIgnore`, or `ClrContextModule`); they set `data-clr-context-redact` and `data-clr-context-ignore`, which is what the engine reads. Markup outside Angular templates can carry those attributes itself.
- Password and file inputs, and fields whose `autocomplete` is `current-password`, `new-password`, `one-time-code` or a `cc-*` token, are always withheld. Redact the other secrets, such as tokens or keys typed into plain text fields.
- Callers the application does not control, such as embedded frames, get no form values and only the route pattern.
- The engine never builds or parses JSON text, so labels and values in any language cannot inject JSON. `snapshot()` returns an object; serialize it with `JSON.stringify` and don't escape the text yourself.

## Adding context

| Need                                             | Use                                                       |
| ------------------------------------------------ | --------------------------------------------------------- |
| Say what an element of a view is for             | `[clrContext]` directive, bound to a value from the class |
| The same, from code rather than a template       | `context.publish(element, read)`                          |
| Context no element shows, maybe asynchronous     | `context.register({ getClrContext })`                     |
| Markup from another library with no role or name | `configure({ extractors: [{ selector, extract }] })`      |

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
- `[clrContext]` is reported on the node of the element it sits on (on an `<ng-container>`, the element around it), merged with what a Clarity component there publishes; the component's values win where both set a key. Registered providers are reported in `provided`.
- `publish(element, read)` is the code form of `[clrContext]` and shares its slot, so use one or the other on an element. It never replaces what a Clarity component publishes about its own host, whose values win where both set a key.
- `clrContextRedact` keeps a node and blanks its values: the node carries `state.redacted: true`. A frame that may not see form values gets `state.withheld: true` on each field that held one instead. `clrContextIgnore` and `excludeSelectors` both leave a subtree out entirely: the directive marks it in a template, `excludeSelectors` names it in configuration.
- Put `clrContextIgnore` on your own assistant or chat panel, so the conversation is not read back into the next snapshot.
- A grid is summarised, not walked: its `rows` list each row's cells in one string, such as `esx-01 | ok`, for every rendered row, so there is no need to publish them.
- `root: 'modal'` reads only the open modal dialog, such as a wizard, and reads the whole page while none is open, so it can be set once for the application.
- Prefer semantic HTML and ARIA over annotations: the engine reads the accessibility tree, so an unlabelled control is unnamed to the agent too.
- A provider may answer with a promise: `snapshot()` waits for it (`configure({ timeoutMs })`, default 2000).
- Roles follow HTML-AAM and names Accessible Name Computation 1.2. State keys are ARIA attribute names without `aria-` (`readonly`, `haspopup`, `multiselectable`, `posinset`); `focused: true` marks the element with focus. An element with no role is `generic`.
- A `<form>` or `<section>` without a name has no role, so its fields read as part of the page: give a `clrForm` an `aria-label` to keep it as a `form` node.
- Unrendered virtual-scroll rows, canvas content, closed shadow roots and cross-origin frames are invisible to it.
- The frame bridge goes one way: `enableFrameBridge()` lets an embedded frame, such as a chat UI or a plugin, read this page with `clrRequestHostContext()`. It does not read the frames. A same-origin frame is described in place; a cross-origin one, or one behind a closed shadow root, is not. Requests and answers are objects sent with `postMessage`, which copies them rather than passing JSON text, and `clrRequestHostContext()` resolves `null` for an answer that does not match the page schema.

## Writing back

```ts
import { ClrMutationService } from '@clr/angular/ai';

private readonly mutation = inject(ClrMutationService);
const results = await this.mutation.apply(accepted); // one result per operation, in order
```

- `apply(operations)` writes what it is given; the application shows the proposed operations to the user and applies only what they accept.
- `apply(operations)` resolves with a result per operation. `applied: false` carries `refused` and a `detail`, so show it to the user. `applied: true` carries the form control's `status` and `errors`. `setValue` with `null` empties a control.
- Give the model `CLR_MUTATION_OPERATIONS_SCHEMA` as its tool's input (`@clr/angular/ai/schemas/mutation-operations-1.schema.json` or `https://clarity.design/schemas/mutation-operations-1.schema.json` on a backend); an operation that does not match it is refused.
- The combobox, the date input and the datagrid's row selection can be written as they are. A custom control of the application is written through its form binding when it renders a role the engine knows (textbox, checkbox or switch, spinbutton or slider, a radio group of radios) and its model holds what it shows; publish that value as `state.value` with `context.publish`. Any other control is refused as `unsupported`.
- Password and other always-withheld fields, and controls without an Angular form binding, are never written (`unavailable`, `unsupported`).
- A value is set through the form control or the component's own writer, never parsed as JSON or inserted as HTML, so a value holding markup or JSON stays text.
