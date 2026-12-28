# VistaType for Google Docs

<small>Native Google Workspace add-on · Google Apps Script · Current-document side panel</small>

VistaType for Google Docs is a native Workspace add-on for preparing Google Docs documents in large print. It applies large-print typography, heading styles, spacing, conservative text cleanup, table formatting, image captions, list materialization, contents cleanup, and publisher page-reference tools through a Google Docs side panel.

[Read the complete Google Docs user guide](google-docs-user-guide.md) · [Deploy a test version](#requirements-and-test-deployment) · [Feature and parity matrix](google-docs-porting-matrix.md) · [Table conversion boundaries](google-docs-table-boundaries.md)

<badge color="warning">Test deployment required — live Workspace validation remains separate from CI</badge>

## Purpose and intended use

The Google Docs edition makes selected VistaType large-print preparation workflows available to people who work in Google Docs rather than a desktop Writer application. It is a separate native Apps Script implementation, not a browser wrapper around LibreOffice or OpenOffice and not a runtime for Python/UNO macros.

Google Docs has a different document structure and pagination engine. The add-on therefore provides its own action set and explicitly documents partial coverage and unsupported Writer workflows. A similarly named command does not guarantee identical behavior.

## Main capabilities

- **Large-print typography:** body size input from 14–42 pt, heading hierarchy, VistaType heading colors, font, line spacing, and paragraph spacing.
- **Document preparation:** combined large-print styling, conservative whitespace and punctuation cleanup, and pale-yellow/white table banding.
- **Selection-aware formatting:** apply a chosen size to the current selection, including partial text runs.
- **Text cleanup:** repeated spaces, paragraph-edge whitespace, zero-width and nonbreaking spaces, punctuation spacing, common fractions, ellipses, and double hyphens; manual actions for empty paragraphs, tabs, underscores, and square bullets.
- **Hyperlinks:** show linked addresses as plain text or clickable URL text, or remove link formatting while preserving visible text.
- **Tables:** yellow/white, grayscale, and high-contrast bands; first-row/first-column emphasis; empty-cell fill; non-destructive integrity reporting; accessible-text conversion; row-text and column-header-labeled conversion; one-paragraph-per-cell; transpose; two-/three-column table reflow.
- **Lists:** materialize top-level list items as visible paragraphs while retaining common bullet variants, sequential Arabic/Latin/Roman numbering, and exposed indentation.
- **Images:** resize oversized inline images and insert captions from image descriptions.
- **Page and contents tools:** US Letter margin presets, page breaks before Heading 1, native and detected manual TOC cleanup, and publisher page-reference marker operations.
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
7. Review the requested OAuth scopes before authorizing. The current manifest requests `documents.currentonly` and `script.container.ui`.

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
| Tables | Yellow/white, grayscale, and high-contrast bands; first-row/first-column emphasis; empty-cell fill; integrity report | Header emphasis is basic formatting, not full semantic Writer header setup. |
| Table transformations | Accessible-text conversion; row-text conversion; column-header-labeled text; one paragraph per cell; transpose; two-/three-column reflow | Replacement actions are text-only, limited to supported top-level tables, and do not preserve rich formatting or embedded objects. |
| Lists | Materialize top-level list items as visible paragraphs with common bullet variants, sequential Arabic/Latin/Roman numbering, and exposed indentation | Native list semantics, restart rules, and advanced numbering formats are not preserved. |
| Images | Resize oversized inline images; add captions from image descriptions | Floating drawings and text frames are unsupported; caption placement needs review. |
| Page and layout | US Letter body-margin presets; page breaks before Heading 1 | No paper-size changes, mirrored/bound margins, tablet presets, page-section columns, or reliable keep-with-next behavior. |
| Contents and references | Clean native and detected manually typed contents; append $pg; find likely page references; validate markers | Does not regenerate a live TOC or infer true page pagination. |
| Compatibility | Report paragraphs, lists, text, tables, nested/ragged tables, missing image descriptions, drawings, footnotes, unsupported elements, and header/footer sections | Structural counts do not replace visual and pagination review. |

## Table conversion safety and boundaries

The compatibility report is non-destructive. Table replacement actions are different: they can remove or replace the source table. The row-text, column-header-labeled, one-paragraph-per-cell, and two-/three-column reflow operations use preflight checks and reject ragged tables or cells containing nested tables, inline images, or drawings before replacement.

The accepted transformations operate on text from the first top-level table. They do not preserve cell formatting, hyperlinks and inline objects, nested tables, image anchors, or merged-cell semantics. Accessible-text conversion and transpose also have limitations and should be treated as destructive. Reflow creates a replacement table; it does **not** create page-section columns.

The Google Docs add-on does not currently reproduce several Writer workflows, including image-aware row-only list grouping, full row-and-column-header list styling, exact transcriber-note insertion and conditional empty-cell disclosures, repeated table headers, table-cell keep-with-next grouping, configurable border-weight scaling, or image-aware cell styling. See [table conversion boundaries](google-docs-table-boundaries.md) for the detailed comparison and [porting matrix](google-docs-porting-matrix.md) for the wider feature map.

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

The current Apps Script/DocumentApp implementation does not provide dependable equivalents for all Writer features. Current gaps include paper dimensions, mirrored margins, tablet page presets, page color/display modes, tab-stop presets, section-break conversion, reliable keep-with-next/keep-lines-together, automatic page-number detection, floating image/text-box conversion, advanced anchoring, full table/list workflows, repeating table headers, true page columns, automatic template attachment, hidden page-number fields, and complete Writer-specific cleanup.

Some deferred capabilities may be revisited using the Advanced Google Docs API, but each requires separate implementation design and live-document tests. The current limitations are implementation boundaries, not claims that the Google Docs platform could never support the feature.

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
