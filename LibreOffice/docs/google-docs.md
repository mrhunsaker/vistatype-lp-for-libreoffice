# VistaType for Google Docs

<small>Native Google Workspace add-on · Google Apps Script · Current-document side panel</small>

VistaType for Google Docs is a native Workspace add-on for preparing Google Docs documents in large print. It applies large-print typography, heading styles, spacing, conservative text cleanup, table formatting, image captions, list materialization, contents cleanup, and publisher page-reference tools through a Google Docs side panel.

[Read the complete Google Docs user guide](google-docs-user-guide.md) · [Deploy a test version](#requirements-and-test-deployment) · [Feature and parity matrix](google-docs-porting-matrix.md) · [Table conversion boundaries](google-docs-table-boundaries.md)

<badge color="warning">Test deployment required — live Workspace validation remains separate from CI</badge>

## Known defect in the cleanup rules

Some cleanup rules use `$1` and `$2` with `replaceText`, and Google documents that capture groups are not
supported there. Punctuation preceded by a space, and typed fractions such as 1/2, may be replaced wrongly by
**Prepare document**, **Run all safe cleanup**, **Clean repeated spaces** and **Normalize dashes and fractions**.
Try them on a copy and check the punctuation. This has not yet been run in Google Docs.

Every button and function is defined in the [complete reference](google-docs-reference.md).

## Purpose and intended use

The Google Docs edition makes selected VistaType large-print preparation workflows available to people who work in Google Docs rather than a desktop Writer application. It is a separate native Apps Script implementation, not a browser wrapper around LibreOffice or OpenOffice and not a runtime for Python/UNO macros.

Google Docs has a different document structure and pagination engine. The add-on therefore provides its own action set and explicitly documents partial coverage and unsupported Writer workflows. A similarly named command does not guarantee identical behavior.

## Main capabilities

- **Large-print typography:** body size input from 14–42 pt, heading hierarchy, VistaType heading colors, font, line spacing, and paragraph spacing.
- **Document preparation:** combined large-print styling, conservative whitespace and punctuation cleanup, and pale-yellow/white table banding.
- **Selection-aware formatting:** apply a chosen size to the current selection, including partial text runs.
- **Text cleanup:** repeated spaces, paragraph-edge whitespace, zero-width and nonbreaking spaces, punctuation spacing, common fractions, ellipses, and double hyphens; manual actions for empty paragraphs, tabs, underscores, and square bullets.
- **Hyperlinks:** show linked addresses as plain text or clickable URL text, or remove link formatting while preserving visible text.
- **Tables:** yellow/white, grayscale, and high-contrast bands; first-row/first-column emphasis; empty-cell fill; non-destructive integrity reporting; accessible-text conversion; row-text and column-header-labeled conversion; one-paragraph-per-cell; transpose; two-/three-column table reflow; native repeating header rows; high-contrast first-row styling; row banding; even column distribution; 0.5–3 pt first-table cell borders; and row pagination controls.
- **Lists:** materialize top-level list items as visible paragraphs while retaining common bullet variants, sequential Arabic/Latin/Roman numbering, and exposed indentation.
- **Images:** resize oversized inline images and insert captions from image descriptions.
- **Page and contents tools:** US Letter and iPad 11-inch page-size presets, US Letter landscape, actual one-/two-/three-column page sections, appended next-page/continuous section breaks, document- and section-specific default header/footer text, page breaks before Heading 1, native and detected manual TOC cleanup, and publisher page-reference marker operations.
- **Compatibility report:** structural counts and warnings for nested/ragged tables, empty cells, images without alt descriptions, drawings, footnotes, unsupported elements, and header/footer sections.

## Runtime and architecture

The add-on is implemented in Google Apps Script. Its manifest declares the Google Docs host integration and minimum OAuth scopes. The side panel presents actions that dispatch to formatting, cleanup, table, list/image, page-reference, and compatibility-report modules. Operations use the Google Docs document model rather than UNO.

Most actions operate on the document body. **Set selected text size** is selection-aware and affects only the current text range. The compatibility report is a structural inspection aid; it does not calculate final pagination or guarantee that a document is ready for distribution.

## Requirements and test deployment

**Requirements**

- A Google account with access to Google Docs and Apps Script.
- Permission to create or install a test deployment.
- The Google Docs source package from [GitHub Releases](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases), or the source under `GoogleDoc/`.
- A duplicate test document containing representative paragraphs, links, lists, tables, images, headers, footers, and footnotes.

**Deploy from source**

1. Open [Google Apps Script](https://script.google.com/) and create a project.
2. Add `Code.gs` and every script in `GoogleDoc/modules/` as separate Apps Script files.
3. Enable the manifest in Project Settings and copy `GoogleDoc/appsscript.json`.
4. Save and choose **Deploy → Test deployments**.
5. Select Google Docs as the host application and install/open the test deployment.
6. Open VistaType from the Google Docs side panel.
7. Confirm the Advanced Google Docs service is enabled in Apps Script and the Google Docs API is enabled in the associated Google Cloud project. Review the requested OAuth scopes before authorizing; the current manifest requests `documents.currentonly` and `script.container.ui`.

The release ZIP contains Apps Script source and a manifest. It does not automatically create a project in the user's account, is not a desktop installer, and is not a published Workspace Marketplace listing. Marketplace distribution requires separate Google Cloud project configuration, OAuth verification, listing, and publisher steps. CI does not deploy to or authorize a user's Workspace account.

~~~mermaid
flowchart TD
 A[Create Apps Script project] --> B[Add Code.gs and module files]
 B --> C[Enable and configure manifest]
 C --> D[Deploy Google Docs test deployment]
 D --> E[Install/open add-on in a test document]
 E --> F[Review OAuth scopes and authorize]
 F --> G[Test on a duplicate document]
 G --> H{Live behavior and permissions acceptable?}
 H -->|No| I[Stop and revise source or scopes]
 I --> D
 H -->|Yes| J[Continue controlled Workspace testing]
 J -. separate publication process .-> K[Marketplace listing and OAuth verification]
~~~

## Side panel and preparation settings

The body-size input accepts **14–42 pt**, with **18 pt** as the default. Users can choose **Prepare document**, **Apply large-print styles**, or an individual action.

The preparation pipeline:

1. Sets all four body margins to 0.75 inch. It does not change paper dimensions.
2. Applies Atkinson Hyperlegible Next and the selected body size to text runs.
3. Increases title and heading sizes and applies VistaType heading colors.
4. Applies 1.2 line spacing and paragraph spacing.
5. Runs conservative whitespace and typography cleanup.
6. Applies alternating pale-yellow and white table-row backgrounds.

Default cleanup preserves blank paragraphs and tab stops because they may encode intentional layout. More destructive cleanup actions are separate and explicit.

## Feature catalogue

| Area | Actions and behavior | Limits and cautions |
|---|---|---|
| Typography and styles | Apply large-print styles; set selected text size; normalize heading spacing; reset direct font sizes | Body input is 14–42 pt. Resetting direct sizes is broad and can remove intentional size distinctions. |
| Text cleanup | Safe cleanup; repeated-space cleanup; remove empty paragraphs manually; tabs-to-spaces; dash/fraction normalization; collapse underscores; remove square bullets; make pure white text visible | Default cleanup preserves blank paragraphs and tab stops. Manual cleanup can change meaning or layout. |
| Hyperlinks | Replace linked display text with plain URL or clickable URL text; remove link formatting | Does not reproduce every Writer hyperlink mode. |
| Tables | Yellow/white, grayscale, and high-contrast bands; first-row/first-column emphasis; empty-cell fill; integrity report; native repeating header row; Docs API header styling, row banding, even column widths, configurable 0.5–3 pt solid-black first-table borders, and row prevent-overflow | API formatting targets the first top-level table. Complex merged-cell layouts require live verification; this is not full Writer table setup or document-wide border scaling. |
| Table transformations | Accessible-text conversion; row-text conversion; column-header-labeled text; one paragraph per cell; transpose; two-/three-column reflow | Replacement actions are text-only, limited to supported top-level tables, and do not preserve rich formatting or embedded objects. |
| Lists | Materialize top-level list items as visible paragraphs with common bullet variants, sequential Arabic/Latin/Roman numbering, and exposed indentation | Native list semantics, restart rules, and advanced numbering formats are not preserved. |
| Images | Resize oversized inline images; add captions from image descriptions | Floating drawings and text frames are unsupported; caption placement needs review. |
| Page and layout | US Letter and iPad 11-inch page-size presets; US Letter landscape; actual one-/two-/three-column page sections; next-page/continuous section breaks appended at document end; document- and section-specific default headers/footers; page breaks before Heading 1 | Page presets and page columns affect the first document tab. Section breaks append at the end, not at the cursor. Header/footer text is static; first-page/even-page variants and dynamic page-number fields remain unavailable. Row prevent-overflow is not a Writer keep-with-next chain. |
| Contents and references | Clean native and detected manually typed contents; append $pg; find likely page references; validate markers | Does not regenerate a live TOC or infer true page pagination. |
| Compatibility | Report paragraphs, lists, text, tables, nested/ragged tables, missing image descriptions, drawings, footnotes, unsupported elements, and header/footer sections | Structural counts do not replace visual and pagination review. |

## Table conversion safety and boundaries

The compatibility report is non-destructive. Table replacement actions are different: they can remove or replace the source table. The row-text, column-header-labeled, one-paragraph-per-cell, transpose, and two-/three-column reflow operations use preflight checks and reject ragged tables or cells containing nested tables, inline images, drawings, hyperlinks, or unsupported embedded elements before replacement. Accessible-text conversion preflights all eligible tables before replacing any. Replacement operations roll back inserted content if source removal fails.

The accepted transformations operate on text from the first top-level table. They do not preserve cell formatting, hyperlinks and inline objects, nested tables, image anchors, or merged-cell semantics. Accessible-text conversion and transpose also have limitations and should be treated as destructive. Reflow creates a replacement table; it does **not** create page-section columns.

The Google Docs add-on does not currently reproduce several Writer workflows, including image-aware row-only list grouping, full row-and-column-header list styling, exact transcriber-note insertion and conditional empty-cell disclosures, table-cell keep-with-next grouping, document-wide border-weight scaling, and image-aware cell styling. Repeating table headers are implemented through the Docs API; this does not reproduce the full Writer table workflow. See [table conversion boundaries](google-docs-table-boundaries.md) for the detailed comparison and [porting matrix](google-docs-porting-matrix.md) for the wider feature map.

## First-document workflow

1. Use **File → Make a copy**. Keep the original unchanged.
2. Open VistaType in the Docs side panel.
3. Choose the body size and run **Prepare document** or selected individual actions.
4. Review the compatibility report before structural or table replacement actions.
5. Inspect headings, tables, lists, links, images, captions, headers, footers, and footnotes.
6. Check every publisher page-reference marker.
7. Export PDF and inspect at 100% and at the intended reading size.

~~~mermaid
flowchart TD
 A[Make a copy of the Google Doc] --> B[Open VistaType side panel]
 B --> C[Choose body size and preparation scope]
 C --> D{Full preparation or selected actions?}
 D -->|Full| E[Apply styles, spacing, safe cleanup and table bands]
 D -->|Selected| F[Run individual actions]
 E --> G[Review compatibility report and document structure]
 F --> G
 G --> H{Need structural replacement?}
 H -->|Yes| I[Check action preconditions and limitations]
 H -->|No| J[Review full document]
 I --> J
 J --> K[Export PDF and inspect pagination]
~~~

## Known limitations

The Google Docs implementation now uses both DocumentApp and the Advanced Google Docs API. Its remaining boundaries are specific:

- **Page setup:** US Letter portrait/landscape and iPad 11-inch portrait/landscape presets are implemented. Other tablet sizes, mirrored/bound margins, page-color/display modes, and tab-stop presets are not.
- **Sections and pagination:** actual one-, two-, and three-column page sections are implemented across the first document tab. Next-page and continuous section breaks can be appended at the end of that tab, not at the current cursor or selection. Reliable keep-with-next/keep-lines-together and automatic page-number detection remain unavailable. First-table row prevent-overflow is a row pagination control, not a Writer keep-with-next chain.
- **Headers and footers:** static text can be appended to document-level or selected section-specific default header/footer segments. Dynamic page-number fields and distinct first-page/even-page variants are not implemented; the current Docs API createHeader/createFooter request exposes only the DEFAULT type.
- **Tables:** repeating first-table headers, high-contrast header styling, row banding, even column widths, first-table solid-black borders from 0.5–3 pt, and row prevent-overflow are implemented. These are scoped to the first top-level table where applicable. They do not provide document-wide border scaling, configurable Writer header case/color rules, table-cell keep-with-next grouping, or image-aware cell styling. Complex merged-cell layouts still require live-document verification.
- **Table/list conversions:** replacement actions remain limited to supported top-level tables and plain text. They do not preserve all formatting, embedded objects, image anchors, nested-table structure, or merged-cell semantics. Image-aware row-only list grouping, full row-and-column-header list styling, and exact transcriber-note/conditional-disclosure workflows remain unavailable.
- **Graphics and legacy cleanup:** floating image/text-box conversion, automatic text-frame extraction, advanced image anchoring, hidden page-number fields, automatic template attachment, and complete Writer/Word compatibility repair remain unavailable.

The Advanced Google Docs service must be enabled in the Apps Script project, and the Google Docs API must be enabled in its associated Cloud project. Automated tests use a mocked Apps Script runtime; they do not establish live Workspace compatibility. Test all API-backed operations against duplicate documents before production use.

## Quality control and validation

Review the complete document after formatting. Google Docs may repaginate when font sizes, margins, text, or images change. Check font availability, body size, heading hierarchy, contrast, tables, list semantics, image dimensions and descriptions, caption placement, links, headers, footers, footnotes, page breaks, and publisher references. Export a PDF and inspect the final output at the intended reading size.

Automated CI validates Apps Script syntax and manifest structure, runs mocked runtime smoke tests, checks documentation/source integrity, and generates guide/template DOCX assets. Release automation packages the source ZIP, editable DOCX guide, starter-template DOCX, PDF guide, and checksums for pushed tags. These checks do not replace a live Workspace test deployment, OAuth authorization, and real-document integration testing.

## Complete Google Docs documentation

- [Full Google Docs user guide](google-docs-user-guide.md) — installation, preparation, action-by-action behavior, limitations, and review checklist.
- [Feature and parity matrix](google-docs-porting-matrix.md).
- [Table conversion boundaries](google-docs-table-boundaries.md).
- [Google Docs source and release README](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/GoogleDoc/README.md).
- [Apps Script source tree](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/tree/main/GoogleDoc).
- [Release downloads](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases).
