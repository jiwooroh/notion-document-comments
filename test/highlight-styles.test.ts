// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { highlightClass, syncHighlightStyles } from "../src/editor/highlight-styles";

// Obsidian adds addClass/removeClass to every element; happy-dom doesn't have them.
const proto = HTMLElement.prototype as unknown as {
	addClass: (c: string) => void;
	removeClass: (c: string) => void;
};
proto.addClass = function (this: HTMLElement, c: string) {
	this.classList.add(c);
};
proto.removeClass = function (this: HTMLElement, c: string) {
	this.classList.remove(c);
};

const docWith = (names: Map<string, unknown>): Document => {
	const doc = document.implementation.createHTMLDocument("highlight test");
	Object.defineProperty(doc, "defaultView", { value: { CSS: { highlights: names } } });
	return doc;
};

describe("highlight rule gating", () => {
	test("sets a body class only for registered comment highlights", () => {
		const names = new Map<string, unknown>();
		const doc = docWith(names);
		syncHighlightStyles(doc);
		expect(doc.body.className).toBe("");
		names.set("nsc-html-red-highlight", {});
		names.set("notion-style-comments-table", {});
		names.set("someone-elses-highlight", {});
		syncHighlightStyles(doc);
		expect([...doc.body.classList].sort()).toEqual([
			highlightClass("notion-style-comments-table"),
			highlightClass("nsc-html-red-highlight"),
		]);
		names.delete("nsc-html-red-highlight");
		syncHighlightStyles(doc);
		expect([...doc.body.classList]).toEqual([highlightClass("notion-style-comments-table")]);
		names.clear();
		syncHighlightStyles(doc);
		expect(doc.body.className).toBe("");
	});

	test("leaves the body's other classes alone", () => {
		const names = new Map<string, unknown>([["nsc-html-blue-both", {}]]);
		const doc = docWith(names);
		doc.body.classList.add("theme-dark");
		syncHighlightStyles(doc);
		names.clear();
		syncHighlightStyles(doc);
		expect([...doc.body.classList]).toEqual(["theme-dark"]);
	});

	test("every ::highlight() rule in styles.css is gated by its own name", () => {
		const css = readFileSync("styles.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
		const selectors = css.match(/[^{},]*::highlight\([^)]*\)/g) ?? [];
		expect(selectors.length).toBeGreaterThan(90);
		for (const selector of selectors) {
			const name = /::highlight\(([^)]*)\)/.exec(selector)?.[1] ?? "";
			expect(selector.trim()).toMatch(new RegExp(`^body(\\.[\\w-]+)*\\.${highlightClass(name)} ::highlight`));
		}
	});
});
