// Chromium restyles the whole editor far more slowly for every ::highlight()
// rule that can match, even when its highlight doesn't exist. styles.css gates
// each rule with a body class, dc-hl--<name>; this keeps those classes in step
// with the highlights actually registered in the document's window.
const PREFIXES = ["notion-style-comments-table", "nsc-html-"];
const CLASS_PREFIX = "dc-hl--";
const applied = new WeakMap<Document, Set<string>>();

export const highlightClass = (name: string): string => CLASS_PREFIX + name;

export const syncHighlightStyles = (doc: Document): void => {
	const registry = doc.defaultView?.CSS?.highlights;
	const body = doc.body;
	if (!registry || !body) return;
	const names = new Set<string>();
	for (const name of registry.keys()) {
		if (PREFIXES.some((prefix) => name.startsWith(prefix))) names.add(name);
	}
	const previous = applied.get(doc) ?? new Set<string>();
	for (const name of previous) if (!names.has(name)) body.removeClass(highlightClass(name));
	for (const name of names) if (!previous.has(name)) body.addClass(highlightClass(name));
	if (names.size === 0) applied.delete(doc);
	else applied.set(doc, names);
};
