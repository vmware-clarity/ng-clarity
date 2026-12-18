import { isPlatformBrowser } from "@angular/common";
import * as i0 from "@angular/core";
import { DOCUMENT, Directive, ElementRef, HostAttributeToken, Injectable, InjectionToken, PLATFORM_ID, booleanAttribute, inject, input, isDevMode, makeEnvironmentProviders } from "@angular/core";
import { Router } from "@angular/router";
import { getAriaReferenceIds } from "@angular/cdk/a11y";
const CLR_CONTEXT_SCOPE = new InjectionToken("CLR_CONTEXT_SCOPE", {
	providedIn: "root",
	factory: () => ({})
});
function provideClrContext(scope) {
	return makeEnvironmentProviders([{
		provide: CLR_CONTEXT_SCOPE,
		useValue: scope
	}]);
}
const LEAF_HOST_SELECTOR = "clr-icon, cds-icon";
function renderedChildNodes(parent) {
	if (isShadowSlot(parent)) {
		const assigned = parent.assignedNodes();
		return assigned.length ? assigned : Array.from(parent.childNodes);
	}
	const source = parent.nodeType === Node.ELEMENT_NODE ? walkedShadowRoot(parent) : null;
	return Array.from((source ?? parent).childNodes);
}
function parentAcrossShadow(element) {
	return element.assignedSlot ?? element.parentElement ?? shadowRootOf(element)?.host ?? null;
}
function closestAcrossShadow(element, test) {
	for (let current = element; current; current = parentAcrossShadow(current)) if (typeof test === "string" ? current.matches(test) : test(current)) return current;
	return null;
}
function containsAcrossShadow(ancestor, node) {
	for (let current = node; current; current = parentAcrossShadow(current)) if (current === ancestor) return true;
	return false;
}
function hasRendered(root, selector) {
	return !!root.querySelector(selector) || queryRendered(root, selector).length > 0;
}
function queryRendered(root, selector) {
	const shadowRoots = openShadowRoots(root);
	if (!(root.nodeType === Node.ELEMENT_NODE ? !!shadowRootOf(root) : "host" in root) && !shadowRoots.length) return Array.from(root.querySelectorAll(selector));
	const found = /* @__PURE__ */ new Set();
	for (const scope of [root, ...shadowRoots]) {
		scope.querySelectorAll(selector).forEach((element) => {
			if (!isReplacedFallback(element)) found.add(element);
		});
		for (const slot of Array.from(scope.querySelectorAll("slot")).filter(isShadowSlot)) for (const slotted of slot.assignedElements()) {
			if (slotted.matches(selector)) found.add(slotted);
			queryRendered(slotted, selector).forEach((element) => found.add(element));
		}
	}
	return Array.from(found);
}
function inRenderedOrder(elements) {
	return elements.map((element) => ({
		element,
		path: renderedPath(element)
	})).sort((a, b) => compareRendered(a.path, b.path)).map(({ element }) => element);
}
function renderedPath(element) {
	const path = [];
	for (let current = element; current; current = parentAcrossShadow(current)) path.unshift(current);
	return path;
}
function compareRendered(a, b) {
	let shared = 0;
	while (shared < a.length && shared < b.length && a[shared] === b[shared]) shared++;
	if (shared === a.length || shared === b.length) return a.length - b.length;
	const [first, second] = [a[shared], b[shared]];
	if (first.getRootNode() !== second.getRootNode()) return first.getRootNode() === a[shared - 1].shadowRoot ? -1 : 1;
	return first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}
function idScope(element) {
	return shadowRootOf(element) ?? element.ownerDocument;
}
function hasOpenShadowRoots(root) {
	return openShadowRoots(root).length > 0;
}
function openShadowRoots(root) {
	const own = root.nodeType === Node.ELEMENT_NODE ? walkedShadowRoot(root) : null;
	const roots = own ? [own, ...openShadowRoots(own)] : [];
	for (const element of Array.from(root.querySelectorAll("*"))) {
		const shadowRoot = walkedShadowRoot(element);
		if (shadowRoot) roots.push(shadowRoot, ...openShadowRoots(shadowRoot));
	}
	return roots;
}
function walkedShadowRoot(element) {
	return element.shadowRoot && !element.matches(LEAF_HOST_SELECTOR) ? element.shadowRoot : null;
}
function shadowRootOf(element) {
	const root = element.getRootNode();
	return root.nodeType === Node.DOCUMENT_FRAGMENT_NODE && "host" in root ? root : null;
}
function isReplacedFallback(element) {
	for (let parent = element.parentElement; parent; parent = parent.parentElement) if (isShadowSlot(parent) && parent.assignedNodes().length) return true;
	return false;
}
function isShadowSlot(node) {
	return node.nodeType === Node.ELEMENT_NODE && node.tagName === "SLOT" && !!shadowRootOf(node);
}
function withRole(...roles) {
	return roles.map((role) => `[role="${role}"]`);
}
const ACTION_SELECTOR = [
	"a[href]",
	"button",
	"input",
	"select",
	"textarea",
	"[contenteditable]",
	...withRole("button", "link", "checkbox", "radio", "switch", "textbox", "searchbox", "combobox", "listbox", "menu", "menuitem", "tab", "slider", "spinbutton")
].join(", ");
const CONTROL_SELECTOR = [
	ACTION_SELECTOR,
	"[tabindex]",
	...withRole("option", "treeitem", "grid", "table", "dialog", "alertdialog")
].join(", ");
const DESCRIBABLE_SELECTOR = `[role], ${CONTROL_SELECTOR}, img, svg, iframe, [aria-label], [aria-labelledby]`;
const SKIPPED_TAGS = /* @__PURE__ */ new Set([
	"script",
	"style",
	"template",
	"link",
	"meta",
	"noscript",
	"head"
]);
const NAMING_TAGS = /* @__PURE__ */ new Set([
	"label",
	"legend",
	"figcaption",
	"datalist",
	"title"
]);
const PHRASING_TAGS = /* @__PURE__ */ new Set([
	"abbr",
	"b",
	"bdi",
	"bdo",
	"cite",
	"code",
	"data",
	"del",
	"dfn",
	"em",
	"i",
	"ins",
	"kbd",
	"mark",
	"q",
	"s",
	"samp",
	"small",
	"span",
	"strong",
	"sub",
	"sup",
	"time",
	"u",
	"var"
]);
const LABELABLE_TAGS = /* @__PURE__ */ new Set([
	"button",
	"input",
	"meter",
	"output",
	"progress",
	"select",
	"textarea"
]);
const CLR_CONTEXT_REDACT_ATTRIBUTE = "data-clr-context-redact";
const CLR_CONTEXT_IGNORE_ATTRIBUTE = "data-clr-context-ignore";
function isContextHidden(element) {
	return element.matches(`[hidden], [aria-hidden="true"], [inert], [${CLR_CONTEXT_IGNORE_ATTRIBUTE}]`);
}
var ClrContextIgnore = class ClrContextIgnore {
	constructor() {
		this.clrContextIgnore = input(true, {
			...ngDevMode ? { debugName: "clrContextIgnore" } : /* istanbul ignore next */ {},
			transform: booleanAttribute
		});
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrContextIgnore,
			deps: [],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "17.1.0",
			version: "22.3.2",
			type: ClrContextIgnore,
			isStandalone: true,
			selector: "[clrContextIgnore]",
			inputs: { clrContextIgnore: {
				classPropertyName: "clrContextIgnore",
				publicName: "clrContextIgnore",
				isSignal: true,
				isRequired: false,
				transformFunction: null
			} },
			host: { properties: { "attr.data-clr-context-ignore": "clrContextIgnore() ? \"\" : null" } },
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrContextIgnore,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrContextIgnore]",
			host: { "[attr.data-clr-context-ignore]": "clrContextIgnore() ? \"\" : null" }
		}]
	}],
	propDecorators: { clrContextIgnore: [{
		type: i0.Input,
		args: [{
			isSignal: true,
			alias: "clrContextIgnore",
			required: false
		}]
	}] }
});
var ClrContextRedact = class ClrContextRedact {
	constructor() {
		this.clrContextRedact = input(true, {
			...ngDevMode ? { debugName: "clrContextRedact" } : /* istanbul ignore next */ {},
			transform: booleanAttribute
		});
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrContextRedact,
			deps: [],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "17.1.0",
			version: "22.3.2",
			type: ClrContextRedact,
			isStandalone: true,
			selector: "[clrContextRedact]",
			inputs: { clrContextRedact: {
				classPropertyName: "clrContextRedact",
				publicName: "clrContextRedact",
				isSignal: true,
				isRequired: false,
				transformFunction: null
			} },
			host: { properties: { "attr.data-clr-context-redact": "clrContextRedact() ? \"\" : null" } },
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrContextRedact,
	decorators: [{
		type: Directive,
		args: [{
			selector: "[clrContextRedact]",
			host: { "[attr.data-clr-context-redact]": "clrContextRedact() ? \"\" : null" }
		}]
	}],
	propDecorators: { clrContextRedact: [{
		type: i0.Input,
		args: [{
			isSignal: true,
			alias: "clrContextRedact",
			required: false
		}]
	}] }
});
function isHiddenFromContext(element, withheld = "") {
	return !!closestAcrossShadow(element, isContextHidden) || !!withheld && !!closestAcrossShadow(element, withheld);
}
function hidesFromContext(element, withheld = "") {
	return isContextHidden(element) || !!withheld && element.matches(withheld);
}
function isUnreadable(element) {
	return element.hasAttribute("data-clr-context-ignore") || element.hasAttribute("data-clr-context-redact") || element.matches("[contenteditable]:not([contenteditable=\"false\" i])");
}
function isRedactedWithin(item, container) {
	const redacting = closestAcrossShadow(item, `[${CLR_CONTEXT_REDACT_ATTRIBUTE}]`);
	return !!redacting && !containsAcrossShadow(redacting, container);
}
function isVisible(element, judgeOpacity = true) {
	if (!judgeOpacity) return isShown(element, false);
	return isShown(element, true) || isShown(element, false) && reachesControl(element);
}
function isShown(element, judgeOpacity) {
	for (let current = element; current; current = current.parentElement) {
		if (current.checkVisibility({
			visibilityProperty: true,
			opacityProperty: judgeOpacity
		})) return true;
		if (getComputedStyle(current).display !== "contents") return false;
	}
	return true;
}
function reachesControl(element) {
	return element.matches(CONTROL_SELECTOR) || hasRendered(element, CONTROL_SELECTOR);
}
const OPENING_DIRECTION_MARKS = /* @__PURE__ */ new Set([
	"‪",
	"‫",
	"⁦",
	"⁧",
	"⁨"
]);
const INVISIBLE_TEXT = /[\u{e0000}-\u{e007f}\u202d\u202e]/gu;
function withoutQueryAndFragment(url) {
	return url.split(/[?#]/)[0];
}
function truncate(text, maxLength) {
	const normalized = text.replace(INVISIBLE_TEXT, "").replace(/\s+/g, " ").trim();
	if (normalized.length <= maxLength) return normalized;
	return `${withoutOpenDirections(graphemesWithin(normalized, maxLength - 1))}…`;
}
function graphemesWithin(text, maxLength) {
	let end = 0;
	for (const { index, segment } of new Intl.Segmenter(void 0, { granularity: "grapheme" }).segment(text)) {
		if (index + segment.length > maxLength) break;
		end = index + segment.length;
	}
	return text.slice(0, end);
}
function withoutOpenDirections(text) {
	const open = [];
	for (let index = 0; index < text.length; index++) if (OPENING_DIRECTION_MARKS.has(text[index])) open.push(index);
	else if (text[index] === "‬" || text[index] === "⁩") open.pop();
	return open.length ? text.split("").filter((_, index) => !open.includes(index)).join("") : text;
}
function isVisuallyHidden(element) {
	return isClipped(element, getComputedStyle(element));
}
function isExcludedFromName(element, style, includeClipped) {
	if (isContextHidden(element)) return true;
	if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return true;
	return !includeClipped && isClipped(element, style);
}
function isClipped(element, style) {
	if (style.clipPath?.startsWith("inset(")) return true;
	if (style.clip && style.clip !== "auto") return true;
	if (style.overflow !== "hidden") return false;
	const rect = element.getBoundingClientRect();
	return rect.width <= 1 && rect.height <= 1;
}
function accessibleText(element, exclude, withheld = "", withholds) {
	return textWithin(element, exclude, withheld, withholds, true);
}
function textWithin(element, exclude, withheld, withholds, followReferences) {
	const visible = textFor(element, exclude, false, withheld, withholds, followReferences);
	return visible.trim() ? visible : textFor(element, exclude, true, withheld, withholds, followReferences);
}
const CHOICE_LIST_SELECTOR = "select, [role=\"listbox\" i]";
function textFor(element, exclude, includeClipped, withheld, withholds, followReferences, embedding = true) {
	let text = "";
	for (const node of renderedChildNodes(element)) {
		if (node.nodeType === Node.TEXT_NODE) {
			text += node.data;
			continue;
		}
		if (node.nodeType !== Node.ELEMENT_NODE || node === exclude) continue;
		const child = node;
		if (SKIPPED_TAGS.has(child.tagName.toLowerCase()) || isUnreadable(child) || child.matches(CHOICE_LIST_SELECTOR) || withheld && child.matches(withheld) || withholds?.(child)) continue;
		const style = getComputedStyle(child);
		if (isExcludedFromName(child, style, includeClipped)) continue;
		const embeds = embedding && !child.matches(ACTION_SELECTOR);
		const inner = (embeds ? embeddedName(child, withheld, followReferences) : null) ?? textFor(child, exclude, includeClipped, withheld, withholds, followReferences, embeds);
		if (!inner.trim()) continue;
		text += !style.display.startsWith("inline") && style.display !== "contents" ? ` ${inner} ` : inner;
	}
	return text;
}
function embeddedName(element, withheld, followReferences) {
	const referenced = followReferences ? referencedText(element, "aria-labelledby", withheld) : "";
	if (referenced) return referenced;
	const label = element.getAttribute("aria-label")?.trim();
	if (label) return label;
	const tagName = element.tagName.toLowerCase();
	const nativeImage = tagName === "img" || tagName === "area";
	if (!nativeImage && element.getAttribute("role")?.trim().split(/\s+/)[0] !== "img") return null;
	return nativeImage && element.getAttribute("alt")?.trim() || element.getAttribute("title")?.trim() || "";
}
function referencedText(element, attribute, withheld = "", skip = []) {
	const ids = getAriaReferenceIds(element, attribute);
	if (!ids.length) return "";
	return textOfReferences(idScope(element), ids, withheld, skip);
}
function textOfReferences(scope, ids, withheld, skip) {
	return ids.filter((id) => !skip.includes(id)).map((id) => scope.getElementById(id)).filter((referenced) => !!referenced && !closestAcrossShadow(referenced, isUnreadable) && !isHiddenFromContext(referenced, withheld) && !isUnrendered(referenced)).map((referenced) => textWithin(referenced, void 0, withheld, void 0, false).trim()).filter((text) => text).join(" ");
}
function isUnrendered(element, judgeOpacity = true) {
	return !!closestAcrossShadow(element, "[hidden]") || !isVisible(element, judgeOpacity);
}
const ARIA_ROLES = /* @__PURE__ */ new Set([
	"alert",
	"alertdialog",
	"application",
	"article",
	"banner",
	"blockquote",
	"button",
	"caption",
	"cell",
	"checkbox",
	"code",
	"columnheader",
	"combobox",
	"comment",
	"complementary",
	"contentinfo",
	"definition",
	"deletion",
	"dialog",
	"directory",
	"document",
	"emphasis",
	"feed",
	"figure",
	"form",
	"generic",
	"grid",
	"gridcell",
	"group",
	"heading",
	"image",
	"img",
	"insertion",
	"link",
	"list",
	"listbox",
	"listitem",
	"log",
	"main",
	"mark",
	"marquee",
	"math",
	"menu",
	"menubar",
	"menuitem",
	"menuitemcheckbox",
	"menuitemradio",
	"meter",
	"navigation",
	"none",
	"note",
	"option",
	"paragraph",
	"presentation",
	"progressbar",
	"radio",
	"radiogroup",
	"region",
	"row",
	"rowgroup",
	"rowheader",
	"scrollbar",
	"search",
	"searchbox",
	"sectionfooter",
	"sectionheader",
	"separator",
	"slider",
	"spinbutton",
	"status",
	"strong",
	"subscript",
	"suggestion",
	"superscript",
	"switch",
	"tab",
	"table",
	"tablist",
	"tabpanel",
	"term",
	"textbox",
	"time",
	"timer",
	"toolbar",
	"tooltip",
	"tree",
	"treegrid",
	"treeitem"
]);
const IMPLICIT_ROLES_BY_TAG = {
	article: "article",
	aside: "complementary",
	blockquote: "blockquote",
	button: "button",
	caption: "caption",
	dd: "definition",
	details: "group",
	dialog: "dialog",
	dl: "list",
	dt: "term",
	fieldset: "group",
	figure: "figure",
	form: "form",
	h1: "heading",
	h2: "heading",
	h3: "heading",
	h4: "heading",
	h5: "heading",
	h6: "heading",
	hr: "separator",
	li: "listitem",
	main: "main",
	menu: "list",
	meter: "meter",
	nav: "navigation",
	ol: "list",
	optgroup: "group",
	option: "option",
	output: "status",
	p: "paragraph",
	progress: "progressbar",
	search: "search",
	section: "region",
	summary: "button",
	table: "table",
	tbody: "rowgroup",
	td: "cell",
	textarea: "textbox",
	tfoot: "rowgroup",
	thead: "rowgroup",
	tr: "row",
	ul: "list"
};
const INPUT_ROLES_BY_TYPE = {
	button: "button",
	checkbox: "checkbox",
	email: "textbox",
	file: "button",
	image: "button",
	number: "spinbutton",
	password: "textbox",
	radio: "radio",
	range: "slider",
	reset: "button",
	search: "searchbox",
	submit: "button",
	tel: "textbox",
	text: "textbox",
	url: "textbox"
};
const SUGGESTING_INPUT_TYPES = /* @__PURE__ */ new Set([
	"text",
	"search",
	"url",
	"tel",
	"email"
]);
const ROLELESS_INPUT_TYPES = /* @__PURE__ */ new Set(["hidden", "color"]);
const NAME_FROM_CONTENTS = /* @__PURE__ */ new Set([
	"alert",
	"button",
	"caption",
	"cell",
	"checkbox",
	"columnheader",
	"definition",
	"gridcell",
	"heading",
	"link",
	"listitem",
	"menuitem",
	"menuitemcheckbox",
	"menuitemradio",
	"option",
	"radio",
	"row",
	"rowheader",
	"status",
	"switch",
	"tab",
	"term",
	"tooltip",
	"treeitem"
]);
const TERMINAL_ROLES = /* @__PURE__ */ new Set([
	"button",
	"checkbox",
	"img",
	"link",
	"menuitem",
	"menuitemcheckbox",
	"menuitemradio",
	"meter",
	"option",
	"progressbar",
	"radio",
	"searchbox",
	"separator",
	"slider",
	"spinbutton",
	"switch",
	"tab",
	"textbox"
]);
const TEXT_ENTRY_ROLES = /* @__PURE__ */ new Set([
	"textbox",
	"searchbox",
	"combobox"
]);
const PRESENTATIONAL_ROLES = /* @__PURE__ */ new Set(["presentation", "none"]);
const WRITABLE_ROLES = /* @__PURE__ */ new Set([
	"textbox",
	"searchbox",
	"combobox",
	"listbox",
	"checkbox",
	"radio",
	"radiogroup",
	"switch",
	"slider",
	"spinbutton"
]);
const MESSAGE_ROLES = /* @__PURE__ */ new Set(["alert", "status"]);
const CONTENT_ROLES = /* @__PURE__ */ new Set([
	"text",
	"heading",
	"cell",
	"gridcell",
	"row",
	"rowheader",
	"columnheader",
	"listitem",
	"caption",
	"note",
	"tooltip",
	"term",
	"definition",
	"paragraph",
	"blockquote",
	"status",
	"alert",
	"log",
	"marquee",
	"option"
]);
const DEFAULT_OPTIONS = {
	root: "",
	excludeSelectors: [],
	excludeTypes: [],
	depth: Infinity,
	annotatedOnly: false
};
function withCallOptions(application, call) {
	const effective = {
		...application,
		...definedOnly(call)
	};
	if (call?.excludeSelectors) effective.excludeSelectors = [...application?.excludeSelectors ?? [], ...call.excludeSelectors];
	if (call?.excludeTypes) effective.excludeTypes = [...application?.excludeTypes ?? [], ...call.excludeTypes];
	return effective;
}
function resolveSnapshotOptions(options) {
	return {
		...DEFAULT_OPTIONS,
		...definedOnly(options)
	};
}
function definedOnly(options) {
	return Object.fromEntries(Object.entries(options ?? {}).filter(([, value]) => value !== void 0));
}
function accessibleName(element, role, withheld = "", redacted = false) {
	const referenced = referencedText(element, "aria-labelledby", withheld);
	if (referenced) return truncate(referenced, 100);
	const label = element.getAttribute("aria-label");
	if (label?.trim()) return truncate(label, 100);
	const native = nativeName(element, withheld);
	if (native?.trim()) return truncate(native, 100);
	if (redacted) return inputType(element) === "image" ? "Submit" : "";
	if (role && NAME_FROM_CONTENTS.has(role)) {
		const text = truncate(accessibleText(element, void 0, MESSAGE_ROLES.has(role) ? withheld ? `${withheld}, ${ACTION_SELECTOR}` : ACTION_SELECTOR : withheld), 100);
		if (text) return text;
	}
	const title = element.getAttribute("title");
	if (title?.trim()) return truncate(title, 100);
	if (inputType(element) === "image") return "Submit";
	const placeholder = element.getAttribute("aria-placeholder") || element.getAttribute("placeholder");
	if (placeholder?.trim()) return truncate(placeholder, 100);
	return "";
}
function nativeName(element, withheld) {
	const tagName = element.tagName.toLowerCase();
	if (tagName === "img" || tagName === "area") return element.getAttribute("alt");
	if (tagName === "fieldset") return scopedText(element, "legend", withheld);
	if (tagName === "table") return scopedText(element, "caption", withheld);
	if (tagName === "figure") return scopedText(element, "figcaption", withheld);
	if (LABELABLE_TAGS.has(tagName)) return labelText(element, withheld) || inputCaption(element);
	return null;
}
function inputType(element) {
	return element.tagName.toLowerCase() === "input" ? element.type : null;
}
function inputCaption(element) {
	const type = inputType(element);
	const value = element.getAttribute("value");
	switch (type) {
		case "submit": return value ?? "Submit";
		case "reset": return value ?? "Reset";
		case "button": return value;
		case "image": return element.getAttribute("alt")?.trim() || value;
		default: return null;
	}
}
function scopedText(element, selector, withheld) {
	const child = element.querySelector(`:scope > ${selector}`);
	return child && readableNameSource(child, element, withheld) ? accessibleText(child, void 0, withheld) : null;
}
function readableNameSource(source, named, withheld) {
	return !isHiddenFromContext(source, withheld) && !source.closest("[contenteditable]:not([contenteditable=\"false\" i])") && !isUnrendered(source, false) && !source.hasAttribute("data-clr-context-redact") && !isRedactedWithin(source, named);
}
function labelText(control, withheld) {
	const texts = Array.from(control.labels ?? []).filter((label) => readableNameSource(label, control, withheld)).map((label) => accessibleText(label, control, withheld)).filter((text) => !!text);
	return texts.length ? texts.join(" ") : null;
}
const FLAG_ATTRIBUTES = [
	"disabled",
	"readonly",
	"required",
	"modal",
	"multiselectable",
	"busy"
];
const TRISTATE_ATTRIBUTES = [
	"expanded",
	"selected",
	"checked",
	"pressed"
];
const ENUM_ATTRIBUTES = [
	{
		attribute: "aria-sort",
		key: "sort",
		values: [
			"ascending",
			"descending",
			"other"
		],
		other: null
	},
	{
		attribute: "aria-current",
		key: "current",
		values: [
			"page",
			"step",
			"location",
			"date",
			"time",
			"true"
		],
		other: "true"
	},
	{
		attribute: "aria-live",
		key: "live",
		values: ["polite", "assertive"],
		other: null
	},
	{
		attribute: "aria-haspopup",
		key: "haspopup",
		values: [
			"true",
			"menu",
			"listbox",
			"tree",
			"grid",
			"dialog"
		],
		other: "true"
	},
	{
		attribute: "aria-invalid",
		key: "invalid",
		values: ["grammar", "spelling"],
		other: "true"
	},
	{
		attribute: "aria-orientation",
		key: "orientation",
		values: ["horizontal", "vertical"],
		other: null
	}
];
const NUMBER_ATTRIBUTES = [
	"level",
	"posinset",
	"setsize"
];
const TEXT_ATTRIBUTES = ["roledescription", "keyshortcuts"];
const REDACTED_INPUT_TYPES = /* @__PURE__ */ new Set(["password", "file"]);
const REDACTED_AUTOCOMPLETE_TOKENS = /* @__PURE__ */ new Set([
	"current-password",
	"new-password",
	"one-time-code",
	"cc-number",
	"cc-exp",
	"cc-exp-month",
	"cc-exp-year",
	"cc-csc",
	"cc-name",
	"cc-given-name",
	"cc-additional-name",
	"cc-family-name",
	"cc-type"
]);
const VALUELESS_INPUT_TYPES = /* @__PURE__ */ new Set([
	"button",
	"submit",
	"reset",
	"image",
	"hidden"
]);
const VALUE_STATE_KEYS = [
	"value",
	"selected",
	"checked",
	"pressed"
];
const REDACTED_STATE_KEYS = /* @__PURE__ */ new Set([
	...FLAG_ATTRIBUTES,
	...ENUM_ATTRIBUTES.map(({ key }) => key),
	...NUMBER_ATTRIBUTES,
	"expanded",
	"open",
	"min",
	"max",
	"step",
	"pattern",
	"maxlength",
	"focused",
	"loading",
	"crossOrigin",
	"redacted"
]);
function mapTree(nodes, reshape) {
	const result = [];
	const pending = [[nodes, result]];
	for (let next = pending.pop(); next; next = pending.pop()) {
		const [from, into] = next;
		for (const node of from) {
			const kept = reshape(node);
			if (kept?.children?.length) {
				const children = [];
				pending.push([kept.children, children]);
				into.push({
					...kept,
					children
				});
			} else if (kept) into.push(kept);
		}
	}
	return result;
}
function ariaEnumValue(element, attribute) {
	const definition = ENUM_ATTRIBUTES.find((candidate) => candidate.attribute === attribute);
	const raw = element.getAttribute(attribute)?.trim().toLowerCase();
	if (!definition || !raw || raw === "false") return null;
	return definition.values.includes(raw) ? raw : definition.other;
}
function ariaState(element, insideRedactedRegion, excludeSelector = "") {
	const state = {};
	for (const key of TRISTATE_ATTRIBUTES) {
		const raw = element.getAttribute(`aria-${key}`);
		if (raw === "true" || raw === "false") state[key] = raw === "true";
		else if (raw === "mixed") state[key] = "mixed";
	}
	for (const key of FLAG_ATTRIBUTES) if (element.getAttribute(`aria-${key}`) === "true") state[key] = true;
	for (const { attribute, key } of ENUM_ATTRIBUTES) {
		const value = ariaEnumValue(element, attribute);
		if (value !== null) state[key] = key === "invalid" && value === "true" ? true : value;
	}
	for (const attribute of NUMBER_ATTRIBUTES) {
		const value = numberAttribute(element, `aria-${attribute}`);
		if (value !== void 0) state[attribute] = value;
	}
	for (const attribute of TEXT_ATTRIBUTES) {
		const value = element.getAttribute(`aria-${attribute}`)?.trim();
		if (value) state[attribute] = truncate(value, 100);
	}
	const errorIds = state.invalid ? getAriaReferenceIds(element, "aria-errormessage") : [];
	const description = truncate(referencedText(element, "aria-describedby", excludeSelector, errorIds) || element.getAttribute("aria-description")?.trim() || "", 100);
	if (description) state.description = description;
	const error = errorIds.length ? truncate(referencedText(element, "aria-errormessage", excludeSelector), 100) : "";
	if (error) state.error = error;
	assignNativeState(element, state);
	assignValueState(element, state, insideRedactedRegion, excludeSelector);
	return state;
}
function assignNativeState(element, state) {
	const tagName = element.tagName.toLowerCase();
	if ((tagName === "details" || tagName === "dialog") && element.hasAttribute("open")) state.open = true;
	if ("disabled" in element && (element.disabled || element.matches(":disabled"))) state.disabled = true;
	if ("required" in element && element.required) state.required = true;
	for (const attribute of [
		"min",
		"max",
		"step"
	]) {
		const value = numberAttribute(element, attribute);
		if (value !== void 0) state[attribute] = value;
	}
	const pattern = element.getAttribute("pattern");
	if (pattern) state.pattern = truncate(pattern, 100);
	const maxLength = numberAttribute(element, "maxlength");
	if (maxLength !== void 0) state.maxlength = maxLength;
	const href = withoutQueryAndFragment(element.getAttribute("href") ?? "");
	if (href) state.href = truncate(href, 100);
}
function assignValueState(element, state, insideRedactedRegion, excludeSelector) {
	if (isRedacted(element, insideRedactedRegion)) {
		state.redacted = true;
		return;
	}
	const valueText = element.getAttribute("aria-valuetext")?.trim();
	if (valueText) {
		state.value = truncate(valueText, 100);
		return;
	}
	const ariaValue = numberAttribute(element, "aria-valuenow");
	if (ariaValue !== void 0) {
		state.value = ariaValue;
		return;
	}
	const tagName = element.tagName.toLowerCase();
	if (tagName === "progress" || tagName === "meter") {
		if (tagName === "meter" || element.hasAttribute("value")) state.value = element.value;
		return;
	}
	if (tagName === "input") {
		const input = element;
		const type = input.type;
		if (type === "checkbox" || type === "radio") {
			state.checked = type === "checkbox" && input.indeterminate ? "mixed" : input.checked;
			return;
		}
		if (type === "number" || type === "range") state.value = Number.isNaN(input.valueAsNumber) ? null : input.valueAsNumber;
		else if (!VALUELESS_INPUT_TYPES.has(type)) state.value = truncate(input.value, 100);
		return;
	}
	if (tagName === "textarea") {
		state.value = truncate(element.value, 100);
		return;
	}
	if (isContentEditable(element)) {
		state.value = truncate(accessibleText(element, void 0, excludeSelector), 100);
		return;
	}
	if (tagName === "select") {
		const chosen = Array.from(element.selectedOptions).filter((option) => !isHiddenFromContext(option, excludeSelector) && !isRedactedWithin(option, element)).map((option) => truncate(option.label, 100));
		if (element.multiple) state.value = chosen;
		else if (chosen.length) state.value = chosen[0];
	}
}
function isRedacted(element, insideRedactedRegion) {
	if (insideRedactedRegion || element.hasAttribute("clrpassword")) return true;
	const type = element.getAttribute("type")?.toLowerCase();
	if (type && REDACTED_INPUT_TYPES.has(type)) return true;
	const autocomplete = element.getAttribute("autocomplete")?.toLowerCase().trim();
	if (!autocomplete) return false;
	return autocomplete.split(/\s+/).some((token) => REDACTED_AUTOCOMPLETE_TOKENS.has(token));
}
function numberAttribute(element, attribute) {
	const raw = element.getAttribute(attribute);
	if (raw === null || raw.trim() === "") return;
	const value = Number(raw);
	return Number.isFinite(value) ? value : void 0;
}
const OUTPUT_VALUE_ROLES = /* @__PURE__ */ new Set(["progressbar", "meter"]);
function isContentEditable(element) {
	const editable = element.getAttribute("contenteditable");
	return editable !== null && editable.trim().toLowerCase() !== "false";
}
VALUE_STATE_KEYS.filter((key) => key !== "value");
function withoutOwnStateKeys(node, keys) {
	let result = node;
	const state = node.state;
	if (state && keys.some((key) => key in state)) {
		const kept = { ...state };
		for (const key of keys) delete kept[key];
		result = { ...result };
		if (Object.keys(kept).length) result.state = kept;
		else delete result.state;
	}
	return result;
}
function redactNode(node) {
	const reduced = withoutContentLabels(mapTree([node], withRedactedState)[0]);
	return {
		...reduced,
		state: {
			...reduced.state,
			redacted: true
		}
	};
}
function withRedactedState(node) {
	return withoutOwnStateKeys(node, Object.keys(node.state ?? {}).filter((key) => !REDACTED_STATE_KEYS.has(key) && !(key === "value" && OUTPUT_VALUE_ROLES.has(node.type))));
}
function withoutContentLabels(node) {
	return mapTree([node], withoutOwnContentLabel)[0];
}
function withoutOwnContentLabel(node) {
	if (!CONTENT_ROLES.has(node.type)) return node;
	const result = { ...node };
	delete result.label;
	return result;
}
function jsonSafe(value) {
	if (typeof value === "string") return truncate(value, 100);
	if (value === null || typeof value === "number" || typeof value === "boolean") return value;
	if (typeof value !== "object") return;
	if (Array.isArray(value)) return value.map(jsonSafe).filter((item) => item !== void 0);
	if (!isPlainObject(value)) return;
	const result = {};
	for (const [key, entry] of Object.entries(value)) {
		const serializable = jsonSafe(entry);
		if (serializable !== void 0) defineOwn(result, key, serializable);
	}
	return result;
}
function isPlainObject(value) {
	const prototype = Object.getPrototypeOf(value);
	return prototype === null || Object.getPrototypeOf(prototype) === null;
}
function defineOwn(target, key, value) {
	Object.defineProperty(target, key, {
		value,
		enumerable: true,
		writable: true,
		configurable: true
	});
}
function readAnnotation(read) {
	if (!read) return null;
	let context;
	try {
		context = read();
	} catch {
		return null;
	}
	return context ?? null;
}
function mergeElementContext(base, element, annotation) {
	if (!annotation) return base;
	let own;
	try {
		own = publishedParts(annotation);
	} catch (error) {
		if (isDevMode()) console.warn(`The context of <${element.tagName.toLowerCase()}> could not be read and was left out of the snapshot.`, error);
		return base;
	}
	const merged = {
		...base,
		state: {
			...base.state,
			...own.state
		}
	};
	if (own.type) merged.type = own.type;
	if (own.element) merged.element = own.element;
	if (own.label !== void 0) merged.label = own.label;
	if (own.children) merged.children = own.children;
	return merged;
}
function publishedParts(value) {
	if (!value || typeof value !== "object") return {};
	const source = value;
	const ownState = {};
	const parts = { state: ownState };
	if (typeof source["type"] === "string" && source["type"]) parts.type = source["type"];
	if (typeof source["element"] === "string" && source["element"]) parts.element = source["element"];
	if (typeof source["label"] === "string") parts.label = truncate(source["label"], 100);
	const state = source["state"];
	if (state && typeof state === "object" && !Array.isArray(state)) for (const [key, entry] of Object.entries(state)) {
		const safe = jsonSafe(entry);
		if (safe !== void 0) defineOwn(ownState, key, safe);
	}
	if (Array.isArray(source["children"])) parts.children = source["children"].map((child) => publishedParts(child));
	return parts;
}
function resolveRole(element) {
	const explicit = element.getAttribute("role")?.toLowerCase().split(/\s+/).find(isAriaRole);
	if (explicit && (TEXT_ENTRY_ROLES.has(explicit) || !isContentEditable(element))) return explicit === "directory" ? "list" : explicit;
	return implicitRole(element);
}
function isAriaRole(token) {
	return ARIA_ROLES.has(token) || /^(doc|graphics)-[a-z]{1,24}$/.test(token);
}
function roleCandidateSelector(roles) {
	if (!roles.size) return "";
	const selectors = /* @__PURE__ */ new Set(["[role]"]);
	for (const [tagName, role] of Object.entries(IMPLICIT_ROLES_BY_TAG)) if (roles.has(role)) selectors.add(tagName);
	const anyOf = (...candidates) => candidates.some((role) => roles.has(role));
	if (anyOf("textbox")) selectors.add("[contenteditable]");
	if (anyOf(...Object.values(INPUT_ROLES_BY_TYPE))) selectors.add("input");
	if (anyOf("combobox", "listbox")) selectors.add("select");
	if (anyOf("combobox")) selectors.add("input[list]");
	if (anyOf("link")) selectors.add("a[href]").add("area[href]");
	if (anyOf("img", "presentation")) selectors.add("img");
	if (anyOf("columnheader", "rowheader")) selectors.add("th");
	if (anyOf("banner", "sectionheader")) selectors.add("header");
	if (anyOf("contentinfo", "sectionfooter")) selectors.add("footer");
	return Array.from(selectors).join(", ");
}
function implicitRole(element) {
	const tagName = element.tagName.toLowerCase();
	if (isContentEditable(element)) return "textbox";
	switch (tagName) {
		case "input": return inputRole(element);
		case "select": return element.multiple || element.size > 1 ? "listbox" : "combobox";
		case "a":
		case "area": return element.hasAttribute("href") ? "link" : null;
		case "img": return element.getAttribute("alt") === "" ? "presentation" : "img";
		case "section":
		case "form": return hasNameAttribute(element) ? ownEntry(IMPLICIT_ROLES_BY_TAG, tagName) ?? null : null;
		case "aside": return hasNameAttribute(element) || !closestAncestor(element, "article, aside, nav, section") ? "complementary" : null;
		case "th": {
			const scope = element.getAttribute("scope")?.toLowerCase() ?? "";
			return scope === "row" || scope === "rowgroup" ? "rowheader" : "columnheader";
		}
		case "header": return closestAncestor(element, "article, aside, main, nav, section") ? "sectionheader" : "banner";
		case "footer": return closestAncestor(element, "article, aside, main, nav, section") ? "sectionfooter" : "contentinfo";
		default: return ownEntry(IMPLICIT_ROLES_BY_TAG, tagName) ?? null;
	}
}
function inputRole(input) {
	const type = input.type;
	if (ROLELESS_INPUT_TYPES.has(type)) return null;
	if (input.hasAttribute("list") && SUGGESTING_INPUT_TYPES.has(type)) return "combobox";
	return ownEntry(INPUT_ROLES_BY_TYPE, type) ?? "textbox";
}
function hasNameAttribute(element) {
	return !!element.getAttribute("aria-label")?.trim() || !!element.getAttribute("aria-labelledby")?.trim() || !!element.getAttribute("title")?.trim();
}
function closestAncestor(element, selector) {
	const parent = parentAcrossShadow(element);
	return parent ? closestAcrossShadow(parent, selector) : null;
}
function ownEntry(table, key) {
	return Object.hasOwn(table, key) ? table[key] : void 0;
}
const EMPTY_CONTAINER_ROLES = /* @__PURE__ */ new Set([
	"group",
	"region",
	"generic"
]);
const MAX_ELEMENTS_VISITED = 25e3;
function collectContextTreeWithin(root, options, annotations) {
	const excludeTypes = new Set(options.excludeTypes);
	const walk = {
		options,
		annotations,
		excludeTypes,
		excludeRoleCandidates: roleCandidateSelector(excludeTypes),
		excludeSelector: options.excludeSelectors.join(", "),
		shadowRoots: hasOpenShadowRoots(root),
		referencedIds: /* @__PURE__ */ new Map(),
		truncated: false,
		redactedDepth: 0,
		textDepth: 0,
		depth: 0,
		visited: 0,
		focused: focusedElement(root)
	};
	const view = viewScope(root, walk);
	return {
		components: run(describeScope(root, options.annotatedOnly ? annotatedScope(root, view, walk) : view, walk)),
		truncated: walk.truncated
	};
}
function focusedElement(root) {
	let focused = (root.nodeType === Node.DOCUMENT_NODE ? root : root.ownerDocument).activeElement;
	while (focused?.shadowRoot?.activeElement) focused = focused.shadowRoot.activeElement;
	const activeId = focused?.getAttribute("aria-activedescendant")?.trim();
	const scope = focused?.getRootNode();
	return activeId && scope?.getElementById(activeId) || focused;
}
function isHiddenFromEngine(element, excludeSelector = "") {
	return isHiddenFromContext(element, excludeSelector) || !isVisible(element);
}
function viewScope(root, { options, excludeSelector, excludeTypes }) {
	if (!options.root) return null;
	const element = inRenderedOrder(queryRendered(root, options.root)).find((candidate) => !isHiddenFromEngine(candidate, excludeSelector) && !hasExcludedRole(candidate, excludeTypes));
	return element ? [element] : [];
}
function annotatedScope(root, view, { annotations, excludeSelector, excludeTypes }) {
	const scopes = view ?? [root];
	const candidates = Array.from(annotations.keys()).filter((element) => readAnnotation(annotations.get(element)) !== null && scopes.some((scope) => isWithin(scope, element)) && !isHiddenFromEngine(element, excludeSelector) && !hasExcludedRole(element, excludeTypes));
	return candidates.filter((element) => !candidates.some((other) => other !== element && containsAcrossShadow(other, element))).sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1);
}
function isWithin(scope, element) {
	return scope.nodeType === Node.DOCUMENT_NODE ? element.ownerDocument === scope : containsAcrossShadow(scope, element);
}
function hasExcludedRole(element, excludedRoles) {
	if (!excludedRoles.size) return false;
	for (let current = element; current; current = parentAcrossShadow(current)) {
		const role = resolveRole(current);
		if (role && excludedRoles.has(role)) return true;
	}
	return false;
}
function* describeScope(root, roots, walk) {
	if (!roots) return yield* withinRedactedAncestry(root, walk, describeChildren(root, walk, null));
	const nodes = [];
	for (const element of roots) nodes.push(...yield* withinRedactedAncestry(element, walk, describeElement(element, walk, null)));
	return nodes;
}
function withinRedactedAncestry(node, walk, step) {
	const ancestor = node.nodeType === Node.ELEMENT_NODE ? parentAcrossShadow(node) : node.host ?? null;
	return within(walk, !!ancestor && !!closestAcrossShadow(ancestor, `[data-clr-context-redact]`) ? ["redactedDepth"] : [], step);
}
function* descend(step) {
	return yield step;
}
function run(step) {
	const stack = [step];
	let value;
	let error = null;
	while (stack.length) {
		const top = stack[stack.length - 1];
		let next;
		try {
			next = error ? top.throw(error.thrown) : top.next(value);
			error = null;
		} catch (thrown) {
			stack.pop();
			error = { thrown };
			continue;
		}
		if (next.done === true) {
			stack.pop();
			value = next.value;
		} else {
			stack.push(next.value);
			value = void 0;
		}
	}
	if (error) throw error.thrown;
	return value;
}
function* within(walk, counters, step) {
	for (const counter of counters) walk[counter]++;
	try {
		return yield* descend(step);
	} finally {
		for (const counter of counters) walk[counter]--;
	}
}
function collectReferencedIds(root, walk) {
	const ids = {
		describedBy: /* @__PURE__ */ new Set(),
		labels: /* @__PURE__ */ new Set()
	};
	const collect = (attribute, into, reports) => {
		for (const element of Array.from(root.querySelectorAll(`[${attribute}]`))) {
			if (isHiddenFromEngine(element, walk.excludeSelector) || !reports(element)) continue;
			for (const id of getAriaReferenceIds(element, attribute)) into.add(id);
		}
	};
	const describes = (element) => !!resolveRole(element) || isCustomElementTag(element);
	collect("aria-describedby", ids.describedBy, describes);
	collect("aria-errormessage", ids.describedBy, (element) => describes(element) && ariaEnumValue(element, "aria-invalid") !== null);
	collect("aria-labelledby", ids.labels, () => true);
	return ids;
}
function referencedIds(element, walk) {
	const scope = idScope(element);
	let ids = walk.referencedIds.get(scope);
	if (!ids) {
		ids = collectReferencedIds(scope, walk);
		walk.referencedIds.set(scope, ids);
	}
	return ids;
}
function isDescription(element, walk) {
	return !!element.id && referencedIds(element, walk).describedBy.has(element.id);
}
function isLabel(element, walk) {
	return !!element.id && referencedIds(element, walk).labels.has(element.id);
}
function isCustomElementTag(element) {
	return element.tagName.includes("-");
}
function* describeElement(element, walk, owner) {
	if (walk.visited >= MAX_ELEMENTS_VISITED) {
		walk.truncated = true;
		return [];
	}
	if (shouldSkipSubtree(element, walk)) return [];
	walk.visited++;
	const counters = [];
	if (element.hasAttribute("data-clr-context-redact")) counters.push("redactedDepth");
	if (isDescription(element, walk)) counters.push("textDepth");
	return yield* within(walk, counters, describeVisible(element, walk, owner));
}
function* describeVisible(element, walk, owner) {
	const role = resolveRole(element);
	if (role && walk.excludeTypes.has(role)) return [];
	const tagName = element.tagName.toLowerCase();
	if (tagName === "iframe") return yield* descend(describeFrame(element, walk));
	if (role && PRESENTATIONAL_ROLES.has(role)) return yield* descend(describeChildren(element, walk, owner));
	const isCustomElement = isCustomElementTag(element);
	const redacted = walk.redactedDepth > 0;
	const label = accessibleName(element, role, walk.excludeSelector, redacted);
	if (!role && !label && isCustomElement) {
		const parts = yield* descend(describeAnonymousCustomElement(element, tagName, walk));
		if (parts) return parts;
	} else if ((!role || role === "paragraph") && !label && !annotationOf(element, walk)) return yield* descend(isTextBlock(element, walk) ? describeTextBlock(element, walk, owner, role === "paragraph" ? role : "text") : describeChildren(element, walk, owner));
	const fallbackLabel = !role && !label && isCustomElement && !redacted ? truncate(accessibleText(element, void 0, walk.excludeSelector, (child) => isExcludedRole(child, walk)), 100) : label;
	const node = { type: role ?? "generic" };
	const attribution = isCustomElement ? tagName : owner?.tagName.toLowerCase();
	if (attribution) node.element = attribution;
	if (fallbackLabel) node.label = fallbackLabel;
	const state = ariaState(element, redacted, walk.excludeSelector);
	const title = element.getAttribute("title")?.trim();
	if (title && !redacted && !state["description"] && title !== label) state["description"] = truncate(title, 100);
	if (element === walk.focused) state["focused"] = true;
	if (Object.keys(state).length) node.state = state;
	if (!(!!role && TERMINAL_ROLES.has(role))) {
		const counters = [];
		if (role && NAME_FROM_CONTENTS.has(role)) counters.push("textDepth");
		const children = yield* within(walk, counters, describeNested(element, walk, null, role && WRITABLE_ROLES.has(role) || !role && !label ? void 0 : { label }));
		if (children.length) node.children = children;
	}
	const described = finish(node, element, walk);
	if (!described) return [];
	return [described];
}
function* describeAnonymousCustomElement(element, tagName, walk) {
	const rendered = yield* descend(describeChildren(element, walk, element));
	const annotated = !rendered.length || !holdsExcludedRole(element, walk, true);
	if (rendered.length === 1) {
		const only = rendered[0];
		if (only.type === "text" && !only.children && !only.state) return listOf(finish({
			type: "generic",
			element: tagName,
			label: only.label
		}, element, walk, { annotated }));
		return listOf(finish(only, element, walk, { annotated }));
	}
	if (rendered.length > 1) return listOf(finish({
		type: "generic",
		element: tagName,
		children: rendered
	}, element, walk, { annotated }));
	if (holdsExcludedRole(element, walk)) return [];
	if (!annotationOf(element, walk) && !accessibleText(element, void 0, walk.excludeSelector).trim()) return [];
	return null;
}
function isTextBlock(element, walk) {
	if (walk.excludeTypes.has("text") || walk.textDepth > 0 || walk.redactedDepth > 0) return false;
	if (NAMING_TAGS.has(element.tagName.toLowerCase()) || isLabel(element, walk)) return false;
	return renderedChildNodes(element).some((node) => node.nodeType === Node.TEXT_NODE && !!node.textContent?.trim()) && !isVisuallyHidden(element);
}
function* describeTextBlock(element, walk, owner, type) {
	const node = { type };
	if (owner) node.element = owner.tagName.toLowerCase();
	const label = truncate(accessibleText(element, void 0, walk.excludeSelector, (child) => isExcludedRole(child, walk)), 100);
	if (label) node.label = label;
	const live = liveSetting(element);
	if (live) node.state = { live };
	const children = yield* within(walk, ["textDepth"], describeNested(element, walk, owner));
	if (children.length) node.children = children;
	return listOf(finish(node, element, walk));
}
function liveSetting(element) {
	const region = closestAcrossShadow(element, "[aria-live]");
	return region && (region === element || !resolveRole(region)) ? ariaEnumValue(region, "aria-live") : null;
}
function* describeFrame(frame, walk) {
	if (walk.excludeTypes.has("frame")) return [];
	const node = {
		type: "frame",
		element: frame.tagName.toLowerCase()
	};
	const state = {};
	const contents = frame.contentDocument;
	const roots = contents ? [contents.documentElement, contents.body].filter((root) => !!root) : [];
	const ignored = roots.some((root) => hidesFromContext(root, walk.excludeSelector));
	const redacted = walk.redactedDepth > 0 || roots.some((root) => root.hasAttribute("data-clr-context-redact"));
	const label = accessibleName(frame, null, walk.excludeSelector);
	if (label) node.label = label;
	const title = redacted || ignored ? "" : contents?.title ?? "";
	if (!label && title.trim()) state.title = truncate(title, 100);
	const location = contents ? contents.location.href : frame.getAttribute("src") ?? "";
	if (location && !location.startsWith("about:")) state.url = truncate(withoutQueryAndFragment(location), 100);
	if (contents === null) state.crossOrigin = true;
	else if (!contents.body) state.loading = true;
	else if (isStillNavigating(frame, contents)) state.loading = true;
	else if (ignored) {} else if (contents.body.isContentEditable) {
		node.type = "textbox";
		if (redacted) state.redacted = true;
		else state.value = truncate(accessibleText(contents.body, void 0, walk.excludeSelector), 100);
	} else {
		const children = yield* within(walk, redacted && walk.redactedDepth === 0 ? ["redactedDepth"] : [], describeNested(contents.body, walk, null));
		if (children.length) node.children = children;
	}
	if (Object.keys(state).length) node.state = state;
	return listOf(finish(node, frame, walk));
}
function isStillNavigating(frame, contents) {
	const src = frame.getAttribute("src");
	return contents.location.href === "about:blank" && !!src && !src.startsWith("about:") && !frame.hasAttribute("srcdoc");
}
function* describeNested(parent, walk, owner, looseText) {
	if (walk.depth + 1 >= walk.options.depth) return [];
	return yield* within(walk, ["depth"], describeChildren(parent, walk, owner, looseText));
}
function* describeChildren(parent, walk, owner, looseText) {
	const nodes = [];
	const withText = !!looseText && !walk.excludeTypes.has("text") && walk.textDepth === 0 && walk.redactedDepth === 0;
	const children = renderedChildNodes(parent).filter((node) => withText || node.nodeType === Node.ELEMENT_NODE);
	let text = "";
	for (const child of children) {
		if (child.nodeType === Node.TEXT_NODE) {
			text += child.textContent ?? "";
			continue;
		}
		if (child.nodeType !== Node.ELEMENT_NODE) continue;
		if (withText && isPhrasing(child, walk)) {
			text += phrasingText(child, walk);
			continue;
		}
		nodes.push(...describeLooseText(text, looseText));
		text = "";
		nodes.push(...yield* descend(describeElement(child, walk, owner)));
	}
	nodes.push(...describeLooseText(text, looseText));
	return nodes;
}
function isPhrasing(element, walk) {
	return PHRASING_TAGS.has(element.tagName.toLowerCase()) && !resolveRole(element) && !element.hasAttribute("title") && !element.hasAttribute("aria-live") && !element.hasAttribute("data-clr-context-redact") && !walk.annotations.has(element) && !isLabel(element, walk) && !element.matches(DESCRIBABLE_SELECTOR) && !hasRendered(element, DESCRIBABLE_SELECTOR);
}
function phrasingText(element, walk) {
	if (shouldSkipSubtree(element, walk) || isVisuallyHidden(element)) return "";
	return accessibleText(element, void 0, walk.excludeSelector, (child) => isExcludedRole(child, walk));
}
const MEANINGFUL_TEXT = /[\p{L}\p{N}]/u;
function describeLooseText(text, looseText) {
	if (!looseText || !MEANINGFUL_TEXT.test(text)) return [];
	const label = truncate(text, 100);
	if (label === looseText.label) return [];
	return [{
		type: "text",
		label
	}];
}
function finish(node, element, walk, { annotated = true } = {}) {
	const redacted = isRedacted(element, walk.redactedDepth > 0);
	let described = redacted || !annotated ? node : mergeElementContext(node, element, annotationOf(element, walk));
	if (walk.excludeTypes.has(described.type)) return null;
	if (described.children && described.children !== node.children) {
		const children = mapTree(described.children, (child) => walk.excludeTypes.has(child.type) ? null : child);
		described = {
			...described,
			children
		};
	}
	const unpruned = described !== node;
	if (redacted || described.state?.["redacted"] === true) described = redactNode(described);
	const pruned = pruneEmpty(described, unpruned);
	if (isEmptyContainer(pruned)) return null;
	return pruned;
}
function isEmptyContainer(node) {
	return EMPTY_CONTAINER_ROLES.has(node.type) && !node.label && !node.state && !node.children;
}
function annotationOf(element, walk) {
	return readAnnotation(walk.annotations.get(element));
}
function isExcludedRole(element, walk) {
	const role = walk.excludeTypes.size ? resolveRole(element) : null;
	return !!role && walk.excludeTypes.has(role);
}
function listOf(node) {
	return node ? [node] : [];
}
function holdsExcludedRole(element, walk, renderedOnly = false) {
	if (!walk.excludeRoleCandidates) return false;
	return (walk.shadowRoots ? queryRendered(element, walk.excludeRoleCandidates) : Array.from(element.querySelectorAll(walk.excludeRoleCandidates))).some((descendant) => {
		const role = resolveRole(descendant);
		return !!role && walk.excludeTypes.has(role) && !isLeftOutAnyway(descendant, walk.excludeSelector) && (!renderedOnly || isRenderedBy(descendant, element));
	});
}
function isRenderedBy(descendant, element) {
	let owner = parentAcrossShadow(descendant);
	while (owner && owner !== element && !isCustomElementTag(owner)) owner = parentAcrossShadow(owner);
	return owner === element;
}
function isLeftOutAnyway(element, excludeSelector) {
	return !!closestAcrossShadow(element, `[data-clr-context-ignore]`) || !!excludeSelector && !!closestAcrossShadow(element, excludeSelector);
}
function shouldSkipSubtree(element, walk) {
	if (SKIPPED_TAGS.has(element.tagName.toLowerCase())) return true;
	if (hidesFromContext(element, walk.excludeSelector)) return true;
	if (isDescription(element, walk) && !hasRendered(element, CONTROL_SELECTOR) && !resolveRole(element)) return true;
	return !isVisible(element);
}
function pruneEmpty(context, deep) {
	return deep ? mapTree([context], prunedNode)[0] : prunedNode(context);
}
function prunedNode(context) {
	const pruned = { type: context.type };
	if (context.element) pruned.element = context.element;
	if (context.label) pruned.label = context.label;
	if (context.state && Object.keys(context.state).length) pruned.state = context.state;
	if (context.children?.length) pruned.children = context.children;
	return pruned;
}
const CLR_PAGE_CONTEXT_SCHEMA = {
	$schema: "https://json-schema.org/draft/2020-12/schema",
	$id: "https://clarity.design/schemas/page-context-1.schema.json",
	title: "ClrPageContext",
	type: "object",
	required: [
		"schemaVersion",
		"title",
		"components",
		"collectedAt"
	],
	properties: {
		schemaVersion: { const: "1" },
		title: { type: "string" },
		url: { type: "string" },
		route: {
			type: "object",
			required: ["url", "path"],
			properties: {
				url: { type: "string" },
				path: { type: "string" },
				params: { $ref: "#/$defs/strings" }
			}
		},
		components: {
			type: "array",
			items: { $ref: "#/$defs/component" }
		},
		truncated: { type: "boolean" },
		collectedAt: { type: "string" }
	},
	$defs: {
		strings: {
			type: "object",
			additionalProperties: { type: "string" }
		},
		component: {
			type: "object",
			required: ["type"],
			properties: {
				type: { type: "string" },
				element: { type: "string" },
				label: { type: "string" },
				state: { type: "object" },
				children: {
					type: "array",
					items: { $ref: "#/$defs/component" }
				}
			}
		}
	}
};
var ClrContextService = class ClrContextService {
	constructor() {
		this.scope = inject(CLR_CONTEXT_SCOPE);
		this.platformId = inject(PLATFORM_ID);
		this.document = inject(DOCUMENT);
		this.router = inject(Router);
		this.annotations = /* @__PURE__ */ new Map();
	}
	publish(element, read) {
		const reader = () => read() ?? null;
		this.annotations.set(element, reader);
		return () => {
			if (this.annotations.get(element) === reader) this.annotations.delete(element);
		};
	}
	snapshot(scope) {
		const snapshot = {
			schemaVersion: "1",
			title: this.document.title,
			components: [],
			collectedAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		const route = this.routeContext();
		if (route) snapshot.route = route;
		if (isPlatformBrowser(this.platformId)) {
			snapshot.url = withoutQueryAndFragment(this.document.location.href);
			const resolved = resolveSnapshotOptions(withCallOptions(this.scope, scope));
			const tree = collectContextTreeWithin(this.document, resolved, this.annotations);
			snapshot.components = tree.components;
			if (tree.truncated) snapshot.truncated = true;
		} else snapshot.url = withoutQueryAndFragment(this.router.url);
		return snapshot;
	}
	routeContext() {
		if (this.router.config.length === 0) return;
		const pathSegments = [];
		const params = {};
		let route = this.router.routerState.snapshot.root;
		while (route) {
			if (route.routeConfig?.path) pathSegments.push(route.routeConfig.path);
			else if (route.routeConfig?.matcher) pathSegments.push(...route.url.map(() => "*"));
			Object.assign(params, route.params);
			route = route.firstChild;
		}
		const context = {
			url: withoutQueryAndFragment(this.router.url),
			path: pathSegments.join("/")
		};
		if (Object.keys(params).length) context.params = params;
		return context;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrContextService,
			deps: [],
			target: i0.ɵɵFactoryTarget.Injectable
		});
	}
	static {
		this.ɵprov = i0.ɵɵngDeclareInjectable({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrContextService,
			providedIn: "root"
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrContextService,
	decorators: [{
		type: Injectable,
		args: [{ providedIn: "root" }]
	}]
});
var ClrContext = class ClrContext {
	constructor() {
		this.clrContext = input.required(...ngDevMode ? [{ debugName: "clrContext" }] : /* istanbul ignore next */ []);
		this.host = inject(ElementRef);
		this.context = inject(ClrContextService);
		this.staticText = inject(new HostAttributeToken("clrContext"), { optional: true });
		this.unannotate = null;
	}
	ngOnInit() {
		if (this.staticText !== null) {
			if (isDevMode()) throw new Error("clrContext takes a property binding, such as [clrContext]=\"sectionContext\". Static text would be readable in the DOM, so it is ignored.");
			return;
		}
		const element = this.anchor();
		if (element) this.unannotate = this.context.publish(element, () => this.annotation());
	}
	ngOnDestroy() {
		this.unannotate?.();
	}
	annotation() {
		const bound = this.clrContext();
		const context = typeof bound === "function" ? bound() : bound;
		return context && typeof context === "object" ? context : null;
	}
	anchor() {
		const node = this.host.nativeElement;
		if (node.nodeType === Node.ELEMENT_NODE) return node;
		return node.parentElement;
	}
	static {
		this.ɵfac = i0.ɵɵngDeclareFactory({
			minVersion: "12.0.0",
			version: "22.3.2",
			ngImport: i0,
			type: ClrContext,
			deps: [],
			target: i0.ɵɵFactoryTarget.Directive
		});
	}
	static {
		this.ɵdir = i0.ɵɵngDeclareDirective({
			minVersion: "17.1.0",
			version: "22.3.2",
			type: ClrContext,
			isStandalone: true,
			selector: "[clrContext]",
			inputs: { clrContext: {
				classPropertyName: "clrContext",
				publicName: "clrContext",
				isSignal: true,
				isRequired: true,
				transformFunction: null
			} },
			ngImport: i0
		});
	}
};
i0.ɵɵngDeclareClassMetadata({
	minVersion: "12.0.0",
	version: "22.3.2",
	ngImport: i0,
	type: ClrContext,
	decorators: [{
		type: Directive,
		args: [{ selector: "[clrContext]" }]
	}],
	propDecorators: { clrContext: [{
		type: i0.Input,
		args: [{
			isSignal: true,
			alias: "clrContext",
			required: true
		}]
	}] }
});
export { CLR_PAGE_CONTEXT_SCHEMA, ClrContext, ClrContextIgnore, ClrContextRedact, ClrContextService, provideClrContext };

//# sourceMappingURL=clr-angular-experimental-ai.mjs.map