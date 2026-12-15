# Notion-style Comments

> This is a fork of **Document Comments** by **Kyle McDonald** ([@kylemcd](https://github.com/kylemcd)). All credit for the original plugin goes to the original author. This fork adds the features listed below. The original work is used under the MIT License; see [LICENSE](LICENSE).

Notion-style Comments adds inline comments to Obsidian notes. It shows each comment as a card beside the text on desktop and iPad.

[Install it from the Obsidian community plugin directory](https://obsidian.md/plugins?id=notion-style-comments).

If you like it, [![BuyMeACoffee](https://raw.githubusercontent.com/pachadotdev/buymeacoffee-badges/main/bmc-yellow.svg)](https://buymeacoffee.com/jiwooroh)

The plugin stores each comment inside its Markdown file as an HTML comment. Other editors, version control tools, and agents can read the comment.

## Check this out!

For more Notion-style editing, check out [Notion Selection Toolbar](https://obsidian.md/plugins?id=notion-selection-toolbar), another plugin of mine.

![Notion Selection Toolbar](docs/screenshots/ezgif-1ab60f177f5882d8.gif)

## What this fork adds

### Suggesting mode (suggest edits)

Like Notion's **Suggest edits** and Google Docs' **Suggesting**, switch a note from editing to suggesting so your changes are proposed instead of made:

- **Editing**: you change the text directly, as usual.
- **Suggesting**: the original text is kept. What you type shows as a suggested addition (teal, underlined — a color the highlight palettes don't use, so it never looks like a comment highlight). What you delete stays in place, struck through in gray, as a suggested deletion. Typing over a selection, or typing right after deleting, suggests a replacement: the old text struck through, followed by the new text, with one **Replace** card that accepts or rejects both.

Each suggestion gets a card beside the text with who suggested it, what it adds or deletes, and **✓ Accept** / **✕ Reject**. Click the card to reply to a suggestion, like any comment. Accepting an addition (or rejecting a deletion) keeps the text; accepting a deletion (or rejecting an addition) removes it.

- Switch modes with the ✏️ / 💡 button in the ribbon (it works on iPad and phones too), **✏️ Editing / 💡 Suggesting** in the desktop status bar, the **Toggle suggesting mode** command, or **Editing mode** in settings.
- Keep typing to grow your suggestion; Backspace inside your own suggested text really deletes it, and deleting all of it removes the suggestion.
- Korean, Japanese, and Chinese input works: composed text is marked once the input method finishes each word.
- **Accept all suggestions in this note** and **Reject all suggestions in this note** resolve them in one step.
- Suggestions show in Live Preview, Source view, Reading view, the comments sidebar, and PDF export.
- Edits inside code, front matter, and link targets are made directly, since a marker there would break the Markdown.

### Text formatting toolbar in comments

Select text while you write or edit a comment, and a small toolbar appears above the comment box:

- **B** / *I* / <u>U</u> / ~~S~~: bold, italic, underline, strikethrough
- Text color
- Highlight color

![Text formatting toolbar](docs/screenshots/text-toolbar.png)

### Highlight colors

Choose how commented text is marked in your notes.

- **Color scheme**: **Notion** (soft, solid fills), **Apple** (bright colors with light, solid fills), **Flexoki** (muted, ink-like colors), **Catppuccin** (pastel colors), or **Highlighter** (bright, solid marker colors). Each has separate light and dark palettes and also sets the text colors in the comment toolbar.
- **Highlight color**: your theme's highlight color, or one of the scheme's 9 colors (yellow, green, blue, purple, pink, red, orange, brown, gray).
- **Highlight intensity**: 0% (the default) is Notion's exact color. Raise it to make every highlight bolder.
- **Custom colors**: pick your own hex value for each color, separately for light and dark themes. Each picker shows the default until you change it; ↺ resets it.

![Highlight color settings](docs/screenshots/highlight-settings.png)

<details>
<summary>Color codes for every scheme</summary>

**Text** colors the underline, hover tint, and colored comment text. **Highlight** is the fill behind commented text (at 0% intensity). Some highlights are translucent (Apple's on a dark theme, Flexoki's, Catppuccin's): the last two digits are opacity (`26` = 15%, `33` = 20%). For text + background, use a color's text value on its own highlight, for example `#E93245` on `#FCDADC`. "What you see" is the highlight over a white (light) or dark page.

##### Notion

| Color | Text: light | Text: dark | Highlight: light | Highlight: dark |
|---|---|---|---|---|
| Red | `#C4554D` | `#CF5D57` | `#FAECEC` | `#4D302B` |
| Orange | `#CC782F` | `#BD8052` | `#F8ECDF` | `#573C27` |
| Yellow | `#C29343` | `#C29A56` | `#FAF3DE` | `#53442C` |
| Green | `#548164` | `#659C75` | `#EEF3EC` | `#2A3C31` |
| Blue | `#487CA5` | `#6786C4` | `#E9F3F7` | `#1E394C` |
| Purple | `#8A67AB` | `#956ACD` | `#F6F3F9` | `#3A2E47` |
| Pink | `#B35388` | `#C25F94` | `#FDE8F1` | `#492E3B` |
| Gray | `#787774` | `#9B9B9B` | `#F1F1EF` | `#2F2F2F` |
| Brown | `#976D57` | `#B28773` | `#F3EEEE` | `#46332A` |
| Default | theme text | theme text | theme highlight | theme highlight |

##### Apple

| Color | Text: light | Text: dark | Highlight: light | Highlight: dark | Light: what you see | Dark: what you see |
|---|---|---|---|---|---|---|
| Red | `#E93245` | `#ED5B6A` | `#FCDADC` | `#ED5B6A26` | `#FCDADC` | `#3D2729` |
| Orange | `#EA7701` | `#EE9234` | `#FEE8D4` | `#EE923426` | `#FEE8D4` | `#3D2F21` |
| Yellow | `#F6C94E` | `#F8D471` | `#FDF4DC` | `#F8D47126` | `#FDF4DC` | `#3E392A` |
| Green | `#0BB74E` | `#3CC571` | `#D4F0DB` | `#3CC57126` | `#D4F0DB` | `#22372A` |
| Blue | `#3478F6` | `#5D93F8` | `#E1EBFE` | `#5D93F826` | `#E1EBFE` | `#272F3E` |
| Purple | `#7952F1` | `#9475F4` | `#E7E1FA` | `#9475F426` | `#E7E1FA` | `#302B3E` |
| Pink | `#EC1F66` | `#F04C85` | `#FBD9E4` | `#F04C8526` | `#FBD9E4` | `#3D252D` |
| Gray | `#A0A0A0` | `#B3B3B3` | `#F0F0F0` | `#B3B3B326` | `#F0F0F0` | `#343434` |
| Brown | `#795749` | `#94796D` | `#E7E0DE` | `#94796D26` | `#E7E0DE` | `#302C2A` |
| Default | theme text | theme text | theme highlight | theme highlight | theme highlight | theme highlight |

##### Flexoki

| Color | Text: light | Text: dark | Highlight: light | Highlight: dark | Light: what you see | Dark: what you see |
|---|---|---|---|---|---|---|
| Red | `#AF3029` | `#D14D41` | `#AF302926` | `#D14D4126` | `#F3E0DF` | `#392523` |
| Orange | `#BC5215` | `#DA702C` | `#BC521526` | `#DA702C26` | `#F5E5DC` | `#3A2A20` |
| Yellow | `#AD8301` | `#D0A215` | `#AD830133` | `#D0A21526` | `#EFE6CC` | `#39321D` |
| Green | `#66800B` | `#879A39` | `#66800B26` | `#879A3926` | `#E8ECDB` | `#2E3022` |
| Blue | `#205EA6` | `#4385BE` | `#205EA626` | `#4385BE26` | `#DEE7F2` | `#242D36` |
| Purple | `#5E409D` | `#8B7EC8` | `#5E409D26` | `#8B7EC826` | `#E7E3F0` | `#2E2C37` |
| Pink | `#A02F6F` | `#CE5D97` | `#A02F6F26` | `#CE5D9726` | `#F1E0EA` | `#382730` |
| Gray | `#6F6E69` | `#878580` | `#6F6E6926` | `#87858026` | `#EAE9E9` | `#2E2D2D` |
| Brown | `#8B6A4F` | `#A88B6E` | `#8B6A4F26` | `#A88B6E26` | `#EEE9E5` | `#332E2A` |
| Default | theme text | theme text | theme highlight | theme highlight | theme highlight | theme highlight |

##### Catppuccin

| Color | Text: light | Text: dark | Highlight: light | Highlight: dark | Light: what you see | Dark: what you see |
|---|---|---|---|---|---|---|
| Red | `#D20F39` | `#F38BA8` | `#D20F3926` | `#F38BA826` | `#F8DBE1` | `#3E2E33` |
| Orange | `#FE640B` | `#FAB387` | `#FE640B26` | `#FAB38726` | `#FFE8DB` | `#3F342E` |
| Yellow | `#DF8E1D` | `#F9E2AF` | `#DF8E1D33` | `#F9E2AF26` | `#F9E8D2` | `#3F3B34` |
| Green | `#40A02B` | `#A6E3A1` | `#40A02B26` | `#A6E3A126` | `#E3F1DF` | `#323B32` |
| Blue | `#1E66F5` | `#89B4FA` | `#1E66F526` | `#89B4FA26` | `#DDE8FE` | `#2E343F` |
| Purple | `#8839EF` | `#CBA6F7` | `#8839EF26` | `#CBA6F726` | `#EDE1FD` | `#38323E` |
| Pink | `#EA76CB` | `#F5C2E7` | `#EA76CB26` | `#F5C2E726` | `#FCEBF7` | `#3E363C` |
| Gray | `#7C7F93` | `#9399B2` | `#7C7F9326` | `#9399B226` | `#EBECEF` | `#2F3034` |
| Brown | `#DC8A78` | `#F2CDCD` | `#DC8A7826` | `#F2CDCD26` | `#FAEEEB` | `#3E3838` |
| Default | theme text | theme text | theme highlight | theme highlight | theme highlight | theme highlight |

##### Highlighter

| Color | Text: light | Text: dark | Highlight: light | Highlight: dark | Light: what you see | Dark: what you see |
|---|---|---|---|---|---|---|
| Red | `#C62828` | `#FF9E97` | `#FFC4C0` | `#6B2A27` | `#FFC4C0` | `#6B2A27` |
| Orange | `#C25E00` | `#FFB36B` | `#FFD59E` | `#6B4214` | `#FFD59E` | `#6B4214` |
| Yellow | `#8D7300` | `#FFF176` | `#FFF59D` | `#5E5413` | `#FFF59D` | `#5E5413` |
| Green | `#2E7D32` | `#9CF0B8` | `#C6F6D5` | `#1F5A36` | `#C6F6D5` | `#1F5A36` |
| Blue | `#0D63B5` | `#8FD3FF` | `#B3E5FC` | `#1C4E6E` | `#B3E5FC` | `#1C4E6E` |
| Purple | `#7B1FA2` | `#DDA8F0` | `#E6C3F0` | `#4E2A60` | `#E6C3F0` | `#4E2A60` |
| Pink | `#C2185B` | `#FF9EC4` | `#FFC1DA` | `#6A2645` | `#FFC1DA` | `#6A2645` |
| Gray | `#5F6368` | `#BDBDBD` | `#E3E3E3` | `#4A4A4A` | `#E3E3E3` | `#4A4A4A` |
| Brown | `#795548` | `#D7B899` | `#E9D6BE` | `#5A4636` | `#E9D6BE` | `#5A4636` |
| Default | theme text | theme text | theme highlight | theme highlight | theme highlight | theme highlight |

</details>

### Underline style and per-comment overrides

- **Annotation style**: mark commented text with a highlight only, an underline only, or both.
- Use a comment's **⋯** menu to change the color or style of that single comment.

![Per-comment color and style menu](docs/screenshots/comment-menu.webp)

### Comment from a selection toolbar

Pair this fork with [Notion Selection Toolbar](https://github.com/jiwooroh/notion-selection-toolbar), another plugin of mine. Select text in a note and choose **Comment** from its floating toolbar to start a comment.

![Comment button in Notion Selection Toolbar](docs/screenshots/selection-toolbar.png)

### Card views

Switch how comments look from **💬** in the status bar at the bottom of Obsidian: the card view, the card color indicator, the highlight style, and whether resolved comments show. The same choices are in settings, and every change applies right away.

![Comment style menu in the status bar](docs/screenshots/status-menu-0.2.19.jpg)

Card views:

- **Default**: full cards with author, date, buttons, and reactions.
- **Compact**: only the comment text; click a card to see its buttons.
- **PDF style**: like a PDF reader. Each comment is a small note icon in its color right next to the text. Hover it to see the first line, and click the icon or the highlight to open the card beside it. Press Escape, click elsewhere, or click the icon again to close it.

![PDF style card view](docs/screenshots/pdf-style-0.2.14.jpg)

**Card color indicator** shows each card's highlight color as a line on the left, a colored card, a dot, or nothing, so you can tell which card belongs to which text. Set the line's thickness (**Indicator line thickness**) and how strongly a colored card is filled (**Colored card strength**) in settings.

Focus borders, the comment you're writing, and selected items use a neutral gray instead of your theme's accent color, so the only colors beside your note are the comments' own.

![Reply box with a neutral gray focus border](docs/screenshots/neutral-focus-0.2.19.jpg) In the sidebar, pick one or more colors under Open / Resolved / All to see only those comments.

### Comments in PDF export

When you export a note to PDF, each commented passage is highlighted, and its comment (with replies) is printed beside it in a right-hand margin column, in the same color and kept on one page. Comments on nearby lines stack one below the other without overlapping. Turn it off with **Show comments in PDF export** in settings, or run **Toggle comments in PDF export** from the command palette. Resolved comments are included only when **Show resolved comments** is on.

### Narrow window layout

When the window is too narrow for the margin, comment cards hide and appear when you hover over the highlighted text (on iPad: tap it), so the note keeps its full width. On iPad this happens when the pane is narrower than about 690px, for example in Split View or Slide Over.

![Narrow window layout](docs/screenshots/narrow-layout.png)

### Profile photo

In settings, set **Profile photo** to an image from your vault (**Choose…**) or an image link. It shows as a small round photo next to your name on your own comments and replies. Turn off **Show my profile** to hide your name and photo on your comments.

### Hide author names

Turn off **Show author names** in settings to hide who wrote each comment and reply, on comment cards and in highlight hover previews.

### Long comments

Long comments show in full when there's room. A comment folds to a "more" preview only when it would run into the next card, or when it's taller than the window (then it offers **Open in sidebar →**). Use **less** / **more** to fold or unfold one yourself; your choice stays until you click the other.

### iPad support

![Comment cards beside the note on iPad](docs/screenshots/ipad-0.2.12.webp)

- iPad shows comment cards in the margin, like desktop. When a note has comments, the text narrows so the column fits beside it. In a narrow pane (Split View, Slide Over), cards hide and appear when you tap a highlight.
- Cards are compact on iPad: a 270px column, tighter spacing, and smaller buttons, sitting evenly between the text and the screen edge.
- Each comment shows just **React** and **⋯**. **Resolve** is in the **⋯** menu; tap the card to reply.

Phones show highlights only, and you read and add comments in the sidebar and a pop-up.

### Reliable Reading view

![Comment cards beside highlights in Reading view on Mac](docs/screenshots/mac-0.2.12.jpg)

Comments show in Reading view even when the commented text has formatting in it (bold, italic, links, wikilinks, `==highlights==`), crosses a formatting boundary, runs across blockquote or list lines, or overlaps another comment. A comment that lost one of its markers (for example after an edit outside the plugin) is found by the quote saved with it.

### Scrolling and speed

In the editor, comment cards scroll exactly with the text, without re-measuring on every scroll frame. Highlights on formatted text appear together with the text as you scroll or type, and hovering a highlight doesn't re-lay out the margin.

### Smaller touches

- Comment boxes grow as you type.
- Comments use the interface font, even in notes with their own font (a serif cssclass, for example).
- A comment on bold or other formatting at the start of a line no longer breaks that line's formatting.
- Click your own comment text to edit it.

## Original features

### Comments and storage

- Store comments inside Markdown files without a separate database.
- Add comments to prose, inline code, tables, and selected lines in fenced code blocks.
- Save an empty comment and highlight its selected text.
- Reply (click the card), resolve, reopen, edit, delete, or react to a comment.
- Write Markdown in comments, including links, lists, bold text, and code spans.
- Use the same notes on desktop and mobile.

### Views and controls

- Show comment cards in Live Preview, Source view, and Reading view.
- Open long comments in the sidebar.
- Filter the sidebar by open, resolved, or all comments.
- Hide all comments or hide resolved comments.

## Comment format

The plugin uses an anchor pair and a comment block:

```markdown
We should <!--c:k3f9-->ship on Friday<!--/c:k3f9--> regardless of the QA timeline.
<!--co:k3f9 by:kyle at:2026-06-17T10:00:00.000Z status:open quote:"ship on Friday"
kyle (2026-06-17T10:00:00.000Z): I thought we agreed Thursday?
sam (2026-06-17T10:05:00.000Z): Thursday is better for QA.
-->
```

The `<!--c:ID-->` and `<!--/c:ID-->` markers identify the selected text. The matching `<!--co:ID ...-->` block stores the comment thread.

Markdown renderers hide these HTML comments. Tools that read the source file can find each comment and its selected text.

Deleting a comment removes only its markers and its comment block. The selected text, and the line breaks around it, stay exactly as they were.

Comments on fenced code blocks use the same format. The comment block also stores the selected line range and exact code text.

A comment's color or style override (set from its **⋯** menu) is stored in the same header, for example `color:blue style:underline`.

A suggested edit (Suggesting mode) is a comment with `suggest:insert` or `suggest:delete` in its header. The anchored text is the suggested addition, or the text suggested for deletion:

```markdown
We ship <!--c:d4k2-->on Friday<!--/c:d4k2--><!--c:a9x1-->on Thursday<!--/c:a9x1--> after QA.
<!--co:d4k2 by:sam at:2026-06-17T10:00:00.000Z status:open suggest:delete quote:"on Friday"
-->
<!--co:a9x1 by:sam at:2026-06-17T10:00:00.000Z status:open suggest:insert replaces:d4k2 quote:"on Thursday"
-->
```

`replaces:` links an insertion to the deletion it replaces; the pair shows as one **Replace** card.

Other Markdown renderers hide the markers and show both the suggested addition and the text suggested for deletion, so nothing is lost before a suggestion is resolved.

An empty comment uses the same markers. Its comment block has no thread lines:

```markdown
We should <!--c:h7k2-->ship on Friday<!--/c:h7k2--> regardless of the QA timeline.
<!--co:h7k2 by:kyle at:2026-06-17T10:00:00.000Z status:open quote:"ship on Friday"
-->
```

## Install

Notion-style Comments requires Obsidian 1.7.2 or newer. It supports desktop and mobile.

### Community plugins

Install it from Obsidian:

1. Open **Settings → Community plugins**.
2. Select **Browse**.
3. Search for **Notion-style Comments**.
4. Select **Install**.
5. Select **Enable**.

### BRAT

Use BRAT to install a pre-release build:

1. Install **BRAT** from Community plugins.
2. Enable **BRAT**.
3. Run **BRAT: Add a beta plugin for testing**.
4. Enter `jiwooroh/notion-document-comments`.
5. Enable **Notion-style Comments** in Community plugins.

BRAT installs the latest GitHub release and checks for updates.

### Manual install

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/jiwooroh/notion-document-comments/releases).
2. Copy the files to `<your-vault>/.obsidian/plugins/notion-style-comments/`.
3. Restart or reload Obsidian.
4. Enable **Notion-style Comments** in Community plugins.

Create the `notion-style-comments` directory if it does not exist.

### Build from source

```bash
git clone https://github.com/jiwooroh/notion-document-comments
cd notion-document-comments
npm install
npm run build
```

Copy or link `main.js`, `manifest.json`, and `styles.css` to `<your-vault>/.obsidian/plugins/notion-style-comments/`.

Then enable **Notion-style Comments** in Community plugins.

## Use the plugin

### Add a comment in an editing view

1. Select text or one or more lines in a fenced code block.
2. Run **Add comment** from the command palette or your configured editor menu.
3. Write the comment in the margin composer.
4. Press Enter to save the comment.

Press Shift+Enter to add a line break. On a phone, use the dialog to save the comment.

### Add an empty comment

Notion-style Comments disables empty comments by default.

1. Open **Settings → Notion-style Comments**.
2. Enable **Allow empty comments**.
3. Select text and run **Add comment**.
4. Leave the comment field empty.
5. Press Enter on desktop or tablet, or select **Empty comment** on a phone.

The plugin highlights the selected text and shows a comment card. The card shows **Empty** until you add text.

Select **Empty** to add the first comment text. Use the card menu to delete the empty comment.

You can also select all the highlighted text and run **Add comment** again. Write text to add the first comment. Submit the empty field to delete it.

When **Allow empty comments** is off, an empty field closes without a change.
Existing empty comments remain available. You can add text or delete them.

### Add the command to the right-click menu

The optional [Commander plugin](https://community.obsidian.md/plugins/cmdr) can add commands to the editor menu.

#### Install Commander

1. Install **Commander**.
2. Enable **Commander**.

#### Configure the editor menu

1. Open **Settings → Commander**.
2. Select **Editor Menu**.
3. Select **Add command**.
4. Search for `Notion-style Comments: Add comment`.
5. Select the command.
6. Choose an icon.

The command now appears at the bottom of the editor right-click menu. Select text before you use it.

### Add a comment in Reading view

1. Select text in the active note.
2. Run **Add comment in reading view**.
3. Write the comment.
4. Save the comment.

The Reading view command cannot add comments to embedded content.

### Manage a comment

Click a card to open its reply field. Each comment has **react** and **resolve** buttons, plus a **⋯** menu to change the comment's color or style, or delete it. On iPad, only **react** and **⋯** are shown and **resolve** is in the **⋯** menu. Click your own comment text to edit it.

Use the **Open comments sidebar** command or ribbon icon to show all comments in the active note.

Use **Toggle comments** to show or hide all cards and highlights. Use **Toggle resolved comments** to show or hide resolved comments. Use **Toggle comments in PDF export** to include or leave out comments when exporting to PDF.

### Suggest edits

1. Click the ✏️ button in the ribbon (or **✏️ Editing** in the desktop status bar), or run **Toggle suggesting mode**. It turns into 💡 while suggesting.
2. Edit the note. Additions and deletions become suggestions with their own cards.
3. Use **✓** or **✕** on a card to accept or reject one suggestion, or run **Accept all suggestions in this note** / **Reject all suggestions in this note**.

### Set the author

Open **Settings → Notion-style Comments**. Set **Author** to the name that the plugin adds to new comments.

The plugin uses `me` when the Author setting is empty. Your profile photo and **Show my profile** apply to comments written under this name.

## Settings

| Setting | What it does | Default |
|---|---|---|
| Author | Name added to your new comments | `me` |
| Suggestions | Turn the suggestion features (Suggesting mode, its switches and commands) on or off. Existing suggestions still show and can be resolved | On |
| Editing mode | Editing (change the text) or Suggesting (edits become suggestions); also in the status bar | Editing |
| Profile photo | Small round photo next to your name on your own comments (vault image or link) | None |
| Show comments | Show the comment cards and highlights | On |
| Show my profile | Show your name and photo on your own comments | On |
| Show author names | Show who wrote each comment and reply, on cards and hover previews | On |
| Show resolved comments | Keep resolved comments visible | Off |
| Allow empty comments | Let a comment be saved without text (highlight only) | Off |
| Comment card view | Default, Compact, or PDF style (also in the status bar) | Default |
| Card color indicator | How a card shows its highlight color: line, colored card, dot, or nothing | Line |
| Show comments in PDF export | Print comments in a margin column when exporting to PDF | On |
| Annotation style | Highlight, Underline, or Highlight + underline | Highlight |
| Color scheme | Palette for the 9 colors: Notion, Apple, Flexoki, Catppuccin, or Highlighter | Notion |
| Highlight color | Theme default or one of the scheme's 9 colors | Theme default |
| Highlight intensity | How bold the highlight color is (0% = the scheme's exact color) | 0% |
| Custom highlight colors | Your own hex for each color, per light/dark theme | The scheme's palette |

## Desktop, tablet, and phone behavior

Desktop and tablet (iPad) views show cards in a margin beside the note. The cards align with their selected text and avoid overlaps. On iPad the text always narrows to make room for the column; on desktop a very narrow window hides cards until you hover a highlight.

Phone views show the highlights without a margin. Use the sidebar to read and manage comments there.

Phones use a dialog for new comments. The stored comment format stays the same on all devices.

## Agent support

This repository includes an agent skill for the comment format:

```text
skills/document-comments/
```

The skill explains how to read and edit comments without damaging their markers. It also includes a validation script:

```bash
python3 skills/document-comments/scripts/validate_comments.py path/to/file.md
```

## Privacy

The plugin does not use the network, telemetry, or accounts. It stores all comment data in the note.

## Known limitations

- In Reading view, cards follow scrolling a moment behind the text (in the editor they move exactly with it).
- Reading view cannot add a comment to text inside an embed.
- Overlapping comments display correctly, but comments on the same words can be difficult to manage.
- The sidebar shows an orphaned comment when no matching selected text remains.
- Live Preview table highlights require browser support for CSS Custom Highlight.
- Suggesting mode tracks typing, deleting, pasting, and dragging text. Changes made by commands or other plugins (for example, a formatting command that rewrites the line) are applied directly.
- Suggesting mode is one setting for all notes, not a per-note mode.

## Development

```bash
npm install
npm run dev
npm run build
npm run check
npm test
```

- `npm run dev` watches the source files and rebuilds `main.js`.
- `npm run build` checks types and creates a production bundle.
- `npm run check` checks formatting, lint rules, types, and tests.
- `npm test` runs the test suite.

### Release

Update `manifest.json`, `package.json`, `versions.json`, and `CHANGELOG.md` before a release. The tag must match the version in `manifest.json` exactly, with no leading `v`.

Build, then create the GitHub release with the plugin files attached, using that version's CHANGELOG section as the notes:

```bash
npm run build
gh release create 0.2.9 --title 0.2.9 --notes "…" main.js manifest.json styles.css
```

## License

Notion-style Comments uses the MIT License. See [LICENSE](LICENSE).
