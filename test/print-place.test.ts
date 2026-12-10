// @vitest-environment happy-dom
import { describe, expect, test } from "vitest";
import { placeNotesOnPages } from "../src/reading/print-notes";

// Obsidian adds these helpers to every element at runtime; happy-dom doesn't.
HTMLElement.prototype.createDiv ??= function (this: HTMLElement, o?: DomElementInfo | string) {
	const div = this.ownerDocument.createElement("div");
	if (typeof o === "object" && typeof o.cls === "string") div.className = o.cls;
	this.appendChild(div);
	return div;
};
HTMLElement.prototype.addClass ??= function (this: HTMLElement, ...cls: string[]) {
	this.classList.add(...cls);
};

describe("PDF export: placing notes on pages", () => {
	test("without a paginated print layout, notes are left as floats in place", () => {
		const root = document.createElement("div");
		root.innerHTML = `<p>text <span class="doc-comment-span" data-cid="a">hl</span></p>`;
		const note = document.createElement("div");
		note.className = "dc-print-note dc-print-note--margin";
		note.dataset.cid = "a";
		root.querySelector("span")?.insertAdjacentElement("beforebegin", note);
		document.body.appendChild(root);
		placeNotesOnPages(root);
		expect(root.classList.contains("dc-print-placed")).toBe(false);
		expect(note.parentElement?.tagName).toBe("P");
		expect(document.querySelectorAll(".dc-print-page-probe")).toHaveLength(0);
		root.remove();
	});
});
