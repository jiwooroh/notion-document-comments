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
	keepNotesWithTheirText(el);
	// Notes stay floats in the text flow (inserted right before each highlight),
	// so they move with their text across page breaks. Absolute positions
	// measured before pagination drifted from the text on later pages.
	await Promise.all(renders);
	// Chromium switches to print media at the real page width right before
	// printing; that's when notes can be measured and lifted.
	const win = el.ownerDocument.defaultView;
	win?.matchMedia("print").addEventListener("change", (e) => {
		if (e.matches) liftNotesWithinBlocks(el);
	});
};

/** A block taller than this (px) may itself break across pages, so its notes
 *  aren't lifted: a lifted note there could land on the break and be sliced. */
const MAX_LIFT_BLOCK_HEIGHT = 600;

/**
 * Where a block's notes run past the bottom of its text, pull them up toward
 * the top of the block, using the room above its first note. Only the first
 * note moves (a negative top margin); the rest stack below it as floats, so
 * they still can't overlap. A note never moves above its own block: the block
 * stays on one page (dc-print-keep), so a lifted note can't straddle a page
 * break. Exported for tests.
 */
export const liftNotesWithinBlocks = (root: HTMLElement): void => {
	for (const block of Array.from(root.querySelectorAll<HTMLElement>(".dc-print-keep"))) {
		const notes = Array.from(block.querySelectorAll<HTMLElement>(".dc-print-note--margin"));
		const first = notes[0];
		const last = notes[notes.length - 1];
		if (!first || !last) continue;
		for (const note of notes) note.setCssProps({ "--dc-note-shift": "0px" });
		const box = block.getBoundingClientRect();
		if (box.height > MAX_LIFT_BLOCK_HEIGHT) continue;
		const room = first.getBoundingClientRect().top - box.top;
		const notesBottom = last.getBoundingClientRect().bottom;
		// The text's own bottom: the block's height without its notes.
		block.addClass("dc-print-measure");
		const textBottom = block.getBoundingClientRect().bottom;
		block.removeClass("dc-print-measure");
		const lift = Math.min(room, notesBottom - textBottom);
		if (lift > 0.5) first.setCssProps({ "--dc-note-shift": `${-lift}px` });
	}
};

/**
 * Keep each margin note on the same page as the text it annotates. A note
 * floats beside its block but can stack below that block's other notes and
 * reach past its bottom; at a page break, the part that didn't fit went to
 * the next page on its own, away from its text. Marking each block that holds
 * notes `dc-print-keep` makes it contain its notes (its height includes them)
 * and avoid breaking inside, so the block and its notes move to the next page
 * together. The block is the note's ancestor right under the note's content
 * container. Exported for tests.
 */
export const keepNotesWithTheirText = (root: HTMLElement): void => {
	const isContainer = (node: HTMLElement): boolean =>
		node === root || node.matches(".markdown-preview-sizer, .markdown-preview-section");
	for (const note of Array.from(root.querySelectorAll<HTMLElement>(".dc-print-note--margin"))) {
		let block: HTMLElement = note;
		while (block.parentElement && !isContainer(block.parentElement)) block = block.parentElement;
		// A note placed directly in the container (before a top-level block)
		// belongs with the block it precedes, so wrap the two together.
		if (block === note) {
			let target = note.nextElementSibling;
			while (target?.classList.contains("dc-print-note--margin")) target = target.nextElementSibling;
			const parent = note.parentElement;
			if (!(target instanceof HTMLElement) || !parent) continue;
			// createDiv appends; move the wrapper to where the note is.
			const wrap = parent.createDiv({ cls: "dc-print-keep" });
			parent.insertBefore(wrap, note);
			let node: Element | null = note;
			while (node) {
				const next: Element | null = node.nextElementSibling;
				wrap.appendChild(node);
				if (node === target) break;
				node = next;
			}
			continue;
		}
		block.classList.add("dc-print-keep");
	}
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
