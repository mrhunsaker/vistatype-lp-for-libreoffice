# Google Docs porting matrix

This matrix compares LibreOffice Writer command families with the current native Google Docs adapter. The LibreOffice and OpenOffice macro inventories each expose 191 entry points; their exported names match. The Google Docs side panel exposes 62 actions, several of which combine multiple source commands or parameterize the fixed-size variants. The source-derived inventory currently classifies 44 entries as implemented equivalents, 94 as partial equivalents, 39 as not implemented, and 14 as platform-limited. These are per-macro counts, not counts of distinct Google features. See the [complete command-by-command audit](command-parity-audit.json). “Implemented equivalent” does not imply identical Writer behavior or live Workspace validation.

| LibreOffice command family | Google Docs status | Current behavior / boundary |
|---|---|---|
| Apply large-print sizes (14–42 pt) | Implemented equivalent, with conversion gaps | Body size input accepts 14–42; heading hierarchy and colors are applied. A separate selection-aware action sets the selected text range to a chosen size. Full Writer conversion side effects remain partial. |
| Prepare document | Implemented, conservative | Sets all four body margins to 0.75 inch, applies large-print styles, whitespace/typographic cleanup, and yellow table banding. Intentional blank paragraphs and existing tab stops are preserved. The separate Apply large-print styles action preserves existing margins. |
| Spaces, tabs, zero-width and nonbreaking spaces | Partial | Default cleanup normalizes repeated spaces, zero-width spaces, nonbreaking spaces, and paragraph edges while preserving tab stops and blank paragraphs. Separate commands explicitly convert tabs to spaces, collapse repeated underscores, and remove square bullet glyphs. |
| Empty paragraphs | Optional / destructive | A separate manual command removes blank body paragraphs; the default preparation pipeline leaves them intact. |
| Punctuation, dashes, fractions, bullets | Partial | Handles common punctuation spacing, 1/2, 1/4, 3/4, ellipses, double hyphens; not publisher-specific normalization. |
| Hyperlinks | Partial | Can replace linked display text with a URL and either retain the clickable target or remove it; can also remove link targets while preserving labels. Does not reproduce every Writer link-formatting mode. |
| White text visibility | Implemented, basic | Converts pure white text runs to black. |
| Heading and paragraph spacing | Partial | Built-in heading spacing and body line/paragraph spacing; no complete UNO parity. |
| Character tracking, small caps, italics conversion | Deferred | DocumentApp has no direct equivalent for several Writer character properties. |
| Page setup presets and columns | Partial | US Letter portrait/landscape and ten tablet form factors (iPad mini, iPad 11-inch, iPad Pro 11-inch, iPad Air/Pro 13-inch, and legacy 9.7–11-inch tablets) in portrait and landscape, with 0.2-inch tablet margins; plus true one-, two-, and three-column section layouts through the Advanced Docs API. Mirrored/bound margins remain unsupported; column changes apply across all sections in the first tab. |
| Headers, footers, section breaks, page breaks, tab stops | Partial | Static text can be appended to document-level default headers/footers or to a selected section's own default header/footer using Docs API; a separate action removes all header/footer segments in the first tab. Next-page and continuous section breaks can be appended at the end of the first tab. Dynamic page-number fields and first/even-page variants remain unavailable; the current createHeader/createFooter request exposes only the DEFAULT type. Tab-stop presets remain deferred. |
| Graphics resize and descriptions | Partial | Inline image resize and alt-description caption insertion; floating drawings/text frames unsupported. |
| Table banding and header formatting | Implemented, partial | DocumentApp row banding and first-row/first-column emphasis, plus Docs API first-table header styling (dark fill/white bold text/padding), row banding, evenly distributed column widths, configurable 0.5–3 pt solid-black borders on all first-table cell edges, row prevent-overflow pagination, and pin/unpin repeating header row. A non-destructive integrity report counts ragged rows, empty cells, nested tables, and empty rows/tables. Complex merged-cell styling requires live verification. |
| Table conversion, transpose, fill cells, column reflow | Partial | Text replacements use rectangular top-level tables. Operations preflight nested tables, inline images, drawings, hyperlinks, and unsupported embedded elements; accessible-text conversion checks all eligible tables before changing any. Replacement helpers roll back inserted content if source removal fails. Text and table formatting are not preserved; merged-cell semantics are not reconstructed. |
| List materialization | Partial | Top-level body list items become visible paragraphs with the source bullet variant or sequential Arabic, Latin, or Roman numbering; exposed indentation is retained. Native list semantics, list restart rules, and advanced numbering formats are not preserved. |
| TOC cleanup | Partial | Whitespace cleanup only; no automatic TOC regeneration or print-page alignment. |
| Publisher $pg references | Partial | Append, candidate scan, and syntax validation; values outside 1–4 digits are flagged. No reliable page mapping or automatic retagging. |
| Compatibility report | Expanded structural audit | Counts nested/ragged tables, inline images without alt descriptions, inline drawings, footnotes, unsupported elements, and header/footer sections; pagination and floating objects remain manual checks. |
| Template attachment and compatibility repair | Deferred | No direct equivalent to LibreOffice template attachment and UNO event hooks. |

## Planned follow-on work
1. Add live Workspace integration fixtures for section-specific headers/footers, merged-table styling, and document pagination; the new section-specific actions currently have mocked request-shape coverage only.
2. Add fixture-based integration tests against representative Docs documents, including nested/merged tables and inline images.
3. Add document-level undo/confirmation safeguards and broaden fixture-based integration coverage.
4. Implement accessible list and table transformations with preservation tests.
5. Revisit print-page tagging only if a stable publisher pagination source is available.

Do not treat the status labels as proof of production readiness. The Apps Script source must be tested in a live Google Workspace test deployment before distribution.


## Google Docs starter-template formatting
The generated `VistaType-Google-Docs-Template.docx` is built to the Google Docs add-on's 18 pt default rather than the former 16 pt baseline. It uses Atkinson Hyperlegible Next, 1.2 line spacing, 8 pt paragraph-after spacing, US Letter geometry, 0.75-inch margins, and the same title/heading sizes and heading colors used by the add-on at 18 pt. It also includes large-print list styles, a yellow/white banded example table with a repeating header row, an image placeholder/caption, and static header/footer branding. The DOCX is a conversion starter, not a native Google Docs template-library item. Font substitution, pagination, dynamic page-number fields, and section-specific header/footer behavior must be reviewed after importing it into Google Docs.
