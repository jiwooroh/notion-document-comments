import {
	App,
	type ColorComponent,
	type TextComponent,
	PluginSettingTab,
	Setting,
	type SettingDefinitionItem,
	type SettingGroupItem,
} from "obsidian";
import type DocCommentsPlugin from "./main";
import { cssUrl, ImageFileModal, resolvePhotoUrl } from "./ui/profile";
import {
	ANNOTATION_STYLES,
	COLOR_SCHEMES,
	CUSTOMIZABLE_HIGHLIGHT_COLORS,
	DEFAULT_ANNOTATION_STYLE,
	DEFAULT_COLOR_SCHEME,
	DEFAULT_HIGHLIGHT_COLOR,
	DEFAULT_HIGHLIGHT_INTENSITY,
	defaultHighlightHex,
	HIGHLIGHT_COLORS,
} from "./ui/highlight-colors";

export type DocCommentsSettings = {
	/** Author handle attached to comments you create. Empty falls back to "me". */
	author: string;
	/** Master toggle for the margin column. */
	showComments: boolean;
	/** Show resolved comments in the margin. */
	showResolved: boolean;
	/** Allow a blank comment to persist with an empty comment card. */
	allowEmptyComments: boolean;
	/** Your profile photo: a vault image path or a web URL. Empty = none. */
	profilePhoto: string;
	/** Show your name and photo on your own comments. */
	showMyProfile: boolean;
	/** Show who wrote each comment and reply. */
	showAuthor: boolean;
	/** "default" cards, "compact" (just the comment text until a card is opened),
	 *  or "pdf" (note icons that open the card as a popover, like a PDF reader). */
	cardView: string;
	/** How a card shows its comment's color: "line" (left bar), "tint" (card
	 *  filled with the color), "dot", or "none". */
	cardIndicator: string;
	/** Thickness of the "line" indicator (the card's left edge), in px. */
	cardIndicatorWidth: number;
	/** How strongly a "Colored card" is filled with its comment's color, in %. */
	cardTintStrength: number;
	/** Include comments as numbered footnotes when exporting a note to PDF. */
	printComments: boolean;
	/** Which palette the 9 colors use: "notion" or "apple". */
	colorScheme: string;
	/** Palette id (see highlight-colors.ts) for the in-text comment highlight. */
	highlightColor: string;
	/** % of each color's own tone mixed into its pale base — shared by all 9. */
	highlightIntensity: number;
	/** Hand-picked hex overrides keyed by color id, replacing the
	 *  intensity-derived default for that one color. Separate per theme. */
	highlightColorsLight: Record<string, string>;
	highlightColorsDark: Record<string, string>;
	/** How a comment's anchor is marked in the text: "highlight" (fill only),
	 *  "underline" (no fill), or "both". See ui/highlight-colors.ts. */
	annotationStyle: string;
	/** "edit" changes the text directly; "suggest" turns your edits into
	 *  suggestions others can accept or reject (see editor/suggest.ts). */
	editMode: string;
	/** The suggestion features: off removes Suggesting mode, its switches and
	 *  commands. Suggestions already in notes still show and can be resolved. */
	suggestionsEnabled: boolean;
};

export const DEFAULT_SETTINGS: DocCommentsSettings = {
	author: "",
	showComments: true,
	showResolved: false,
	allowEmptyComments: false,
	profilePhoto: "",
	showMyProfile: true,
	showAuthor: true,
	cardView: "default",
	cardIndicator: "line",
	cardIndicatorWidth: 3,
	cardTintStrength: 9,
	printComments: true,
	colorScheme: DEFAULT_COLOR_SCHEME,
	highlightColor: DEFAULT_HIGHLIGHT_COLOR,
	highlightIntensity: DEFAULT_HIGHLIGHT_INTENSITY,
	highlightColorsLight: {},
	highlightColorsDark: {},
	annotationStyle: DEFAULT_ANNOTATION_STYLE,
	editMode: "edit",
	suggestionsEnabled: true,
};

type DocCommentsSettingKey = keyof DocCommentsSettings;
/** Excludes the two `Record<string, string>` settings (custom color maps,
 *  handled separately via buildColorRow) — SETTING_META's generic text/
 *  dropdown/slider/toggle rendering only ever stringifies string/number/
 *  boolean values, and this keeps the type checker able to confirm that
 *  instead of silently risking "[object Object]". */
type StringSettingKey = Exclude<DocCommentsSettingKey, "highlightColorsLight" | "highlightColorsDark" | "profilePhoto">;

type TextControl = { type: "text"; placeholder: string };
type ToggleControl = { type: "toggle" };
type DropdownControl = { type: "dropdown"; options: Record<string, string> };
type SliderControl = { type: "slider"; min: number; max: number; step: number };

const HIGHLIGHT_COLOR_OPTIONS: Record<string, string> = Object.fromEntries(
	HIGHLIGHT_COLORS.map((c) => [c.id, c.label]),
);
const COLOR_SCHEME_OPTIONS: Record<string, string> = Object.fromEntries(COLOR_SCHEMES.map((s) => [s.id, s.label]));
const ANNOTATION_STYLE_OPTIONS: Record<string, string> = Object.fromEntries(
	ANNOTATION_STYLES.map((s) => [s.id, s.label]),
);

/** Single source of truth for each setting's copy and control. Both the
 *  declarative `getSettingDefinitions()` API (newer Obsidian) and the imperative
 *  `display()` fallback (older Obsidian) render from this, so their labels and
 *  defaults can't drift apart. */
const SETTING_META: ReadonlyArray<{
	key: StringSettingKey;
	name: string;
	desc: string;
	aliases: string[];
	control: TextControl | ToggleControl | DropdownControl | SliderControl;
}> = [
	{
		key: "author",
		name: "Author",
		desc: 'Name attached to comments you create. Defaults to "me".',
		aliases: ["comment author", "display name"],
		control: { type: "text", placeholder: "Me" },
	},
	{
		key: "suggestionsEnabled",
		name: "Suggestions",
		desc: "Turn the suggestion features on or off. When off, Suggesting mode, its switches (status bar, ribbon) and its commands are gone, and typing always edits directly. Suggestions already in your notes still show, and you can accept or reject them from their cards.",
		aliases: ["suggest edits", "suggesting mode", "track changes", "disable suggestions"],
		control: { type: "toggle" },
	},
	{
		key: "editMode",
		name: "Editing mode",
		desc: "Editing changes the text directly. Suggesting keeps the original text: what you type is marked as a suggested addition, and what you delete is struck through as a suggested deletion, each with a card to accept or reject it. Also switchable from the status bar.",
		aliases: ["suggest", "suggesting", "suggest edits", "track changes", "review"],
		control: { type: "dropdown", options: { edit: "Editing", suggest: "Suggesting" } },
	},
	{
		key: "showComments",
		name: "Show comments",
		desc: "Show the comment column. You can also toggle this from the ribbon or the command palette.",
		aliases: ["comment column", "margin comments"],
		control: { type: "toggle" },
	},
	{
		key: "showMyProfile",
		name: "Show my profile",
		desc: "Show your name and profile photo on your own comments and replies.",
		aliases: ["profile", "avatar", "my name", "photo"],
		control: { type: "toggle" },
	},
	{
		key: "cardView",
		name: "Comment card view",
		desc: "Default shows the author, date, and buttons on every card. Compact shows only the comment text; click a card to see its buttons. PDF style shows a small note icon beside each highlight, like a PDF reader; click it (or the highlight) to open the comment. Also switchable from the status bar.",
		aliases: ["compact", "card view", "comment view", "dense"],
		control: { type: "dropdown", options: { default: "Default", compact: "Compact", pdf: "PDF style" } },
	},
	{
		key: "cardIndicator",
		name: "Card color indicator",
		desc: "How each comment card shows the color of its highlight, so you can tell which card belongs to which text.",
		aliases: ["stripe", "indicator", "card color", "dot", "line", "tint"],
		control: {
			type: "dropdown",
			options: { line: "Line on the left", tint: "Colored card", dot: "Dot", none: "Nothing" },
		},
	},
	{
		key: "cardIndicatorWidth",
		name: "Indicator line thickness",
		desc: 'Thickness of the colored left edge when the card color indicator is "Line on the left", in pixels.',
		aliases: ["stripe width", "line width", "indicator thickness", "border"],
		control: { type: "slider", min: 1, max: 8, step: 1 },
	},
	{
		key: "cardTintStrength",
		name: "Colored card strength",
		desc: 'How strongly a card is filled with its comment\'s color when the card color indicator is "Colored card", in percent.',
		aliases: ["card opacity", "tint", "card color strength", "colored card opacity"],
		control: { type: "slider", min: 3, max: 40, step: 1 },
	},
	{
		key: "showAuthor",
		name: "Show author names",
		desc: "Show who wrote each comment and reply on comment cards and in highlight hover previews.",
		aliases: ["author", "name", "commenter"],
		control: { type: "toggle" },
	},
	{
		key: "showResolved",
		name: "Show resolved comments",
		desc: "Keep resolved comments visible in the margin.",
		aliases: ["resolved comments"],
		control: { type: "toggle" },
	},
	{
		key: "allowEmptyComments",
		name: "Allow empty comments",
		desc: "Allow new comments without text. Existing empty comments remain available when this setting is off.",
		aliases: ["empty comments", "comment-free highlights"],
		control: { type: "toggle" },
	},
	{
		key: "printComments",
		name: "Show comments in PDF export",
		desc: "Include comments as numbered footnotes under each paragraph when you export a note to PDF. Resolved comments are included only when Show resolved comments is on.",
		aliases: ["pdf", "export", "print", "footnotes"],
		control: { type: "toggle" },
	},
	{
		key: "annotationStyle",
		name: "Annotation style",
		desc: 'How commented text is marked: "Highlight" (fill only), "Underline" (no fill), or "Highlight + underline". Any single comment can override this from its "..." menu → Change style.',
		aliases: ["annotation", "underline", "highlight style", "comment marker"],
		control: { type: "dropdown", options: ANNOTATION_STYLE_OPTIONS },
	},
	{
		key: "colorScheme",
		name: "Color scheme",
		desc: "Palette for the 9 highlight and text colors: Notion (soft, solid fills), Apple (bright colors with light, solid fills), Flexoki (muted, ink-like colors), Catppuccin (pastel colors), or Highlighter (bright, solid marker colors).",
		aliases: ["palette", "notion colors", "apple colors", "flexoki", "catppuccin", "highlighter", "theme colors"],
		control: { type: "dropdown", options: COLOR_SCHEME_OPTIONS },
	},
	{
		key: "highlightColor",
		name: "Highlight color",
		desc: "Color used to highlight commented text in your notes.",
		aliases: ["comment color", "highlight", "comment highlight color"],
		control: { type: "dropdown", options: HIGHLIGHT_COLOR_OPTIONS },
	},
	{
		key: "highlightIntensity",
		name: "Highlight intensity",
		desc: "How strongly each highlight color's own tone shows through its pale base — higher is bolder/more saturated.",
		aliases: ["highlight opacity", "highlight strength", "highlight saturation"],
		control: { type: "slider", min: 0, max: 40, step: 1 },
	},
];

export class DocCommentsSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private plugin: DocCommentsPlugin,
	) {
		super(app, plugin);
	}

	getSettingDefinitions(): SettingDefinitionItem<DocCommentsSettingKey>[] {
		const items: SettingDefinitionItem<DocCommentsSettingKey>[] = SETTING_META.map((meta) => {
			if (meta.control.type === "text") {
				return {
					name: meta.name,
					desc: meta.desc,
					aliases: meta.aliases,
					control: {
						type: "text",
						key: meta.key,
						defaultValue: DEFAULT_SETTINGS[meta.key] as string,
						placeholder: meta.control.placeholder,
					},
				};
			}
			if (meta.control.type === "dropdown") {
				return {
					name: meta.name,
					desc: meta.desc,
					aliases: meta.aliases,
					control: {
						type: "dropdown",
						key: meta.key,
						defaultValue: DEFAULT_SETTINGS[meta.key] as string,
						options: meta.control.options,
					},
				};
			}
			if (meta.control.type === "slider") {
				return {
					name: meta.name,
					desc: meta.desc,
					aliases: meta.aliases,
					control: {
						type: "slider",
						key: meta.key,
						defaultValue: DEFAULT_SETTINGS[meta.key] as number,
						min: meta.control.min,
						max: meta.control.max,
						step: meta.control.step,
					},
				};
			}
			return {
				name: meta.name,
				desc: meta.desc,
				aliases: meta.aliases,
				control: { type: "toggle", key: meta.key, defaultValue: DEFAULT_SETTINGS[meta.key] as boolean },
			};
		});
		// Settings apply as soon as they change; what doesn't is a plugin update,
		// which Obsidian only picks up on reload — new options then seem missing.
		items.unshift({
			name: "Changes apply right away",
			desc: "Every option here takes effect immediately, no restart needed. After updating this plugin, reload Obsidian (⌘R / Ctrl+R) or close and reopen Settings to see new options.",
			aliases: ["reload", "restart", "apply", "not showing"],
		});
		// The photo picker sits right after Author — the same "your profile" topic.
		const authorIndex = SETTING_META.findIndex((m) => m.key === "author");
		items.splice(authorIndex + 2, 0, {
			// +1 for the note above
			name: "Profile photo",
			render: (setting) => this.buildPhotoRow(setting),
		});
		// One SettingDefinitionRender item per color: its `render(setting)` callback
		// decorates the ONE row Obsidian already created for that item — the
		// documented usage. (An earlier version tried to dynamically add MORE
		// settings via the render callback's `group` param — that silently
		// produced nothing but the item's own heading, so don't do that again.)
		const colorRow = (
			theme: "light" | "dark",
			c: { id: string; label: string },
		): SettingGroupItem<DocCommentsSettingKey> => ({
			name: c.label,
			render: (setting) => this.buildColorRow(setting, theme, c),
		});
		// SettingGroupItem doesn't allow a nested group inside another group's
		// `items` (only definitions/pages) — so "Custom highlight colors" as one
		// wrapping group containing "Light"/"Dark" sub-groups isn't representable.
		// Two flat top-level groups instead.
		items.push({
			type: "group",
			heading: "Custom highlight colors — light theme",
			items: CUSTOMIZABLE_HIGHLIGHT_COLORS.map((c) => colorRow("light", c)),
		});
		items.push({
			type: "group",
			heading: "Custom highlight colors — dark theme",
			items: CUSTOMIZABLE_HIGHLIGHT_COLORS.map((c) => colorRow("dark", c)),
		});
		return items;
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		await this.applySetting(key as StringSettingKey, value);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		new Setting(containerEl)
			.setName("Changes apply right away")
			.setDesc(
				"Every option here takes effect immediately, no restart needed. After updating this plugin, reload Obsidian (⌘R / Ctrl+R) or close and reopen Settings to see new options.",
			);
		for (const meta of SETTING_META) {
			if (meta.key === "showComments") this.buildPhotoRow(new Setting(containerEl));
			const setting = new Setting(containerEl).setName(meta.name).setDesc(meta.desc);
			if (meta.control.type === "text") {
				const placeholder = meta.control.placeholder;
				setting.addText((text) =>
					text
						.setPlaceholder(placeholder)
						.setValue(String(this.plugin.settings[meta.key]))
						.onChange((value) => void this.applySetting(meta.key, value)),
				);
			} else if (meta.control.type === "dropdown") {
				const options = meta.control.options;
				setting.addDropdown((dropdown) =>
					dropdown
						.addOptions(options)
						.setValue(String(this.plugin.settings[meta.key]))
						.onChange((value) => void this.applySetting(meta.key, value)),
				);
			} else if (meta.control.type === "slider") {
				const { min, max, step } = meta.control;
				setting.addSlider((slider) =>
					slider
						.setLimits(min, max, step)
						.setValue(Number(this.plugin.settings[meta.key]))
						.onChange((value) => void this.applySetting(meta.key, value)),
				);
			} else {
				setting.addToggle((toggle) =>
					toggle
						.setValue(Boolean(this.plugin.settings[meta.key]))
						.onChange((value) => void this.applySetting(meta.key, value)),
				);
			}
		}

		new Setting(containerEl)
			.setName("Custom highlight colors")
			.setDesc(
				"Override any color's exact hex value, separately for light and dark mode. Reset a color to go back to the intensity-derived default.",
			)
			.setHeading();
		new Setting(containerEl).setName("Light theme").setHeading();
		for (const c of CUSTOMIZABLE_HIGHLIGHT_COLORS) this.buildColorRow(new Setting(containerEl), "light", c);
		new Setting(containerEl).setName("Dark theme").setHeading();
		for (const c of CUSTOMIZABLE_HIGHLIGHT_COLORS) this.buildColorRow(new Setting(containerEl), "dark", c);
	}

	/** Profile photo: a small preview, the vault path or URL as text, a vault
	 *  image picker, and a clear button. Shared by both settings paths. */
	private buildPhotoRow(setting: Setting): void {
		setting
			.setName("Profile photo")
			.setDesc(
				"Shown small next to your name on your own comments. Pick an image from your vault, or paste an image link.",
			);
		const preview = setting.controlEl.createDiv({ cls: "dc-avatar dc-avatar--preview" });
		const showPreview = () => {
			const url = resolvePhotoUrl(this.app, this.plugin.settings.profilePhoto);
			preview.toggleClass("is-empty", !url);
			preview.setCssStyles({ backgroundImage: url ? cssUrl(url) : "" });
		};
		let input: TextComponent | null = null;
		setting.addText((text) => {
			input = text;
			text.setPlaceholder("attachments/me.png or https://…")
				.setValue(this.plugin.settings.profilePhoto)
				.onChange(async (value) => {
					await this.setProfilePhoto(value.trim());
					showPreview();
				});
		});
		setting.addButton((btn) =>
			btn.setButtonText("Choose…").onClick(() => {
				new ImageFileModal(this.app, (file) => {
					void this.setProfilePhoto(file.path).then(() => {
						input?.setValue(file.path);
						showPreview();
					});
				}).open();
			}),
		);
		setting.addExtraButton((btn) =>
			btn
				.setIcon("x")
				.setTooltip("Remove photo")
				.onClick(async () => {
					await this.setProfilePhoto("");
					input?.setValue("");
					showPreview();
				}),
		);
		showPreview();
	}

	private async setProfilePhoto(value: string): Promise<void> {
		this.plugin.settings.profilePhoto = value;
		await this.plugin.saveSettings();
		this.plugin.applyProfile();
	}

	/** One color-picker + reset row, shared by both the declarative render item
	 *  and the imperative display() path so they can't drift apart. */
	private buildColorRow(setting: Setting, theme: "light" | "dark", c: { id: string; label: string }): void {
		const key = theme === "light" ? "highlightColorsLight" : "highlightColorsDark";
		const current = this.plugin.settings[key][c.id];
		// An uncustomized color shows its own theme's default, so the light and
		// dark rows each preview the palette they actually use.
		const fallback = (): string =>
			defaultHighlightHex(c.id, theme, this.plugin.settings.highlightIntensity, this.plugin.settings.colorScheme);
		setting.setName(c.label);
		let picker: ColorComponent | null = null;
		setting.addColorPicker((p) => {
			picker = p;
			p.setValue(current ?? fallback());
			p.onChange((value) => void this.setCustomColor(key, c.id, value));
		});
		setting.addExtraButton((btn) =>
			btn
				.setIcon("rotate-ccw")
				.setTooltip("Reset to default")
				.onClick(async () => {
					await this.setCustomColor(key, c.id, undefined);
					picker?.setValue(fallback());
				}),
		);
	}

	private async setCustomColor(
		key: "highlightColorsLight" | "highlightColorsDark",
		id: string,
		value: string | undefined,
	): Promise<void> {
		const next = { ...this.plugin.settings[key] };
		if (value) next[id] = value;
		else delete next[id];
		this.plugin.settings[key] = next;
		await this.plugin.saveSettings();
		this.plugin.refreshHighlightColor();
	}

	/** Persist one setting and run its side effects (editor refresh, ribbon sync).
	 *  Shared by both the declarative and imperative settings paths. */
	private async applySetting(key: StringSettingKey, value: unknown): Promise<void> {
		if (key === "author") this.plugin.settings.author = String(value);
		else if (key === "suggestionsEnabled") this.plugin.settings.suggestionsEnabled = Boolean(value);
		else if (key === "editMode") this.plugin.settings.editMode = String(value);
		else if (key === "showComments") this.plugin.settings.showComments = Boolean(value);
		else if (key === "showResolved") this.plugin.settings.showResolved = Boolean(value);
		else if (key === "allowEmptyComments") this.plugin.settings.allowEmptyComments = Boolean(value);
		else if (key === "printComments") this.plugin.settings.printComments = Boolean(value);
		else if (key === "showAuthor") this.plugin.settings.showAuthor = Boolean(value);
		else if (key === "cardView") this.plugin.settings.cardView = String(value);
		else if (key === "cardIndicator") this.plugin.settings.cardIndicator = String(value);
		else if (key === "cardIndicatorWidth") this.plugin.settings.cardIndicatorWidth = Number(value);
		else if (key === "cardTintStrength") this.plugin.settings.cardTintStrength = Number(value);
		else if (key === "showMyProfile") this.plugin.settings.showMyProfile = Boolean(value);
		else if (key === "highlightColor") this.plugin.settings.highlightColor = String(value);
		else if (key === "colorScheme") this.plugin.settings.colorScheme = String(value);
		else if (key === "highlightIntensity") this.plugin.settings.highlightIntensity = Number(value);
		else if (key === "annotationStyle") this.plugin.settings.annotationStyle = String(value);
		await this.plugin.saveSettings();
		const colorKeys: StringSettingKey[] = [
			"colorScheme",
			"highlightColor",
			"highlightIntensity",
			"annotationStyle",
		];
		if (colorKeys.includes(key)) this.plugin.refreshHighlightColor();
		if (key !== "author" && !colorKeys.includes(key)) this.plugin.refreshEditors();
		if (key === "showComments") this.plugin.updateRibbon();
		if (key === "showAuthor") this.plugin.applyAuthorVisibility();
		if (["cardView", "cardIndicator", "cardIndicatorWidth", "cardTintStrength"].includes(key))
			this.plugin.applyCardView();
		if (key === "editMode" || key === "suggestionsEnabled") this.plugin.applyEditMode();
		// Your name decides which comments are "yours" (profile photo, hidden own
		// name), so a new name re-applies the profile right away too.
		if (key === "showMyProfile" || key === "author") this.plugin.applyProfile();
	}
}
