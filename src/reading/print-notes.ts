import { App, Component, MarkdownPostProcessorContext, MarkdownRenderer } from "obsidian";
import { ParsedComment, TextRange } from "../format/types";
import { anchorRange, anchorStyle, parseComments } from "../format/parse";
import { isCodeComment, resolveCodeAnchor } from "../format/code-anchor";
import { wrapAnchor, wrapFirstMatch } from "./highlight";

export type PrintNotesDeps = {
	app: App;
	/** Owns the child components MarkdownRenderer attaches to rendered comment text. */
	component: Component;
	/** "Show comments in PDF export". */
	printComments: () => boolean;
	showResolved: () => boolean;
	/** Light-theme custom color overrides — export always prints in the light theme. */
	lightColors: () => Record<string, string>;
};

/**
 * Obsidian's "Export to PDF" renders the whole note into `div.print >
 * div.markdown-preview-view` in a hidden popup window, and runs post-processors
 * once over that container with `getSectionInfo()` returning null — so the
 * section-based highlightPostProcessor can't place anything there.
 */
const isPdfExport = (el: HTMLElement): boolean => el.parentElement?.classList.contains("print") ?? false;

/** The source range a comment's anchor covers, for code and prose comments alike. */
const commentRange = (text: string, c: ParsedComment): TextRange | null =>
	isCodeComment(c) ? resolveCodeAnchor(text, c) : anchorRange(c);

/**
 * PDF-export post-processor: highlights each comment's text and floats the
 * comment thread into a right margin column beside it (Word-style). No
 * numbers: each note sits level with its highlight and shares its color.
 * Returns a promise — export awaits post-processor promises before printing.
 */
export const printNotesPostProcessor = async (
	el: HTMLElement,
	ctx: MarkdownPostProcessorContext,
	deps: PrintNotesDeps,
): Promise<void> => {
	if (!isPdfExport(el) || !deps.printComments()) return;
	const file = deps.app.vault.getFileByPath(ctx.sourcePath);
	if (!file) return;
	const text = await deps.app.vault.cachedRead(file);
	useLightCustomColors(el, deps.lightColors());

	// Number comments in document order. An empty comment (a bare highlight) has
	// nothing to print, so it gets a highlight but no number.
	const ordered = parseComments(text)
		.map((c) => ({ c, range: commentRange(text, c) }))
		.filter((x): x is { c: ParsedComment; range: TextRange } => x.range !== null)
		.filter(({ c }) => deps.showResolved() || c.status !== "resolved")
		.sort((a, b) => a.range.from - b.range.from);

	const renders: Promise<void>[] = [];
	let unplaced: HTMLElement | null = null;
	for (const { c, range } of ordered) {
		const resolved = c.status === "resolved";
		const anchored = text.slice(range.from, range.to);
		// A code comment's lines each sit in their own text node; prose is one match.
		const needles = isCodeComment(c) ? anchored.split("\n").filter((l) => l.trim()) : [anchored];
		for (const needle of needles) {
			if (isCodeComment(c)) wrapFirstMatch(el, needle, c.id, resolved, null, c.color, anchorStyle(c));
			else wrapAnchor(el, needle, c.id, resolved, null, c.color, anchorStyle(c));
		}
		if (c.thread.length === 0) continue;

		const resolvedCls = resolved ? " is-resolved" : "";
		const spans = el.querySelectorAll<HTMLElement>(`.doc-comment-span[data-cid="${CSS.escape(c.id)}"]`);
		const last = spans[spans.length - 1];

		// The note floats into the right margin, starting on the highlight's line.
		// If the text couldn't be found (e.g. it spans formatting), list the thread
		// at the end with its quote so the export doesn't silently drop it.
		let note: HTMLElement;
		if (last) {
			const colorCls = c.color ? ` dc-color-${c.color}` : "";
			note = el.createDiv({ cls: `dc-print-note dc-print-note--margin${colorCls}${resolvedCls}` });
			note.dataset.cid = c.id;
			marginAnchor(last).insertAdjacentElement("beforebegin", note);
		} else {
			unplaced ??= el.createDiv({ cls: "dc-print-notes" });
			note = unplaced.createDiv({ cls: `dc-print-note${resolvedCls}` });
		}
		const body = note.createDiv({ cls: "dc-print-note__body" });
		if (c.quote && !last) body.createDiv({ cls: "dc-print-note__quote", text: `“${c.quote}”` });
		for (const entry of c.thread) {
			const textEl = body.createDiv({ cls: "dc-print-note__text" });
			renders.push(MarkdownRenderer.render(deps.app, entry.text, textEl, ctx.sourcePath, deps.component));
		}
	}
	// Reserve the margin column only when something floats into it.
	if (el.querySelector(".dc-print-note--margin")) el.classList.add("dc-print-has-notes");
	// Notes start as floats in the text flow (inserted right before each
	// highlight). Right before printing they're placed page by page.
	await Promise.all(renders);
	// Chromium lays the document out in pages when it switches to print media,
	// right before printing; that's when page breaks can be measured.
	const win = el.ownerDocument.defaultView;
	win?.matchMedia("print").addEventListener("change", (e) => {
		if (e.matches) placeNotesOnPages(el);
	});
};

/** Vertical space between stacked notes, px. */
const NOTE_GAP = 6;

/**
 * Put every margin note on the same page as its highlight, without moving
 * the text. As floats, a crowded run of notes stacked down past the bottom of
 * the page and the overflow went to the next page, away from its text (and
 * pulling a float up with a negative margin could slice it across a break).
 *
 * In print layout, Chromium already paginates and reports positions in one
 * continuous column, pages stacked with no gaps — so the page height is the
 * distance between two forced page breaks. Each note is then positioned
 * absolutely (out of the text flow, which therefore doesn't change): level
 * with its highlight, pushed below the note before it, and, where that would
 * run off the bottom of the page, pulled up within the page. If the print
 * layout isn't paginated, the floats are left as they are. Exported for tests.
 */
export const placeNotesOnPages = (root: HTMLElement): void => {
	const notes = Array.from(root.querySelectorAll<HTMLElement>(".dc-print-note--margin"));
	if (notes.length === 0) return;

	// Two forced page breaks after everything: the second starts one page below
	// the first, and both sit on page boundaries. They go inside the export's
	// `.print` container: Obsidian's print stylesheet hides every other child
	// of <body> (`body > :not(.print) { display: none }`), and a hidden probe
	// measured 0, which silently turned this placement off.
	const host = root.closest<HTMLElement>(".print") ?? root.parentElement ?? root;
	const probes = [host.createDiv({ cls: "dc-print-page-probe" }), host.createDiv({ cls: "dc-print-page-probe" })];
	const [boundary, next] = probes.map((p) => p.getBoundingClientRect().top) as [number, number];
	for (const p of probes) p.remove();
	const pageHeight = next - boundary;
	if (!(pageHeight > 100)) return;
	const pageTopOf = (y: number): number => boundary - Math.ceil((boundary - y) / pageHeight - 1e-6) * pageHeight;

	// Where each note belongs: its highlight's first line (or, for a note
	// placed before a block, that block).
	const anchors = notes.map((note) => {
		const id = note.dataset.cid ?? "";
		const span = root.querySelector<HTMLElement>(`.doc-comment-span[data-cid="${CSS.escape(id)}"]`);
		let block = note.nextElementSibling;
		while (block?.classList.contains("dc-print-note--margin")) block = block.nextElementSibling;
		const target = span ?? block;
		return target
			? (target.getClientRects()[0] ?? target.getBoundingClientRect()).top
			: note.getBoundingClientRect().top;
	});

	// Out of the flow: the notes no longer affect anything, so the text stays put.
	root.addClass("dc-print-placed");
	for (const note of notes) root.appendChild(note);
	const rootTop = root.getBoundingClientRect().top;
	const items = notes
		.map((note, i) => ({ note, want: anchors[i] ?? 0, height: note.getBoundingClientRect().height }))
		.sort((a, b) => a.want - b.want);

	// Lay out each page's notes on their own: stack them down from their
	// highlights, then, from the bottom up, pull back inside the page what ran
	// past its bottom. Notes that still don't fit (a page with more notes than
	// it can hold) go whole to the top of the next page rather than being cut.
	const byPage = new Map<number, typeof items>();
	for (const item of items) {
		const page = pageTopOf(item.want);
		const list = byPage.get(page) ?? [];
		list.push(item);
		byPage.set(page, list);
	}
	let carry: typeof items = [];
	let lowest = rootTop;
	const pages = Array.from(byPage.keys()).sort((a, b) => a - b);
	for (let p = 0; p < pages.length || carry.length > 0; p++) {
		const pageTop = pages[p] ?? (pages[pages.length - 1] ?? 0) + (p - pages.length + 1) * pageHeight;
		// This page's own notes come first; notes carried over from the page
		// before (already away from their text) take whatever room is left
		// below them, so the overflow doesn't push this page's notes off too.
		const list = [...(byPage.get(pageTop) ?? []), ...carry.map((c) => ({ ...c, want: pageTop + pageHeight }))];
		carry = [];
		// The next page in this list may be further down; carried notes only
		// ever go to the page right after.
		const nextListed = pages[p + 1];
		if (nextListed !== undefined && nextListed > pageTop + pageHeight + 1) {
			pages.splice(p + 1, 0, pageTop + pageHeight);
		}
		const pageBottom = pageTop + pageHeight;
		const tops: number[] = [];
		let floor = pageTop;
		for (const item of list) {
			const top = Math.max(item.want, floor);
			tops.push(top);
			floor = top + item.height + NOTE_GAP;
		}
		let ceiling = pageBottom;
		for (let i = list.length - 1; i >= 0; i--) {
			const item = list[i];
			if (!item) continue;
			const top = Math.max(pageTop, Math.min(tops[i] ?? pageTop, ceiling - item.height));
			tops[i] = top;
			ceiling = top - NOTE_GAP;
		}
		let after = pageTop;
		list.forEach((item, i) => {
			const top = Math.max(tops[i] ?? pageTop, after);
			// From the first note that would cross the page bottom on, notes move
			// on to the next page, in order. A note taller than a page, alone at
			// the top, stays (it can't fit anywhere).
			const alone = top === pageTop;
			if (carry.length > 0 || (top + item.height > pageBottom && !alone)) {
				carry.push(item);
				return;
			}
			after = top + item.height + NOTE_GAP;
			lowest = Math.max(lowest, top + item.height);
			item.note.setCssProps({ "--dc-note-top": `${top - rootTop}px` });
		});
	}
	// Notes are out of the flow, so the document ends with its text; one placed
	// below that (carried past the last page of text) was cut off. Make room
	// for it after the text — never inside it.
	root.setCssProps({ "--dc-notes-bottom": `${lowest - rootTop}px` });
};

/**
 * Export copies the main window's stylesheets, body classes, and inline
 * variables into its popup (so highlight color, intensity, and underline style
 * carry over), but then forces the light theme. Custom colors are picked per
 * theme, so swap in the light-theme ones in case the app is in dark mode.
 */
const useLightCustomColors = (el: HTMLElement, lightColors: Record<string, string>): void => {
	const body = el.ownerDocument.body;
	const stale = Array.from({ length: body.style.length }, (_, i) => body.style.item(i));
	for (const prop of stale) if (prop.startsWith("--dc-hl-")) body.setCssProps({ [prop]: "" });
	for (const [id, hex] of Object.entries(lightColors)) body.setCssProps({ [`--dc-hl-${id}`]: hex });
};

/**
 * Where to insert a highlight's margin note. A float placed right before the
 * highlight lines up with its line — except inside a code block or table,
 * which clip floats (their own scroll/cell box), callouts likewise, and
 * blockquotes, whose inner padding would pull the note over the text — so go
 * before those instead.
 */
const marginAnchor = (span: HTMLElement): HTMLElement =>
	span.closest<HTMLElement>("pre, table, .callout, blockquote") ?? span;
