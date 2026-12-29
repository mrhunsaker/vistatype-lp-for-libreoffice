<!-- Copy of GoogleDoc/docs/user-guide.md made by tools/build_reference.py. -->

# VistaType Large Print for Google Docs — User Guide

## Known defect in the cleanup rules

Some cleanup rules use `$1` and `$2` with `replaceText`, and Google documents that capture groups are not
supported there. Punctuation preceded by a space, and typed fractions such as 1/2, may be replaced wrongly by
**Prepare document**, **Run all safe cleanup**, **Clean repeated spaces** and **Normalize dashes and fractions**.
Try them on a copy and check the punctuation. This has not yet been run in Google Docs.

Every button and function is defined in the [complete reference](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/GoogleDoc/docs/reference.md).

## Purpose and scope
VistaType is a native Google Apps Script add-on that applies large-print typography and provides document cleanup, table, image, list, page-margin, contents, and print-page-reference tools. It is a port of selected LibreOffice functionality, not an execution environment for LibreOffice UNO macros. Google Docs has a different document model and pagination engine.

## Safety before conversion
1. Use **File → Make a copy** and work on the copy. Most operations affect the document body; **Set selected text size** is the exception and affects only the current selection.
2. Keep the original unchanged until you have reviewed the result.
3. Check the whole document after formatting. Google Docs can repaginate when fonts, margins, or text sizes change.
4. Add Atkinson Hyperlegible Next if available in your Google Docs font picker. If not, select another readable sans-serif font.

## Install from source
1. Open [Google Apps Script](https://script.google.com/) and create a project.
2. Add every .gs file from the release ZIP. Preserve the modules files as separate Apps Script script files (the file names may omit the extension in the editor).
3. Enable the appsscript.json manifest in Project Settings and copy the release manifest into it.
4. Save, select **Deploy → Test deployments**, and select **Google Docs** as the host application.
5. Install/open the test deployment in a Google Doc and open VistaType from the Workspace add-on side panel.
6. Confirm that the **Google Docs API** is enabled in the Apps Script project's associated Google Cloud project. The manifest declares the Advanced Google Docs service as `Docs`.
7. Review the requested documents.currentonly and script.container.ui permissions before authorizing.

The release ZIP contains Apps Script source and a manifest. It is not an installable Marketplace package and does not deploy a script project to your account. Marketplace distribution requires separate Google Cloud project, OAuth verification, listing, and publisher steps.

The API-backed features use Google's [`documents.batchUpdate` request model](https://developers.google.com/workspace/docs/api/reference/rest/v1/documents/request), including [`pinTableHeaderRows`](https://developers.google.com/workspace/docs/api/reference/rest/v1/documents/request#PinTableHeaderRowsRequest), [`updateSectionStyle`](https://developers.google.com/workspace/docs/api/reference/rest/v1/documents/request#UpdateSectionStyleRequest), [`updateDocumentStyle`](https://developers.google.com/workspace/docs/api/reference/rest/v1/documents/request#UpdateDocumentStyleRequest), [`createHeader`](https://developers.google.com/workspace/docs/api/reference/rest/v1/documents/request#CreateHeaderRequest), [`createFooter`](https://developers.google.com/workspace/docs/api/reference/rest/v1/documents/request#CreateFooterRequest), [`insertSectionBreak`](https://developers.google.com/workspace/docs/api/reference/rest/v1/documents/request#InsertSectionBreakRequest), and [`updateTableCellStyle`](https://developers.google.com/workspace/docs/api/reference/rest/v1/documents/request#UpdateTableCellStyleRequest), [`updateTableColumnProperties`](https://developers.google.com/workspace/docs/api/reference/rest/v1/documents/request#UpdateTableColumnPropertiesRequest), and [`updateTableRowStyle`](https://developers.google.com/workspace/docs/api/reference/rest/v1/documents/request#UpdateTableRowStyleRequest).

## Prepare a document
Open the VistaType side panel. Enter a body size from 14 through 42 points (18 pt is the default), then choose **Prepare document** or **Apply large-print styles**. Both actions apply typography; only **Prepare document** changes all four body margins to 0.75 inch. **Apply large-print styles** preserves the document's existing margins.

The preparation action:
- Sets all four body margins to 0.75 inch. It does not change paper dimensions.
- Applies Atkinson Hyperlegible Next and the selected body size to text runs.
- Increases title and heading sizes and applies VistaType heading colors.
- Applies 1.2 line spacing and paragraph spacing.
- Runs conservative spacing and typography cleanup.
- Applies alternating pale-yellow and white table-row backgrounds.

## Available tools

### Text cleanup
- **Run all safe cleanup:** removes repeated spaces, leading/trailing spaces, zero-width spaces, and nonbreaking spaces; normalizes punctuation spacing; changes common fractions, ellipses, and double hyphens. It preserves blank paragraphs and tab stops because they may carry intentional layout information.
- **Remove empty paragraphs (manual):** separately removes blank body paragraphs. This can change layout; use only on a copy and review the result.
- **Collapse blank paragraph runs:** reduces each run of two or more consecutive space-only body paragraphs to one. It preserves tabs, nonbreaking spaces, table-cell paragraphs, and the required terminal paragraph.
- **Clean repeated spaces:** normalizes repeated spaces, paragraph-edge spaces, and punctuation spacing without changing tab stops.
- **Convert tabs to spaces:** explicitly replaces tab runs with a single space. This can damage manually aligned contents and tabular text; inspect the result.
- **Replace underlined tabs with underscores:** replaces only tab characters that are underlined with an underlined underscore. Ordinary tabs remain unchanged. The operation covers body text and table cells, not headers, footnotes, or floating frames.
- **Remove tab/space combinations:** removes adjacent ordinary spaces plus tabs, and tabs plus ordinary spaces, in either order. It does not change unrelated spaces or paragraph tab stops.
- **Normalize dashes and fractions:** normalizes common fractions, ellipses, and double hyphens.
- **Normalize ordinal superscripts:** returns numeric `st`, `nd`, `rd`, and `th` suffixes to the text baseline when they are currently superscripted. It preserves the suffix characters and leaves already-baseline suffixes unchanged.
- **Convert italics to bold solid underline (approximation):** converts italic body/table text to upright bold text with a solid underline, leaving spaces and common punctuation un-underlined. The source uses dashed underline, which Google Docs does not expose; this is an explicitly documented approximation.
- **Collapse repeated underscores:** reduces each run of two or more underscores to one. This shortens fill-in lines; run only when intended.
- **Insert 40-character fill-in line at cursor:** inserts 40 underlined underscores at the current cursor in paragraph/list-item text, adding one leading space only when an ordinary space does not already precede the cursor. It requires a collapsed cursor position; non-collapsed selections and non-text positions are not handled.
- **Append 40-character fill-in line:** appends 40 underlined underscores to the end of the document, adding one leading space only when the preceding text does not already end in a space.
- **Fill to right margin (60-character fallback):** inserts 60 underlined underscores at the cursor using the same leading-space rule. This is a fixed-width fallback; Google Docs does not expose Writer's live cursor-to-margin measurement, so it may not end exactly at the right margin.
- **Remove square bullet characters:** removes square-shaped bullet glyphs from text. This is separate from list conversion and can remove intentional square symbols.
- **Show hyperlink addresses as text:** replaces linked text with the target URL and removes the hyperlink.
- **Show hyperlink addresses as clickable links:** replaces linked text with the target URL and keeps that URL clickable.
- **Remove hyperlink formatting:** removes hyperlink targets while preserving visible text.
- **Make white text visible:** changes pure white text runs to black for print visibility.

Review cleanup results in context. Some replacements are intentionally conservative; they do not attempt to infer every publisher-specific convention.

### Styles and paragraphs
- **Apply large-print styles:** applies the requested body size, heading size hierarchy, VistaType heading colors, font, paragraph spacing, and line spacing. It does not change page margins.
- **Set selected text size:** applies the entered 14–42 pt size only to the current text selection, including partial text runs. Select text before running it; if no text is selected, nothing changes.
- **Normalize heading styles:** standardizes spacing around built-in heading paragraphs.
- **Reset direct font sizes:** applies the default 18 pt font to all text runs. This is a broad operation and may remove intentional size differences.
- **Inspect large-print settings:** reports the most common observed text font and size, page dimensions, and margins without changing the document. Font and size values are sampled from text runs; Google Docs does not expose the Writer page-style object.
- **Normalize list indentation:** applies the VistaType negative first-line indent for the selected body size to native Google Docs list items. Choose an even body size from 14 through 42 pt. Ordinary paragraphs and imported custom paragraphs that are not native list items are left unchanged.
- **Title case selected paragraph(s):** applies VistaType title-case rules to selected text-only paragraphs. The first and last words are capitalized; listed small words remain lowercase in the middle. Select the paragraphs first. Paragraphs with inline images or other non-text children are skipped. Replacing text can flatten mixed character formatting.

### Tables and lists
- **Yellow-on-white table bands:** alternates pale-yellow and white rows.
- **Grayscale table bands:** uses gray header and alternating gray/white rows.
- **High-contrast table bands:** alternates black/yellow and yellow/black rows.
- **Clear table cell backgrounds (white fill):** sets all table cell backgrounds to white. This removes visible banding on a white page but does not restore each cell's prior background or text color.
- **Fill empty table cells:** places a space in empty cells so the cell is visibly retained.
- **Remove blank lines before tables:** removes consecutive blank paragraphs immediately before each top-level table. It leaves nonblank paragraphs and content after tables unchanged.
- **Clean simple table text:** normalizes rectangular top-level tables whose cells contain plain text: tabs and line breaks become spaces, repeated spaces collapse, and edge spaces are trimmed. Irregular rows, nested tables, links, images, and other non-text elements are skipped. Changed cells are rebuilt as plain text, so their rich character formatting may be flattened.
- **Format table headers:** formats the first row as a colored, bold header.
- **Format first-column row headers:** formats the first cell in each row as a colored, bold row header.
- **Style first table header with high contrast:** uses the Docs API to apply a dark high-contrast background, white bold text, vertical centering, and cell padding to the first row of the first top-level table.
- **Band first table rows using Docs API:** applies a dark first-row fill and alternating pale-yellow/white fills with consistent cell padding to each row of the first top-level table. This is a cell-background operation; it does not reconstruct merged cells or apply rich text formatting to body cells.
- **Distribute first table columns evenly:** asks the Docs API to distribute the first top-level table's column widths evenly. This changes column geometry, not cell content.
- **Set first-table border width:** applies a solid black border of the entered width (0.5–3 pt) to all four edges of every cell in the first top-level table. It does not alter cell contents or style other tables. Shared cell borders are subject to the Docs API's adjacent-border update behavior; inspect the table after applying.
- **Set all table border widths:** uses the same 0.5–3 pt input to apply solid black borders to every top-level table in the first document tab. Nested tables are not included.
- **Keep first table rows intact across pages / Allow first table rows to split:** sets or clears the Docs API row-level prevent-overflow property for every row in the first top-level table. This discourages rows from splitting across page or column boundaries; it is not a Writer keep-with-next chain and may increase white space.
- **Check table integrity:** reports ragged rows, empty cells, nested tables, and empty rows/tables without modifying document content.
- **Convert tables to accessible text:** converts rectangular top-level tables into labeled paragraphs. It emits the first row as a `Headers:` line and retains every data-row cell (including explicit blank values). Empty, zero-column, or ragged tables are skipped. Before any eligible table is replaced, all eligible tables are checked for nested tables, inline images, inline drawings, hyperlinks, and unsupported embedded elements; if any are found, the action stops without replacing any table. The replacement is text-only and removes the original table. Use only on a copy.
- **Transpose first table:** transposes the first top-level table after checking that it is rectangular and contains no nested tables, inline images, drawings, hyperlinks, or unsupported embedded elements. It replaces the source with a text-only table; merged-cell semantics and rich formatting are not preserved. Unsupported content is rejected before replacement.
- **Repeat first table header row / Stop repeating first table header row:** uses the Advanced Google Docs API to pin or unpin the first row of the first top-level table in the first document tab. This is the native repeating-header behavior, not visual header formatting.
- **Table to one paragraph per cell:** replaces the first top-level table with one body paragraph for every cell in row-major order. Empty cells become empty paragraphs. This is a text-only conversion; ragged tables and cells containing nested tables, images, drawings, hyperlinks, or unsupported embedded elements are rejected without changing the source. Merged-cell structure may not be exposed reliably and is not reconstructed. If insertion or source removal fails, inserted paragraphs are rolled back.
- **Convert first table to row text:** replaces the first rectangular top-level table with one paragraph per nonempty source row, joining nonempty cell text with an em dash. Empty cells are omitted. It does not retain cell styles or create native Google Docs list items.
- **Convert first table with column labels:** treats the first row as column headings, drops that heading row, and emits one paragraph per data cell prefixed by its heading (for example, `Age: 36`). Empty values are labeled `(blank)`. This is a basic text-only transformation, not the full Writer row/column-header workflow; it does not add the legacy transcriber note, apply List/List 2 paragraph styles, or preserve images/embedded objects.
- **Reflow first table to 2 columns / 3 columns:** flattens the first top-level table in row-major order and rebuilds it as a two- or three-column table. The final row is padded with empty cells as needed. This is text-only; cell formatting and embedded content are not preserved. Ragged tables and cells containing nested tables, images, drawings, hyperlinks, or unsupported embedded elements are rejected. Merged-cell structure may not be exposed reliably and is not reconstructed. Work on a copy.
- **Convert list items to plain text:** replaces top-level list items with paragraphs containing their visible bullet or numbering glyphs (including sequential Arabic, Latin, and Roman numbering) and retains exposed indentation. This removes native list semantics; use only when materialized text is required.

### Page layout and graphics
- **US Letter page presets:** set the actual page dimensions to US Letter (8.5 × 11 inches) and all four margins to 1 inch, 0.75 inch, or 0.5 inch. These presets use the Advanced Google Docs API; they are separate from **Prepare document**, which changes margins only.
- **US Letter landscape and tablet presets:** choose a tablet preset from the **Tablet page preset** dropdown and select **Apply tablet page preset**. Available form factors include iPad mini, iPad 11-inch, iPad Pro 11-inch, iPad Air/Pro 13-inch, and legacy 9.7-, 10.1-, 10.2-, 10.5-, and 11-inch tablets, each in portrait and landscape. Tablet presets use 0.2-inch margins. Mirrored/bound-book margins are not supported.
- **Insert page breaks before Heading 1:** inserts a page break before each top-level Heading 1 paragraph. Review the result and remove any unwanted breaks.
- **Keep headings with next and keep heading lines together:** applies the Docs API pagination properties to title and Heading 1–6 paragraphs in the first document tab, including headings inside tables. This is a document-wide heading policy, not a per-paragraph toggle.
- **Set all sections to 2 page columns / 3 page columns / Restore 1 page column:** uses the Advanced Google Docs API to set actual section column properties across all sections in the first document tab. Google Docs supports up to three columns. This changes page layout; it is not the same as the table-reflow actions, which create tables.
- **Append text to document header / footer:** creates a document-level default header or footer if one does not exist, then appends the entered text. Existing text is retained; the action does not replace it or generate dynamic page numbers.
- **Remove all headers and footers:** deletes every header and footer segment in the first document tab. This is destructive; use a copy if existing header/footer content may be needed.
- **Append text to section header / footer:** enter a 1-based section number (section 1 is the document's first section) and text. The action creates a separate default header/footer for that section when needed, or appends to its existing section-specific segment. Create the desired section break first. If a section has no separate header/footer, the action does not overwrite the preceding section's content; it creates a new segment for the selected section. Use a duplicate document and inspect all pages after changing section headers or footers.
- **Append next-page section break / Append continuous section break:** inserts a real Docs API section break at the end of the first document tab. The action does not insert at the current cursor or selection. Review the resulting pagination and section properties before applying section-specific formatting.

The section-header workflow is:

```mermaid
flowchart TD
 A[Insert a next-page or continuous section break] --> B[Identify the 1-based section number]
 B --> C{Section exists and document uses Pages mode?}
 C -->|No| D[Stop without changing the document]
 C -->|Yes| E{Section has its own default header or footer?}
 E -->|Yes| F[Append text to that section segment]
 E -->|No| G[Create a section-specific default segment]
 G --> F
 F --> H[Inspect pagination and all section headers and footers]
```

- **Resize oversized images:** scales inline images wider than the preset content width down proportionally. It does not enlarge small images or resize floating drawings.
- **Insert captions from image descriptions:** adds the image's alt description as a centered caption paragraph. Review placement, especially for images in tables or multi-image paragraphs.

### Contents and print-page references
- **Clean table of contents:** normalizes repeated spaces and paragraph spacing in native Google Docs table-of-contents elements. For manually typed contents, it limits cleanup to detected entries with dotted leaders or tab-separated page numbers, preserves tab leaders, and stops at the first non-entry paragraph. It does not regenerate a live table of contents.
- **Append $pg marker:** appends a red/pink $pg N marker to the end of the document. Move it manually to the intended location.
- **Remove $pg tag from selected paragraph(s):** removes a leading `$pg` or `$pg[[*ii*]]` marker from selected text-only paragraphs and retains the remaining paragraph text. Select the target paragraphs first.
- **Color $pg tags red:** colors each literal `$pg` marker red in body text, including table cells. It changes only the marker characters, not the page number or surrounding text.
- **Count tagged page references:** reports how many body paragraphs/list items contain one or more `$pg` markers. Multiple markers in one paragraph count once.
- **Find likely page references:** lists paragraphs that resemble numeric or Roman-numeral page references. This is a candidate scan, not automatic page detection.
- **Validate $pg markers:** counts markers and flags missing values or numbers outside the supported 1–4 digit range.

### Compatibility report
The report counts body paragraphs, list items, text elements, tables, nested and ragged tables, inline images with missing alt descriptions, inline drawings, footnotes, unsupported elements, and the presence of header/footer sections. It cannot determine final pagination or reliably inspect floating drawings and text boxes; review those manually.

## Known limitations compared with LibreOffice
Google Docs does not expose every UNO capability through Apps Script DocumentApp. This edition does not currently implement:
- Mirrored/bound margins, page-color/display modes, tab-stop presets, and tablet presets beyond the iPad 11-inch portrait/landscape options.
- Reliable keep-with-next / keep-lines-together controls, section-break insertion at the current cursor/selection, dynamic page-number fields, or automatic page-number/pagination detection.
- Floating image/text-box conversion, automatic text-frame extraction, or advanced image anchoring.
- Writer-specific table workflows not currently reproduced: row-only table-to-list conversion with image-aware list grouping; row-and-column-header conversion that prefixes values with header labels and applies distinct first-column formatting; exact transcriber-note insertion and conditional empty-cell disclosures; table-cell keep-with-next grouping; configurable header case/color; document-wide or per-table border scaling beyond the first-table uniform 0.5–3 pt solid-black border action; and image-aware cell styling. Repeating table headers are now available through the Docs API, but that does not reproduce the full Writer table workflow.
- Table operations that replace structures use text-only rectangular top-level tables. Table-to-column-text, row-text, header-labeled conversion, transpose, and two-/three-column reflow reject ragged structures and cells containing nested tables, inline images, drawings, hyperlinks, or unsupported embedded elements. Accessible-text conversion preflights all eligible tables before making any replacement. Replacement operations roll back newly inserted content if the source table cannot be removed. These safeguards reduce partial-loss risks but do not preserve cell formatting, object anchors, embedded content, or nested-table structure; run them on a duplicate.
- Page columns are implemented through Docs API section styling, separately from table reflow. The current actions change all sections in the first document tab. Separate section-break actions append a new section at the end of the first tab; they do not insert a break at the current selection. Page-size presets apply to the first document tab; mirrored/bound margin presets remain unavailable.
- Document-level header/footer actions append static text to the document default segment. Section-specific actions can create or reuse a default header/footer for a numbered section after a section break. Dynamic page-number fields and first-page/even-page header/footer variants are not implemented: the Docs API's createHeader/createFooter request currently exposes only the DEFAULT type.
- Docs API table styling targets the first top-level table. The header action styles its first row; the banding action colors each row; the column action evenly distributes column widths; the border action sets a uniform solid-black 0.5–3 pt border width on every cell edge; and row pagination controls set prevent-overflow. Complex merged-cell layouts require live-document verification.
- Complete Writer hyperlink-formatting parity, small-caps conversion, italic-to-dashed-underline conversion, ABBYY-specific style repair, or all [legacy Word/Writer artifact cleanup](https://vistatypelp.org/). The add-on can display linked addresses as plain text or clickable URL text, but does not reproduce every Writer hyperlink mode. White-text cleanup is available for text runs explicitly colored pure white.
- Automatic template attachment, hidden page-number fields, or Word/LibreOffice compatibility repair.

The add-on uses DocumentApp for core text and document operations and the Advanced Google Docs API for pinned table headers, section columns and breaks, page-size presets, document- and section-specific default header/footer text, and first-table cell formatting. Header/footer actions append static text only; section-break actions append at the end of the first tab; first-page/even-page header/footer variants and dynamic page-number fields remain unavailable through the current createHeader/createFooter request type; and complex merged-cell styling still requires live-document tests. Other deferred capabilities may be revisited through the API, but each needs separate implementation and live-document validation. Google Docs may change pagination independently of VistaType.

## Review checklist
- Confirm body size, font availability, heading hierarchy, and contrast.
- Inspect tables, list semantics, image dimensions, image descriptions, and captions.
- Review headers, footers, page breaks, footnotes, and links.
- Check every $pg marker and the page it refers to.
- Export to PDF and inspect the PDF at 100% and at the intended print size.
- Do not distribute until the complete document has been reviewed.

## Development and release
From the repository root:

~~~bash
python3 -m pip install python-docx
python3 GoogleDoc/tools/build_assets.py --output-dir /tmp/vistatype-google-docs
~~~

Every pushed Git tag (regardless of whether its name starts with `v`) runs the Google Docs release job. It checks Apps Script syntax and mocked behavior, regenerates the editable user-guide DOCX and starter-template DOCX, converts the guide to PDF, and packages the Apps Script source. The GitHub Release publishes the Google Docs source ZIP, PDF guide, editable DOCX guide, starter-template DOCX, and checksums alongside the separate LibreOffice and Apache OpenOffice packages. This is a source/test-deployment package, not an automatic Marketplace deployment.

## License
GPL-3.0-or-later. See the repository-root LICENSE.


## Safety and action decision flow

```mermaid
flowchart TD
 A[Choose source Google Doc] --> B[Make a copy]
 B --> C[Open VistaType side panel]
 C --> D{Action changes document structure?}
 D -->|No| E[Run selected formatting or cleanup action]
 D -->|Yes| F[Check compatibility and action boundaries]
 F --> G{Table and embedded content supported?}
 G -->|No| H[Do not run replacement action]
 G -->|Yes| I[Run action on the copy]
 E --> J[Inspect complete document]
 I --> J
 J --> K[Export PDF and check pagination]
```


## Starter template
The release includes an editable `VistaType-Google-Docs-Template.docx`. Import or open a copy in Google Docs, then verify that Atkinson Hyperlegible Next is available and has not been substituted. The template uses an 18 pt body baseline, 1.2 line spacing, 8 pt after paragraphs, US Letter pages, and 0.75-inch margins. Heading sizes/colors follow the add-on's default large-print hierarchy. The example table uses yellow/white bands and a repeating first row; the document also includes list styles, an image placeholder/caption, and static header/footer branding. Dynamic page numbers should be added in Google Docs after conversion if needed. Google Docs may repaginate the document, so inspect the full result before distribution.
