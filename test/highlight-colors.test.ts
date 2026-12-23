import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { CUSTOMIZABLE_HIGHLIGHT_COLORS, defaultHighlightHex } from "../src/ui/highlight-colors";

describe("default highlight colors", () => {
	test("each theme has its own Notion fill at 0% intensity", () => {
		expect(defaultHighlightHex("yellow", "light", 0)).toBe("#faf3de");
		expect(defaultHighlightHex("yellow", "dark", 0)).toBe("#53442c");
	});

	test("intensity mixes toward the color's tone, like the CSS color-mix", () => {
		expect(defaultHighlightHex("red", "light", 100)).toBe("#c4554d");
		expect(defaultHighlightHex("gray", "light", 50)).toBe("#b5b4b2");
	});

	test("Apple's translucent fills show over the page background in the picker", () => {
		expect(defaultHighlightHex("red", "light", 0, "apple")).toBe("#fcdadc");
		expect(defaultHighlightHex("yellow", "dark", 0, "apple")).toBe("#3e392a");
		expect(defaultHighlightHex("blue", "light", 100, "apple")).toBe("#007aff");
	});
});

describe("color scheme palettes", () => {
	// The settings pickers read PALETTES in highlight-colors.ts; the editor paints
	// from the --dc-hl-* variables in styles.css. Each scheme block in the
	// stylesheet must hold the same colors as the table in code.
	const css = readFileSync(fileURLToPath(new URL("../styles.css", import.meta.url)), "utf8");
	const block = (selector: string): Record<string, string> => {
		const start = css.indexOf(`${selector} {`);
		const body = css.slice(start, css.indexOf("}", start));
		return Object.fromEntries(
			Array.from(body.matchAll(/--dc-hl-([a-z]+-(?:pale|border)):\s*(#[0-9A-Fa-f]+);/g), (m) => [m[1], m[2]]),
		);
	};

	test.each(["apple", "flexoki", "catppuccin", "highlighter"])(
		"%s has a light and a dark block for all 9 colors",
		(scheme) => {
			for (const selector of [`body.dc-scheme-${scheme}`, `body.dc-scheme-${scheme}.theme-dark`]) {
				expect(Object.keys(block(selector))).toHaveLength(18);
			}
		},
	);

	test.each(["apple", "flexoki", "catppuccin", "highlighter"])("%s pickers match its stylesheet colors", (scheme) => {
		for (const [selector, theme] of [
			[`body.dc-scheme-${scheme}`, "light"],
			[`body.dc-scheme-${scheme}.theme-dark`, "dark"],
		] as const) {
			const vars = block(selector);
			for (const c of CUSTOMIZABLE_HIGHLIGHT_COLORS) {
				// At 100% intensity the picker shows the text tone itself.
				expect(defaultHighlightHex(c.id, theme, 100, scheme).toUpperCase()).toBe(
					vars[`${c.id}-border`]?.toUpperCase(),
				);
			}
		}
	});

	test("Apple's pink and red are different hues", () => {
		// The pink used to be a red-pink (hue ~352°, 8° from red); it is now a
		// clearly pinker hue (~339°, ~15° from red), so the two read as different.
		const hue = (hex: string): number => {
			const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
			const max = Math.max(r, g, b);
			const d = max - Math.min(r, g, b);
			const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
			return (h * 60 + 360) % 360;
		};
		const pink = hue(defaultHighlightHex("pink", "light", 100, "apple"));
		const red = hue(defaultHighlightHex("red", "light", 100, "apple"));
		const gap = Math.min(Math.abs(pink - red), 360 - Math.abs(pink - red));
		expect(gap).toBeGreaterThan(12);
	});

	test("Highlighter's solid fills show as-is; Flexoki's translucent ones over the page", () => {
		expect(defaultHighlightHex("yellow", "light", 0, "highlighter")).toBe("#fff59d");
		expect(defaultHighlightHex("blue", "light", 0, "flexoki")).toBe("#dee7f2");
		expect(defaultHighlightHex("red", "dark", 0, "catppuccin")).toBe("#3e2e33");
	});
});
