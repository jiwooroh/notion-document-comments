/**
 * Notion's highlight palette. Ids match the `--dc-hl-<id>` / `-border` / `-active`
 * custom properties defined in styles.css (light default on `:root`, dark override
 * under `body.theme-dark`) — this file only carries the ids/labels needed to build
 * the settings dropdown and to point `--dc-highlight-*` at the chosen one.
 */
export type HighlightColorDef = {
	id: string;
	label: string;
};

export const HIGHLIGHT_COLORS: HighlightColorDef[] = [
	{ id: "theme", label: "Theme default" },
	{ id: "yellow", label: "Yellow" },
	{ id: "green", label: "Green" },
	{ id: "blue", label: "Blue" },
	{ id: "purple", label: "Purple" },
	{ id: "pink", label: "Pink" },
	{ id: "red", label: "Red" },
	{ id: "orange", label: "Orange" },
	{ id: "brown", label: "Brown" },
	{ id: "gray", label: "Gray" },
];

export const DEFAULT_HIGHLIGHT_COLOR = "theme";

/** Default % of each color's own tone mixed into its pale base — see
 *  --dc-highlight-intensity in styles.css. 0 = Notion's exact fill color. */
export const DEFAULT_HIGHLIGHT_INTENSITY = 0;

/** The 9 named colors (excludes "theme", which has no pale/border pair of its
 *  own to customize — it derives entirely from the vault's theme instead). */
export const CUSTOMIZABLE_HIGHLIGHT_COLORS: HighlightColorDef[] = HIGHLIGHT_COLORS.filter((c) => c.id !== "theme");

/** Points the `--dc-highlight-*` variables at the chosen palette id's custom
 *  properties. Kept as a string reference (not a resolved hex), so it stays
 *  theme-aware automatically — `--dc-hl-<id>` itself already flips value under
 *  `body.theme-dark`, with no JS re-run needed on theme change. */
export const applyHighlightColor = (colorId: string): void => {
	const id = HIGHLIGHT_COLORS.some((c) => c.id === colorId) ? colorId : DEFAULT_HIGHLIGHT_COLOR;
	activeDocument.body.setCssProps({
		"--dc-highlight-bg": `var(--dc-hl-${id})`,
		"--dc-highlight-bg-active": `var(--dc-hl-${id}-active)`,
		"--dc-highlight-border": `var(--dc-hl-${id}-border)`,
	});
};

/** Sets how strongly each of the 9 colors' own tone mixes into its pale base
 *  (see --dc-highlight-intensity in styles.css) — the "opacity" slider in
 *  settings. Affects every color at once, since it's one shared mix ratio. */
export const applyHighlightIntensity = (percent: number): void => {
	activeDocument.body.setCssProps({ "--dc-highlight-intensity": `${percent}%` });
};

export type ColorScheme = "notion" | "apple" | "flexoki" | "catppuccin" | "highlighter";

export const COLOR_SCHEMES: Array<{ id: ColorScheme; label: string }> = [
	{ id: "notion", label: "Notion" },
	{ id: "apple", label: "Apple" },
	{ id: "flexoki", label: "Flexoki" },
	{ id: "catppuccin", label: "Catppuccin" },
	{ id: "highlighter", label: "Highlighter" },
];

export const DEFAULT_COLOR_SCHEME: ColorScheme = "notion";

/** Switches the 9 colors between palettes with a body class (see styles.css's
 *  `body.dc-scheme-<id>` blocks); Notion needs no class. */
export const applyColorScheme = (scheme: string): void => {
	for (const s of COLOR_SCHEMES) {
		if (s.id !== "notion") activeDocument.body.toggleClass(`dc-scheme-${s.id}`, scheme === s.id);
	}
};

/** Every scheme body class, for removing them all on unload. */
export const COLOR_SCHEME_CLASSES = COLOR_SCHEMES.filter((s) => s.id !== "notion").map((s) => `dc-scheme-${s.id}`);

type Swatch = { bg: string; fg: string };
type Palette = Record<string, Record<"light" | "dark", Swatch>>;

/** Each scheme's palette per theme: `bg` is the highlight fill, `fg` the text
 *  tone (underline, hover, colored comment text). Mirrors the --dc-hl-<id>-pale
 *  / -border values in styles.css — keep the two in sync. Used to show each
 *  color's default in the settings color pickers. Apple's, Flexoki's and
 *  Catppuccin's fills are translucent (#RRGGBBAA). */
const PALETTES: Record<ColorScheme, Palette> = {
	notion: {
		gray: { light: { bg: "#F1F1EF", fg: "#787774" }, dark: { bg: "#2F2F2F", fg: "#9B9B9B" } },
		brown: { light: { bg: "#F3EEEE", fg: "#976D57" }, dark: { bg: "#46332A", fg: "#B28773" } },
		orange: { light: { bg: "#F8ECDF", fg: "#CC782F" }, dark: { bg: "#573C27", fg: "#BD8052" } },
		yellow: { light: { bg: "#FAF3DE", fg: "#C29343" }, dark: { bg: "#53442C", fg: "#C29A56" } },
		green: { light: { bg: "#EEF3EC", fg: "#548164" }, dark: { bg: "#2A3C31", fg: "#659C75" } },
		blue: { light: { bg: "#E9F3F7", fg: "#487CA5" }, dark: { bg: "#1E394C", fg: "#6786C4" } },
		purple: { light: { bg: "#F6F3F9", fg: "#8A67AB" }, dark: { bg: "#3A2E47", fg: "#956ACD" } },
		pink: { light: { bg: "#FDE8F1", fg: "#B35388" }, dark: { bg: "#492E3B", fg: "#C25F94" } },
		red: { light: { bg: "#FAECEC", fg: "#C4554D" }, dark: { bg: "#4D302B", fg: "#CF5D57" } },
	},
	apple: {
		gray: { light: { bg: "#98989826", fg: "#989898" }, dark: { bg: "#ADADAD26", fg: "#ADADAD" } },
		brown: { light: { bg: "#A8845726", fg: "#A88457" }, dark: { bg: "#B89A7526", fg: "#B89A75" } },
		orange: { light: { bg: "#E8883A26", fg: "#E8883A" }, dark: { bg: "#EDA06126", fg: "#EDA061" } },
		yellow: { light: { bg: "#F6C94E33", fg: "#F6C94E" }, dark: { bg: "#F8D47126", fg: "#F8D471" } },
		green: { light: { bg: "#78B85626", fg: "#78B856" }, dark: { bg: "#93C67826", fg: "#93C678" } },
		blue: { light: { bg: "#3478F626", fg: "#3478F6" }, dark: { bg: "#5D93F826", fg: "#5D93F8" } },
		purple: { light: { bg: "#8A429226", fg: "#8A4292" }, dark: { bg: "#A168A826", fg: "#A168A8" } },
		pink: { light: { bg: "#E45C9C26", fg: "#E45C9C" }, dark: { bg: "#E97DB026", fg: "#E97DB0" } },
		red: { light: { bg: "#CE474526", fg: "#CE4745" }, dark: { bg: "#D86C6A26", fg: "#D86C6A" } },
	},
	flexoki: {
		gray: { light: { bg: "#6F6E6926", fg: "#6F6E69" }, dark: { bg: "#87858026", fg: "#878580" } },
		brown: { light: { bg: "#8B6A4F26", fg: "#8B6A4F" }, dark: { bg: "#A88B6E26", fg: "#A88B6E" } },
		orange: { light: { bg: "#BC521526", fg: "#BC5215" }, dark: { bg: "#DA702C26", fg: "#DA702C" } },
		yellow: { light: { bg: "#AD830133", fg: "#AD8301" }, dark: { bg: "#D0A21526", fg: "#D0A215" } },
		green: { light: { bg: "#66800B26", fg: "#66800B" }, dark: { bg: "#879A3926", fg: "#879A39" } },
		blue: { light: { bg: "#205EA626", fg: "#205EA6" }, dark: { bg: "#4385BE26", fg: "#4385BE" } },
		purple: { light: { bg: "#5E409D26", fg: "#5E409D" }, dark: { bg: "#8B7EC826", fg: "#8B7EC8" } },
		pink: { light: { bg: "#A02F6F26", fg: "#A02F6F" }, dark: { bg: "#CE5D9726", fg: "#CE5D97" } },
		red: { light: { bg: "#AF302926", fg: "#AF3029" }, dark: { bg: "#D14D4126", fg: "#D14D41" } },
	},
	catppuccin: {
		gray: { light: { bg: "#7C7F9326", fg: "#7C7F93" }, dark: { bg: "#9399B226", fg: "#9399B2" } },
		brown: { light: { bg: "#DC8A7826", fg: "#DC8A78" }, dark: { bg: "#F2CDCD26", fg: "#F2CDCD" } },
		orange: { light: { bg: "#FE640B26", fg: "#FE640B" }, dark: { bg: "#FAB38726", fg: "#FAB387" } },
		yellow: { light: { bg: "#DF8E1D33", fg: "#DF8E1D" }, dark: { bg: "#F9E2AF26", fg: "#F9E2AF" } },
		green: { light: { bg: "#40A02B26", fg: "#40A02B" }, dark: { bg: "#A6E3A126", fg: "#A6E3A1" } },
		blue: { light: { bg: "#1E66F526", fg: "#1E66F5" }, dark: { bg: "#89B4FA26", fg: "#89B4FA" } },
		purple: { light: { bg: "#8839EF26", fg: "#8839EF" }, dark: { bg: "#CBA6F726", fg: "#CBA6F7" } },
		pink: { light: { bg: "#EA76CB26", fg: "#EA76CB" }, dark: { bg: "#F5C2E726", fg: "#F5C2E7" } },
		red: { light: { bg: "#D20F3926", fg: "#D20F39" }, dark: { bg: "#F38BA826", fg: "#F38BA8" } },
	},
	highlighter: {
		gray: { light: { bg: "#E3E3E3", fg: "#5F6368" }, dark: { bg: "#4A4A4A", fg: "#BDBDBD" } },
		brown: { light: { bg: "#E9D6BE", fg: "#795548" }, dark: { bg: "#5A4636", fg: "#D7B899" } },
		orange: { light: { bg: "#FFD59E", fg: "#C25E00" }, dark: { bg: "#6B4214", fg: "#FFB36B" } },
		yellow: { light: { bg: "#FFF59D", fg: "#8D7300" }, dark: { bg: "#5E5413", fg: "#FFF176" } },
		green: { light: { bg: "#C6F6D5", fg: "#2E7D32" }, dark: { bg: "#1F5A36", fg: "#9CF0B8" } },
		blue: { light: { bg: "#B3E5FC", fg: "#0D63B5" }, dark: { bg: "#1C4E6E", fg: "#8FD3FF" } },
		purple: { light: { bg: "#E6C3F0", fg: "#7B1FA2" }, dark: { bg: "#4E2A60", fg: "#DDA8F0" } },
		pink: { light: { bg: "#FFC1DA", fg: "#C2185B" }, dark: { bg: "#6A2645", fg: "#FF9EC4" } },
		red: { light: { bg: "#FFC4C0", fg: "#C62828" }, dark: { bg: "#6B2A27", fg: "#FF9E97" } },
	},
};

/** Page background a translucent fill is shown over, for the picker preview. */
const PAGE_BG = { light: "#FFFFFF", dark: "#1E1E1E" };

const channels = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** A palette id's default highlight in one scheme and theme at a given
 *  intensity, as an opaque hex for a color picker: a translucent fill is first
 *  composited over the page background, then mixed toward the text tone like
 *  styles.css's `color-mix(in srgb, fill, tone <intensity>%)`. */
export const defaultHighlightHex = (
	id: string,
	theme: "light" | "dark",
	intensity: number,
	scheme: string = DEFAULT_COLOR_SCHEME,
): string => {
	const entry = (PALETTES[scheme as ColorScheme] ?? PALETTES.notion)[id]?.[theme];
	if (!entry) return "#000000";
	const alpha = entry.bg.length === 9 ? parseInt(entry.bg.slice(7, 9), 16) / 255 : 1;
	const page = channels(PAGE_BG[theme]);
	const fill = channels(entry.bg).map((c, i) => c * alpha + (page[i] ?? 0) * (1 - alpha));
	const tone = channels(entry.fg);
	const t = Math.min(Math.max(intensity, 0), 100) / 100;
	return (
		"#" +
		fill
			.map((c, i) => Math.round(c + ((tone[i] ?? c) - c) * t))
			.map((c) => c.toString(16).padStart(2, "0"))
			.join("")
	);
};

/** Applies (or clears) a hand-picked hex override for individual colors, on
 *  top of the intensity-derived default — same override-on-<body> pattern the
 *  sibling Notion Selection Toolbar plugin uses for its own highlight colors.
 *  Picks the light or dark map by the theme currently on <body>. */
export const applyCustomHighlightColors = (light: Record<string, string>, dark: Record<string, string>): void => {
	const active = activeDocument.body.hasClass("theme-dark") ? dark : light;
	for (const c of CUSTOMIZABLE_HIGHLIGHT_COLORS) {
		const custom = active[c.id];
		// An empty value removes the override.
		activeDocument.body.setCssProps({ [`--dc-hl-${c.id}`]: custom ?? "" });
	}
};

/** How a comment's anchor is marked in the text: a filled highlight (the
 *  default), just a quiet underline with no fill — for people who find a page
 *  full of colored blocks distracting — or both together. */
export type AnnotationStyleDef = {
	id: string;
	label: string;
};

export const ANNOTATION_STYLES: AnnotationStyleDef[] = [
	{ id: "highlight", label: "Highlight" },
	{ id: "underline", label: "Underline" },
	{ id: "both", label: "Highlight + underline" },
];

export const DEFAULT_ANNOTATION_STYLE = "highlight";

/** Sets the plugin-wide anchor style with a body class (see styles.css's
 *  `body.dc-annotation-*` rules): no class means fill only, `underline` drops
 *  the fill and shows the underline, `both` shows both. Hovering an anchor
 *  still shows its momentary active color in every mode. */
export const applyAnnotationStyle = (style: string): void => {
	activeDocument.body.toggleClass("dc-annotation-underline", style === "underline");
	activeDocument.body.toggleClass("dc-annotation-both", style === "both");
};
