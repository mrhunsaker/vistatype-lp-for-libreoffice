# Google Docs add-on changelog

## Unreleased — settings inspection and fill-in-line parity
- Added a read-only large-print settings report for the most common observed text font and size, page dimensions, and margins. The report samples text-run formatting and documents the missing Writer page-style object.
- Added the counted fill-in-line command, appending 40 underlined underscores at the document end with a single leading space only when needed. It does not replace content or insert at the current cursor.
- Added list indentation normalization for native Google Docs list items, using the exact discrete first-line indent tiers from the LibreOffice/OpenOffice conversion source and the selected even 14–42 pt body size.
- Added selected-paragraph title casing with the source macro's small-word rules, and selected-paragraph removal of leading `$pg` / `$pg[[*ii*]]` reference tags. Embedded non-text paragraphs are skipped; title-case replacement may flatten mixed character formatting.
- Added page-reference utilities to color each `$pg` marker red and count paragraphs containing tagged references, including multiple tags in one paragraph.
- Added ordinal cleanup that removes superscript formatting from numeric `st`/`nd`/`rd`/`th` suffixes while preserving the characters and all other text.
- Added underlined-tab conversion to underlined underscores and removal of adjacent space/tab combinations in either order. Ordinary un-underlined tabs and unrelated spaces are preserved.
- Added manual blank-paragraph-run collapsing for direct body paragraphs. It retains one blank per run, preserves tab/NBSP paragraphs and table cells, and keeps the terminal paragraph.
- Added the standard 40-character fill-in-line insertion at the active Google Docs cursor, separate from the existing append-at-document-end action. Cursor-position and selection limitations are documented.
- Added a 60-character fixed-width approximation for the fill-to-right-margin action. It uses the source leading-space rule but cannot measure the actual cursor-to-margin distance in Google Docs.
- Added italic-to-bold/upright/solid-underline conversion, excluding spaces and common punctuation from underlining. This is a documented approximation because Google Docs does not expose dashed underline.
- Added mocked runtime and source-integrity coverage and updated the 191-command parity inventory and user documentation.

## Unreleased — Google Docs starter-template formatting parity
- Added a preflighted simple-table text cleanup action for rectangular top-level plain-text tables; irregular, nested, linked, and embedded-content tables are skipped.
- Added a table cleanup action that removes consecutive blank paragraphs immediately before each top-level table, with mocked coverage preserving nonblank paragraphs and following content.
- Added a table-background clearing action that sets all table cells to white, with a clear note that it does not restore prior custom cell colors.
- Added a Docs API action to apply a uniform 0.5–3 pt solid-black border to every top-level table in the first document tab, with mocked coverage for multiple tables, invalid widths, and no-table documents.
- Added a Docs API heading-pagination action that applies keep-with-next and keep-lines-together to title and Heading 1–6 paragraphs, including table-cell headings.
- Added a Docs API action to remove all header and footer segments in the first document tab, with mocked coverage for multiple segments and the no-op case.
- Added Google Docs API page-size presets for every LibreOffice/OpenOffice tablet form factor: iPad mini, iPad 11-inch, iPad Pro 11-inch, iPad Air/Pro 13-inch, and legacy 9.7–11-inch tablets, each in portrait and landscape.
- Added a tablet-preset dropdown and mocked coverage for all 20 tablet dimensions and their 0.2-inch margins.

- Raised the generated starter template body baseline from 16 pt to the add-on's default 18 pt Atkinson Hyperlegible Next.
- Added US Letter page geometry with 0.75-inch margins, 1.2 line spacing, 8 pt paragraph-after spacing, and title/heading sizes and colors aligned with the Google Docs add-on.
- Added large-print list styles, a yellow/white banded example table with a repeating header row, an image placeholder and caption, and static header/footer branding.
- Expanded DOCX tests to verify typography, page geometry, heading hierarchy, table shading, repeating header metadata, lists, captions, and header/footer content.
- Documented the template's import workflow and remaining Google Docs conversion boundaries, including font substitution, pagination, and dynamic page numbers.

## Unreleased — Google Docs Advanced Docs API table border formatting

- Added a first-table border-width action that applies a configurable 0.5–3 pt solid-black border to all four edges of every cell using `updateTableCellStyle`.
- Added mocked coverage for the tab-aware table location, border color/width/dash style and field mask, invalid widths, and missing-table no-op behavior.
- Documented that this is first-table uniform border formatting, not Writer's document-wide border-weight scaling.

## Previous — Google Docs section-specific header/footer parity

- Added Docs API actions to append static text to a selected section's own default header or footer. The section number is 1-based; the first section uses the document-level default segment, while later sections use the section break location to create or reuse a distinct segment.
- Added mocked tests for section-specific segment creation, existing-segment reuse, tab-aware section locations, invalid section numbers, and pageless-document rejection.
- Documented the remaining API boundary: first-page/even-page header/footer variants are not creatable through the current createHeader/createFooter request type, which exposes only DEFAULT; dynamic page-number fields remain unavailable.

## Previous — Google Docs safety and parity audit

- Enabled the Advanced Google Docs service without expanding beyond the existing `documents.currentonly` scope.
- Added native pin/unpin actions for the first table's repeating header row using `pinTableHeaderRows`.
- Added true one-, two-, and three-column page-section actions using `updateSectionStyle`; these affect all sections in the first document tab and remain separate from table reflow.
- Added US Letter portrait/landscape and iPad 11-inch portrait/landscape page-size presets using `updateDocumentStyle`; the actions set page dimensions and margins on the first document tab.
- Added mocked Docs API coverage for table start locations, tab-aware requests, pin/unpin behavior, section ranges, column counts, and unavailable-service errors.
- Added default header/footer text insertion, next-page and continuous section breaks appended at the end of the first tab, high-contrast first-row table styling, and first-table row banding through Docs API requests.
- Added mocked coverage for header/footer segment creation and insertion, existing default-footer reuse, section-break request shapes, table-cell ranges, and high-contrast header text styling.
- Added first-table even-column distribution and row-level prevent-overflow controls using `updateTableColumnProperties` and `updateTableRowStyle`, with mocked request-shape and pageless-document tests.
- Added repository contribution, code-of-conduct, security, and support policies; issue and pull-request templates; and published documentation navigation to the community guidance.
- Added default header/footer text insertion, next-page and continuous section breaks appended at the end of the first tab, high-contrast first-row table styling, and first-table row banding through Docs API requests.
- Added mocked coverage for header/footer segment creation and insertion, existing footer reuse, section-break request shapes, table-cell ranges, and white-on-dark header text styling.

- Separated large-print typography from page geometry: **Apply large-print styles** now preserves existing margins, while **Prepare document** explicitly applies the documented 0.75-inch body margins.
- Hardened accessible-text conversion to preflight all eligible top-level tables before changing any of them; nested tables, inline images/drawings, hyperlinks, and unsupported embedded elements stop the action without partial table replacement.
- Hardened text-only table transformations with rectangularity and embedded-object/hyperlink preflight; transpose also rolls back if replacement-table insertion or source removal fails.
- Routed one-paragraph-per-cell replacement through the rollback-safe paragraph replacement helper.
- Corrected cell-text trailing carriage-return normalization.
- Added regression tests for multi-table preflight, embedded images/drawings, hyperlinks, rich-link elements, and rollback when paragraph styling or source removal fails.

## Previous — row and column-header table conversion

- Added a row-text conversion for the first rectangular top-level table, joining nonempty cells in each row into a plain paragraph.
- Added a column-header-labeled conversion that emits one text paragraph per data cell and identifies blank values.
- Both actions use text-only preflight checks and reject ragged tables or cells containing nested tables, inline images, or drawings before source replacement.
- Added mocked runtime coverage for row order, empty-cell handling, header labels, and rejection without source mutation. These are limited text conversions, not full Writer list-style or transcriber-note workflows.

## Previous table conversion and reflow parity

- Added text-only conversion of the first top-level table into one paragraph per cell, retaining empty-cell positions.
- Added two- and three-column pseudo-column reflow using row-major cell order and padding the final row as needed. These create replacement tables, not page-section columns.
- Added preflight rejection for ragged tables and cells containing nested tables, inline images, or drawings so unsupported content is not silently discarded.
- Added mocked runtime tests for cell ordering, empty-cell retention, reflow padding, and rejection without source mutation.
- Updated the user guide, README, and porting matrix to distinguish implemented text-only transformations from Writer-only table workflows that remain unsupported or deferred.

## Previous list and cleanup parity

- Improved list materialization to retain bullet variants and convert common Arabic, Latin, and Roman numbering to typed prefixes while preserving exposed nesting indentation. Native list semantics are intentionally removed by this conversion.
- Added separate cleanup actions to collapse repeated underscores and remove square bullet glyphs; neither is included in the default safe-cleanup pipeline.
- Added mocked runtime tests for numbered and nested list conversion and both explicit cleanup actions.

## Previous parity audit follow-up

- Added a clickable hyperlink-address conversion mode that preserves the destination URL after replacing the link label.
- Added a non-destructive table integrity report for ragged rows, empty cells, nested tables, and empty rows/tables.
- Added selection-aware 14–42 pt text sizing for selected text ranges.
- Added runtime smoke coverage for selected-range sizing, clickable hyperlinks, and table integrity reporting.

## 2026-12-28 — Safety and structural audit expansion

- Default document preparation no longer removes blank paragraphs; they can be intentional vertical spacing. A separate manual action exposes that destructive cleanup.
- Default spacing cleanup preserves tab stops. Converting tabs to spaces is now a separate explicit action because tabs can align manually authored contents.
- The structural compatibility report now flags nested and ragged tables, inline images without alt descriptions, inline drawings, footnotes, unsupported elements, and existing header/footer sections. Pagination, floating drawings, and text boxes remain manual review items.
- Publisher page-marker validation flags missing values and numbers outside the supported 1–4 digit range.
- Preparation rejects invalid body sizes instead of silently substituting 18 pt.
- The release workflow is based on the current LibreOffice/OpenOffice packaging pipeline and includes the Google Docs source archive, PDF guide, and DOCX starter template.

## Validation boundary

The automated checks use Node syntax validation, a mocked Apps Script runtime, Python source-integrity tests, and generated DOCX asset tests. They do not constitute live Google Workspace or Google Docs document validation. The add-on remains an in-progress port; test deployments must be exercised with representative documents before production distribution.
