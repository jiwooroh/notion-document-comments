// @vitest-environment happy-dom
import { describe, expect, test } from "vitest";
import { keepNotesWithTheirText } from "../src/reading/print-notes";

// Obsidian adds createDiv to every element at runtime; happy-dom doesn't.
HTMLElement.prototype.createDiv ??= function (this: HTMLElement, o?: DomElementInfo | string) {
	const div = this.ownerDocument.createElement("div");
	if (typeof o === "object" && typeof o.cls === "string") div.className = o.cls;
	this.appendChild(div);
	return div;
};

const note = (id: string) => `<div class="dc-print-note dc-print-note--margin" data-cid="${id}"></div>`;

describe("PDF export: notes stay with their text", () => {
	test("the block holding an inline note is kept whole", () => {
		const root = document.createElement("div");
		root.innerHTML = `<div class="markdown-preview-sizer"><div class="el-p"><p>text ${note("a")}<span>hl</span></p></div><div class="el-p"><p>other</p></div></div>`;
		keepNotesWithTheirText(root);
		const blocks = root.querySelectorAll(".el-p");
		expect(blocks[0]?.classList.contains("dc-print-keep")).toBe(true);
		expect(blocks[1]?.classList.contains("dc-print-keep")).toBe(false);
	});

	test("notes placed before a top-level blockquote are wrapped with it", () => {
		const root = document.createElement("div");
		root.innerHTML = `${note("a")}${note("b")}<blockquote>quoted</blockquote><p>after</p>`;
		keepNotesWithTheirText(root);
		const wrap = root.querySelector(".dc-print-keep");
		expect(wrap?.children).toHaveLength(3);
		expect(wrap?.lastElementChild?.tagName).toBe("BLOCKQUOTE");
		expect(root.lastElementChild?.tagName).toBe("P");
	});
});
