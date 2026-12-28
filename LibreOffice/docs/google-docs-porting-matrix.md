# Google Docs porting matrix

This matrix compares LibreOffice Writer command families with the current native Google Docs adapter. The LibreOffice and OpenOffice toolbars expose 191 command entry points; the Google Docs side panel currently exposes 42 actions, several of which combine multiple operations. Coverage is therefore intentionally partial. “Implemented” means a limited Google Docs-native equivalent exists; it does not imply identical Writer behavior.

| LibreOffice command family | Google Docs status | Current behavior / boundary |
|---|---|---|
| Apply large-print sizes (14–42 pt) | Partial | Body size input accepts 14–42; heading hierarchy and colors are applied. A separate selection-aware action sets the selected text range to a chosen size. |
| Prepare document | Implemented, conservative | Applies large-print styles, whitespace/typographic cleanup, and yellow table banding. Intentional blank paragraphs are preserved. |
| Spaces, tabs, zero-width and nonbreaking spaces | Partial | Default cleanup normalizes repeated spaces, zero-width spaces, nonbreaking spaces, and paragraph edges while preserving tab stops and blank paragraphs. Separate commands explicitly convert tabs to spaces, collapse repeated underscores, and remove square bullet glyphs. |
| Empty paragraphs | Optional / destructive | A separate manual command removes blank body paragraphs; the default preparation pipeline leaves them intact. |
| Punctuation, dashes, fractions, bullets | Partial | Handles common punctuation spacing, 1/2, 1/4, 3/4, ellipses, double hyphens; not publisher-specific normalization. |
| Hyperlinks | Partial | Can replace linked display text with a URL and either retain the clickable target or remove it; can also remove link targets while preserving labels. Does not reproduce every Writer link-formatting mode. |
| White text visibility | Implemented, basic | Converts pure white text runs to black. |
| Heading and paragraph spacing | Partial | Built-in heading spacing and body line/paragraph spacing; no complete UNO parity. |
| Character tracking, small caps, italics conversion | Deferred | DocumentApp has no direct equivalent for several Writer character properties. |
| Page setup presets | Partial | Margin presets only; no paper-size, mirrored margin, device-specific page geometry, or section style mapping. |
| Headers, footers, page breaks, tab stops | Deferred | Some operations require Docs API requests or manual review. |
| Graphics resize and descriptions | Partial | Inline image resize and alt-description caption insertion; floating drawings/text frames unsupported. |
| Table banding and header formatting | Implemented, basic | Row backgrounds and first-row/first-column emphasis. A non-destructive integrity report counts ragged rows, empty cells, nested tables, and empty rows/tables. |
| Table conversion, transpose, fill cells, row conversion, column reflow | Partial | Accessible-text conversion, row-text conversion, column-header-labeled cell conversion, one-paragraph-per-cell conversion, and transpose operate on rectangular top-level tables. Two-/three-column reflow rebuilds a rectangular table in row-major order. Replacement conversions are text-only; ragged/merged tables and cells containing nested tables, images, and drawings are rejected. Rich formatting, image-aware grouping, native list styles, and transcriber notes are not preserved. |
| List materialization | Partial | Top-level body list items become visible paragraphs with the source bullet variant or sequential Arabic, Latin, or Roman numbering; exposed indentation is retained. Native list semantics, list restart rules, and advanced numbering formats are not preserved. |
| TOC cleanup | Partial | Whitespace cleanup only; no automatic TOC regeneration or print-page alignment. |
| Publisher $pg references | Partial | Append, candidate scan, and syntax validation; values outside 1–4 digits are flagged. No reliable page mapping or automatic retagging. |
| Compatibility report | Expanded structural audit | Counts nested/ragged tables, inline images without alt descriptions, inline drawings, footnotes, unsupported elements, and header/footer sections; pagination and floating objects remain manual checks. |
| Template attachment and compatibility repair | Deferred | No direct equivalent to LibreOffice template attachment and UNO event hooks. |

## Deferred Writer workflows and API boundaries

Writer-specific row-only and row/column-header table-to-list workflows, exact transcriber notes, image-aware table/list grouping, repeating table headers, keep-with-next table grouping, advanced header styling, border-weight scaling, image anchoring/styling, and true page-section columns are not reproduced by this adapter. Two-/three-column reflow creates a replacement table, not page columns. Text-only table replacements reject ragged/merged structures and embedded objects rather than silently dropping them. Some capabilities may be possible through the Advanced Google Docs API, but they are not implemented or validated.

## Planned follow-on work
1. Add Advanced Docs API support for page size, section/page breaks, headers/footers, and table cell styling where the API supports it.
2. Add fixture-based integration tests against representative Docs documents, including nested/merged tables and inline images.
3. Add document-level undo/confirmation safeguards and broaden fixture-based integration coverage.
4. Implement accessible list and table transformations with preservation tests.
5. Revisit print-page tagging only if a stable publisher pagination source is available.

Do not treat the status labels as proof of production readiness. The Apps Script source must be tested in a live Google Workspace test deployment before distribution.
