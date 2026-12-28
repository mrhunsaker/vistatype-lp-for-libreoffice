# Google Docs table-conversion boundaries

This document records where the Google Docs add-on differs from the LibreOffice Writer table workflows. “Not implemented” means there is no equivalent in this adapter today. It does not mean the Google Docs API could never support the operation. A capability is described as unavailable through DocumentApp only where the current Apps Script document model does not expose a dependable equivalent. Some operations are now implemented through the Advanced Docs API; any additional API-based port still requires separate design and live integration tests.

## Implemented, limited text transformations

| Google Docs action | Input accepted | Output | Preservation boundary |
|---|---|---|---|
| Convert tables to accessible text | Rectangular top-level tables | A header-label line followed by one labeled paragraph per data row | All eligible tables are preflighted before any replacement. Nested tables, inline images, drawings, hyperlinks, and unsupported embedded elements cause the action to stop without changing any eligible table. Text only; merged-cell semantics are not reconstructed. |
| Table to one paragraph per cell | First rectangular top-level table | One paragraph per cell, in row-major order; empty cells remain empty paragraphs | Text only. Rejects ragged tables and cells containing nested tables, inline images, drawings, hyperlinks, or unsupported embedded elements. |
| Convert first table to row text | First rectangular top-level table | One paragraph per nonempty source row; nonempty cell values joined by an em dash | Text only. Empty cells are omitted. Rejects nested tables, inline images/drawings, hyperlinks, and unsupported embedded elements. Does not create native list items or preserve Writer paragraph styles. |
| Convert first table with column labels | Rectangular top-level table with a header row and at least one data row | One paragraph per data cell prefixed with its column heading; blank values labeled `(blank)` | Text only. Rejects nested tables, inline images/drawings, hyperlinks, and unsupported embedded elements. Does not reproduce Writer List/List 2 styles, first-column bolding, image grouping, or transcriber notes. |
| Reflow first table to 2 or 3 columns | First rectangular top-level table | A replacement table populated row-major; final row padded with empty cells | Text only. Does not create page columns. Rejects ragged tables and cells containing nested tables, inline images, drawings, hyperlinks, or unsupported embedded elements. |
| Transpose first table | First rectangular top-level table | Replacement table with rows and columns exchanged | Preflight rejects nested tables, inline images, drawings, hyperlinks, and unsupported embedded elements. Text-only cell values; merged-cell semantics and rich formatting are not preserved. Replacement is rolled back if source removal fails. |

The rectangularity check detects inconsistent row widths; DocumentApp does not reliably expose every merged-cell condition. A merged layout that appears rectangular may therefore pass preflight, but its merge semantics are not reconstructed. These replacement operations should be run on a duplicate. Preflight rejection is intended to leave the original table unchanged when the input is outside the supported shape. A successful conversion is not evidence that the original table's full visual or semantic structure was preserved.

## Page layout operation implemented separately

### True page columns

The add-on now exposes separate **Set all sections to 2 page columns**, **Set all sections to 3 page columns**, and **Restore 1 page column** actions. These use the Advanced Google Docs API `updateSectionStyle` request and actual `SectionStyle.columnProperties`; they change page-section layout across all sections in the first document tab. They do not create section breaks or target only the current selection.

The table reflow actions remain different: they create a replacement table with two or three cells per row. They do not create page columns. Do not infer page-column behavior from the table reflow action names.

## Implemented table styling and pagination controls

The add-on also has non-textual first-table operations through the Advanced Google Docs API:

- **Repeat first table header row / Stop repeating first table header row:** pin or unpin the first row as the repeating table header.
- **Style first table header with high contrast:** set a dark background, white bold text, vertical centering, and padding on the first row.
- **Band first table rows using Docs API:** apply alternating pale-yellow and white backgrounds with consistent cell padding.
- **Distribute first table columns evenly:** use the API's evenly-distributed column-width mode for every column.
- **Keep first table rows intact across pages / Allow first table rows to split:** set or clear the row-level prevent-overflow property for every row.

These actions change styling or pagination metadata, not cell text. They target the first top-level table in the first document tab. The row prevent-overflow option discourages a row from splitting across page or column boundaries; it is not a keep-with-next chain between paragraphs or groups of rows. Merged-cell spans are read from the Docs API cell style where available, but complex merged layouts still require live Workspace verification.

## Writer workflows not reproduced

### Row-only table to list

The Writer workflow is more than flattening cell strings. The legacy process prepares paragraph boundaries around inline images, applies list paragraph styles to image-containing groups, can keep related paragraphs together, can insert blank group separators, handles nested-table text, inserts a transcriber note, and replaces the source table.

The Google Docs add-on now offers a limited **Convert first table to row text** action: it joins nonempty cell text from each row into a plain paragraph. It is not equivalent to the Writer orchestration: it does not preserve inline images, nested tables, rich formatting, list paragraph styles, keep-with-next grouping, or transcriber notes.

### Row-and-column-header table to list

The Writer workflow expects a header row and data rows. It prefixes data values with their column headings, appends a colon to first-column values, applies distinct first-column and remaining-column styles, removes the original header row, and inserts a transcriber note.

The Google Docs add-on now offers **Convert first table with column labels**, a text-only approximation that prefixes each data cell with its first-row heading. It does not apply List/List 2 paragraph styles, bold the first-column value, preserve image/nested content, or insert a transcriber note. The first-row/first-column color and bold actions remain only basic emphasis; they are not semantic Writer header formatting.

### Transcriber-note insertion

Writer inserts a bold “Note” label, a conversion-specific sentence, and optional disclosure text when empty cells were replaced. It applies the Box Blue paragraph style and a keep-with-next setting. The Google Docs add-on does not currently insert this note, track the empty-cell replacement state across operations, or reproduce its placement and paragraph styling.

### Image-aware and nested-table handling

The Writer workflows distinguish inline graphics from anchored graphics and apply paragraph/list styling around inline images in cells. They also have explicit nested-table handling in some conversion paths. The Google Docs text-only replacement actions reject cells containing nested tables, inline images, drawings, hyperlinks, or unsupported embedded elements. They do not attempt to flatten or relocate those objects.

### Other Writer table controls

The following parts of the Writer command families are still not implemented as equivalent Google Docs workflows:

- Keep-with-next grouping for table-cell paragraphs and row groups.
- Configurable header case, color, and bold rules for row-only or row-and-column header modes.
- Border-weight scaling based on the document's large-print size.
- Image anchoring and image-aware cell paragraph styling.
- Full table cleanup sequence for paragraph marks, tabs, manual line breaks, and emphasis removal with cell-scoped options.
- Exact legacy empty-cell detection and conditional transcriber-note disclosures.

Some table formatting can be approximated with basic Google Docs cell background and text formatting, but the current adapter does not claim parity for these workflows.

## API and validation boundary

DocumentApp provides basic table, paragraph, text, and inline-image operations. The Advanced Google Docs API is now used for repeating table headers, section columns and breaks, page-size presets, default header/footer text, first-table cell styling, even column distribution, and row prevent-overflow. These API-backed operations still do not reproduce all UNO Writer properties and conversion orchestration. Other deferred controls may be achievable through additional API requests or a different document-processing architecture; each requires implementation and live-document tests.

Before marking a deferred feature implemented, require:
1. A documented mapping from the Writer operation to Google Docs document structures and API requests.
2. Preflight checks for ragged rows, nested tables, inline images/drawings, hyperlinks, and unsupported embedded elements. Merged-cell detection is not reliable.
3. Destination-first replacement or another rollback strategy that leaves source content intact on failure.
4. Mocked tests for transformation rules and a live Google Workspace test document for API behavior.
5. Documentation of content and formatting that cannot be preserved.

## Recommended user workflow

1. Duplicate the Google Doc before any table replacement action.
2. Run the non-destructive table integrity report first.
3. Review each table for merged cells, uneven rows, nested tables, inline images, drawings, and links.
4. Use a text-only replacement action only when the table contains ordinary text and its structure matches the action's stated preconditions.
5. Compare the converted result with the source, including empty cells and reading order.
6. Export to PDF and inspect the rendered result before distribution.


## Preflight decision flow

```mermaid
flowchart TD
 A[Choose a table action] --> B[Locate first top-level table]
 B --> C{Rectangular table?}
 C -->|No| X[Reject without source mutation]
 C -->|Yes| D{Nested table, image, drawing, link or unsupported object?}
 D -->|Yes| X
 D -->|No| E{Action requires header row?}
 E -->|Yes| F{Header and data row present?}
 F -->|No| X
 F -->|Yes| G[Build text replacement]
 E -->|No| G
 G --> H[Replace source table]
 H --> I[Inspect output; rich formatting is not retained]
```


## Published documentation map

- [Google Docs platform overview](google-docs.md).
- [Complete Google Docs user guide](google-docs-user-guide.md).
- [Google Docs feature and parity matrix](google-docs-porting-matrix.md).
