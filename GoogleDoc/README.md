# VistaType Large Print — Google Docs Add-on

This directory is a separate VistaType product adapter for Google Docs, implemented with Google Apps Script and the Google Docs document model. It is not part of the LibreOffice or Apache OpenOffice extension: UNO/Python code cannot run inside Google Docs, and the Google Docs add-on has its own source package, deployment process, documentation, and release assets.

## Known defect in the cleanup rules

Some cleanup rules use `$1` and `$2` with `replaceText`, and Google documents that capture groups are not
supported there. Punctuation preceded by a space, and typed fractions such as 1/2, may be replaced wrongly by
**Prepare document**, **Run all safe cleanup**, **Clean repeated spaces** and **Normalize dashes and fractions**.
Try them on a copy and check the punctuation. This has not yet been run in Google Docs.

Every button and function is defined in the [complete reference](docs/reference.md).

## Contents
- Code.gs — Workspace add-on card, user actions, and operation dispatch.
- modules/ — formatting, cleanup, tables, images/lists, reference-page helpers, compatibility reporting, and Advanced Docs API helpers for pinned table headers, section columns, and page-size presets.
- appsscript.json — Docs add-on manifest, minimum OAuth scopes, and enabled Advanced Google Docs service.
- modules/docs_api.gs — native pinned table headers, page-section columns and breaks, page-size presets, default header/footer text, first-table cell/row styling, even column distribution, and row pagination controls through the Docs API.
- docs/user-guide.md — complete end-user guide.
- docs/porting-matrix.md — command-family parity status.
- docs/table-conversion-boundaries.md — supported text-only table transformations and Writer table workflows not reproduced by this adapter.
- docs/community.md — contribution, conduct, security, and support entry points for the published documentation site.
- CHANGELOG.md — implementation and audit history.
- tools/build_assets.py — generates the editable user-guide DOCX and starter-template DOCX; the tag-release workflow also converts the guide to PDF.
- tests/ — source-integrity checks, mocked Apps Script runtime smoke tests, and build-asset tests.

## Feature coverage
| LibreOffice feature group | Google Docs implementation |
|---|---|
| Large-print conversion and style sizes | Body size 14–42 pt; heading hierarchy and VistaType colors |
| Cleanup spaces, tabs, punctuation, dashes, fractions, underscores, square bullets | Conservative default cleanup; blank-paragraph-run collapsing, underlined-tab conversion, tab/space-combination removal, tab conversion, underscore collapsing, square-bullet removal, and solid-underline italic conversion approximation are explicit separate actions |
| Hyperlinks | Show addresses as plain text or as clickable URL text; remove hyperlink formatting; white-text cleanup |
| Selected text | Apply a validated 14–42 pt size to the current selection, including partial text ranges |
| Settings and fill-in lines | Read-only report of observed font/size and page geometry; insert 40-character line at cursor or end, plus fixed 60-character to-margin fallback |
| Ordinal cleanup | Return superscript ordinal suffixes to baseline while retaining their text |
| List indentation | Apply the source-derived hanging first-line indent to native list items for the selected even body size |
| Paragraph and page-tag utilities | Apply source title-case rules to selected text-only paragraphs; remove leading $pg tags; color and count page tags |
| Table integrity | Non-destructive report of ragged rows, empty cells, nested tables, and empty rows/tables |
| Paragraph and heading styles | Heading spacing, font sizing, line spacing, explicit page breaks before Heading 1, margin presets |
| Page layout | US Letter portrait/landscape and iPad mini, iPad 11-inch, iPad Pro 11-inch, iPad Air/Pro 13-inch, and legacy 9.7–11-inch tablet presets in both orientations; true 1/2/3-column section layouts; appendable next-page/continuous section breaks; mirrored/bound margins unsupported |
| Graphics | Resize oversized inline images; alt-description captions |
| Table colors and headers | Yellow, grayscale, high-contrast bands; first-row/first-column formatting; Docs API high-contrast header styling, first-table row banding, even column widths, row prevent-overflow, and pin/unpin repeating header row |
| Table conversion | Labeled-paragraph, row-text, column-header-labeled, and one-paragraph-per-cell conversion; first-table transpose and text-only two-/three-column reflow; preflight rejects nested tables, inline images/drawings, hyperlinks, and unsupported embedded objects and replacement helpers roll back inserted content on failure |
| Lists | Materialize top-level list items as paragraphs preserving common bullet variants and sequential Arabic, Latin, or Roman numbering; retain exposed indentation |
| TOC and publisher page markers | Native and manually typed TOC cleanup, candidate scan, $pg append and validation |
| Compatibility | Structural audit of nested/ragged tables, images without alt descriptions, inline drawings, footnotes, unsupported elements, and header/footer sections |

## Install / test deployment
1. Create an Apps Script project at https://script.google.com/.
2. Add Code.gs and each script in modules/ as separate .gs files.
3. Enable the manifest in Project Settings and copy appsscript.json.
4. Use Deploy → Test deployments, selecting Google Docs.
5. Enable the Google Docs API in the Apps Script project's associated Google Cloud project if it is not already enabled. The manifest declares the Advanced Google Docs service as `Docs`.
6. Open the test deployment in a Google Doc and open VistaType in the Workspace side panel.

The release ZIP is source code, not a Marketplace installation. Marketplace publication needs separate Cloud/OAuth and publisher configuration.

## Build local companion documents
~~~bash
python3 -m pip install python-docx
python3 GoogleDoc/tools/build_assets.py --output-dir /tmp/vistatype-google-docs
~~~
The script creates `VistaType-Google-Docs-User-Guide.docx` and `VistaType-Google-Docs-Template.docx`. The Google Docs CI workflow publishes both as a workflow artifact. On every pushed Git tag, the release workflow independently runs the Apps Script checks, regenerates both DOCX files, converts the user guide to PDF, packages the add-on source, and publishes the source ZIP, PDF guide, editable DOCX guide, starter-template DOCX, and SHA-256 checksums as GitHub Release assets. Tag names do not need a `v` prefix.

## Important API boundaries
The add-on primarily works on the document body. The manifest enables the Advanced Google Docs service (`Docs`) for native repeating table headers, page-section columns and breaks, page-size presets, default header/footer text, and first-table cell formatting; the associated Google Cloud project must have the Google Docs API enabled. The selected-text-size action is selection-aware and applies only to the current text range; most other actions are document-level. **Apply large-print styles** preserves existing margins; **Prepare document** sets all four body margins to 0.75 inch. Some operations replace structures (table-to-text, transpose, list materialization); use a copy first. Table replacements preflight unsupported embedded objects and roll back newly inserted content if replacement fails, but these safeguards do not preserve rich formatting or guarantee lossless conversion. DocumentApp does not expose dependable paper-size, mirrored-margin, pagination, floating drawing, text-box, or all paragraph-keep controls; selected page-size, section, header/footer, and table-cell features use the Advanced Docs API. Header/footer actions append static text only, section breaks append at the end of the first tab, and merged-cell formatting needs live verification. These are documented as limitations rather than silently approximated.

The code has not been run inside a live Google Workspace account. CI validates syntax, mocked behavior, source integrity, and generated release documents, but does not deploy or authorize the add-on in a user's account. Validate a test deployment against representative documents before production use.

## License
GPL-3.0-or-later; see the repository-root LICENSE.


## Porting approach
The implementation is organized around the LibreOffice feature families while using Google Docs-native APIs. Operations that can damage structure (table conversion, transpose, list materialization, and broad font resets) should only be run on a duplicate. The companion `docs/porting-matrix.md` records supported, partial, and deferred command families, including Writer table workflows that are not reproduced.


## Apps Script validation and deployment pipeline

```mermaid
flowchart TD
 A[Edit Apps Script modules] --> B[Validate syntax and manifest]
 B --> C[Run mocked runtime smoke tests]
 C --> D[Run docs and source-integrity checks]
 D --> E[Generate guide and starter-template assets]
 E --> F[Package source ZIP and release assets]
 F --> G[Create or update Apps Script project manually]
 G --> H[Deploy Google Docs test deployment]
 H --> I[Authorize scopes and test in Workspace]
 I --> J{Live integration checks pass?}
 J -->|No| K[Fix and repeat test deployment]
 J -->|Yes| L[Prepare separate Marketplace publication process]
```


### Section-specific headers and footers
The Advanced Docs API actions can append static text to a selected section's default header or footer. Enter a 1-based section number; section 1 is the document's first section, and later sections are identified by their section breaks. Dynamic page-number fields and distinct first-page/even-page header/footer variants remain unsupported because the current Docs API createHeader/createFooter request only accepts the DEFAULT type. See the [user guide](docs/user-guide.md#page-layout-and-graphics) and [porting matrix](docs/porting-matrix.md).


The Advanced Docs API also supports setting a uniform 0.5–3 pt solid-black border width on every cell edge in the first top-level table. This is intentionally narrower than Writer's document-wide border-weight scaling; see the [Google Docs porting matrix](docs/porting-matrix.md).


### Starter-template formatting
The generated Google Docs starter template now uses the add-on's default **18 pt Atkinson Hyperlegible Next** body style, 1.2 line spacing, 8 pt paragraph-after spacing, and US Letter pages with 0.75-inch margins. Its title and heading sizes/colors follow the Google Docs add-on's large-print hierarchy. It includes styled lists, a yellow/white banded table with a repeating header row, an image placeholder and caption, and static branding in the header/footer. Dynamic page-number fields are not embedded; add them in Google Docs after conversion if required. Google Docs font availability and pagination must be checked in the target Workspace account.


The [command-by-command parity audit](docs/command-parity-audit.json) inventories all 191 LibreOffice/OpenOffice macro entry points against the 67 Google Docs side-panel actions, including implemented equivalents, partial equivalents, unimplemented commands, and platform limitations.
