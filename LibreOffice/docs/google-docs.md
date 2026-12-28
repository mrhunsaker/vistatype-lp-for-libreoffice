# VistaType for Google Docs

<small>Google Workspace add-on · Apps Script · Active development</small>

VistaType for Google Docs is a native Google Workspace add-on built with Apps Script and the Google Docs document model. It is a separate implementation, not a browser wrapper around the LibreOffice or OpenOffice extensions. It has its own source package, manifest, OAuth scopes, deployment process, test suite, user guide, and release assets.

[Open the complete Google Docs user guide](google-docs-user-guide.md) · [Deploy a test version](#deploy-a-test-version) · [Feature boundaries](#feature-coverage-and-limitations) · [Source folder](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/tree/main/GoogleDoc)

## Main capabilities

- **Large-print typography:** body size selection from 14–42 pt, heading hierarchy, VistaType heading colors, font, line spacing, and paragraph spacing.
- **Document preparation:** conservative whitespace and punctuation cleanup with safe defaults that preserve blank paragraphs and tab stops.
- **Explicit cleanup tools:** manual blank-paragraph removal, tab-to-space conversion, repeated-underscore collapsing, square-bullet removal, and hyperlink display/formatting controls.
- **Selection-aware formatting:** apply a validated size to the current selection, including partial text runs.
- **Tables:** banding, first-row/first-column emphasis, empty-cell fill, non-destructive integrity reporting, accessible-text conversion, row-text and column-header-labeled text conversion, transpose, one-paragraph-per-cell conversion, and two-/three-column table reflow.
- **Lists and graphics:** materialize common bullet/numbered lists as text, resize oversized inline images, and insert captions from image descriptions.
- **Page and publisher references:** Letter margin presets, page breaks before Heading 1, contents cleanup, candidate page-reference scanning, and `$pg` marker append/validation.
- **Compatibility report:** structural counts and warnings for nested/ragged tables, images without alt descriptions, inline drawings, footnotes, unsupported elements, and header/footer sections.

These are Google Docs-native operations. They are not one-for-one equivalents of the Writer macros; the user guide and porting matrix identify partial coverage and unsupported workflows.

## Deploy a test version

The repository contains Apps Script source and a manifest, not a one-click installer or a Marketplace listing.

1. Open [Google Apps Script](https://script.google.com/) and create a project.
2. Add `Code.gs` and each file in `GoogleDoc/modules/` as a separate script file.
3. Enable the manifest in Project Settings and copy `GoogleDoc/appsscript.json`.
4. Save the project and choose **Deploy → Test deployments**.
5. Select Google Docs as the host application, install/open the test deployment, and open VistaType in the Docs side panel.
6. Review the requested `documents.currentonly` and `script.container.ui` permissions before authorizing.
7. Test against a duplicate document containing representative paragraphs, links, lists, tables, images, headers, footers, and footnotes.

Marketplace distribution requires separate Google Cloud project configuration, OAuth verification, listing, and publisher steps. CI does not deploy or authorize a user's Workspace account.

## First document

1. Use **File → Make a copy**. Table conversions, transpose, list materialization, and broad font resets can replace content or remove structure.
2. Open the VistaType side panel and enter a body size from 14–42 pt (18 pt default).
3. Run **Prepare document** or **Apply large-print styles**.
4. Use individual cleanup, table, list, graphics, contents, and page-reference actions as needed.
5. Inspect the full document, then export to PDF and review at 100% and at the intended print size.

Preparation applies 0.75-inch body margins, large-print typography, heading hierarchy, paragraph spacing, conservative cleanup, and pale-yellow/white table bands. It does not change paper dimensions.

## Feature coverage and limitations

Important boundaries:

- Google Docs page dimensions, mirrored/bound margins, tablet presets, tab-stop presets, and reliable section/page-column layout are not provided by the current adapter.
- Reflow to two or three columns creates a replacement table, not page-section columns.
- Text-only table conversions reject unsupported ragged/merged structures and embedded nested tables, images, or drawings. Rich formatting and embedded objects are not preserved by replacement operations.
- Writer's row-only and row/column-header table-to-list workflows, image-aware grouping, exact transcriber-note insertion, repeating table headers, keep-with-next table grouping, advanced header formatting, border-weight scaling, and image anchoring/styling are not reproduced.
- Floating drawings, text boxes, automatic text-frame extraction, final pagination detection, and automatic print-page mapping are limited or unsupported.
- Complete Writer hyperlink modes, small-caps conversion, italic-to-dashed-underline conversion, ABBYY style repair, and template attachment are not implemented.

Where the current DocumentApp API does not provide a dependable equivalent, the feature is documented as deferred rather than simulated. Some capabilities may be evaluated with the Advanced Google Docs API; that work is not included or validated here. Destructive operations should be tested on a copy.

See the published [Google Docs porting matrix](google-docs-porting-matrix.md) and [table conversion boundaries](google-docs-table-boundaries.md).

## Release and validation

The tag-release workflow packages the Apps Script source ZIP, editable user-guide DOCX, starter-template DOCX, user-guide PDF, and SHA-256 checksums. Google Docs CI validates Apps Script syntax and manifest, mocked runtime behavior, source integrity, and generated documents. These checks do not replace live Google Workspace testing; the add-on must be exercised in a test deployment before production use.

## Detailed references

- [Complete Google Docs user guide](google-docs-user-guide.md)
- [Google Docs README and deployment notes](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/GoogleDoc/README.md)
- [Feature/limitation matrix](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/GoogleDoc/docs/porting-matrix.md)
- [Table conversion boundaries](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/GoogleDoc/docs/table-conversion-boundaries.md)
- [Changelog](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/GoogleDoc/CHANGELOG.md)


## Test deployment and authorization workflow

```mermaid
flowchart TD
 A[Create Apps Script project] --> B[Add Code.gs and module files]
 B --> C[Enable and install manifest]
 C --> D[Save project]
 D --> E[Deploy Google Docs test deployment]
 E --> F[Install or open add-on in test document]
 F --> G[Review OAuth scopes and authorize]
 G --> H[Test on a duplicate document]
 H --> I{Behavior and permissions acceptable?}
 I -->|No| J[Stop; revise source or scopes]
 I -->|Yes| K[Continue controlled testing]
 K -. separate process .-> M[Marketplace listing and OAuth verification]
```

## Product scope and runtime

The Google Docs edition is a native Google Workspace add-on written in Google Apps Script. It uses the Google Docs document model and the Apps Script services available to a container-bound add-on. It does not run Python, UNO, LibreOffice macros, or the OpenOffice extension package.

The add-on has its own manifest, source modules, OAuth scopes, side-panel interface, action dispatch, tests, and release artifacts. It is designed around Google Docs' body, paragraph, text-run, table, list, image, and document services. Its feature set is deliberately not presented as one-for-one Writer parity.

## Requirements, deployment, and authorization

**Requirements**

- A Google account with access to Google Docs and Google Apps Script.
- Permission to create or install a test Apps Script deployment.
- The Google Docs add-on source package from [GitHub Releases](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases), or the source in the repository's `GoogleDoc/` directory.
- A duplicate test document containing representative content.

**Deploy a test version**

1. Open [Google Apps Script](https://script.google.com/) and create a project.
2. Add `Code.gs` and each script from `GoogleDoc/modules/` as a separate Apps Script file.
3. Enable the manifest in Project Settings and copy the repository's `GoogleDoc/appsscript.json`.
4. Save, then choose **Deploy → Test deployments**.
5. Select Google Docs as the host application and install/open the test deployment in a test document.
6. Open VistaType from the Google Docs Workspace add-on side panel.
7. Review the requested OAuth scopes before authorizing. The current manifest requests `documents.currentonly` and `script.container.ui`; authorization grants the add-on access needed for its current-document and UI operations.

The release ZIP is Apps Script source plus a manifest. It is not an installable desktop extension, does not automatically create a project in the user's account, and is not a published Google Workspace Marketplace listing. Marketplace distribution requires separate Google Cloud project configuration, OAuth verification, listing, and publisher steps. Repository CI does not deploy into a user's Workspace account.

## Side panel and preparation settings

The add-on presents actions in a Google Docs side panel. The body-size setting accepts **14–42 pt**, with **18 pt** as the default. Users can run **Prepare document** or select individual actions. The selection-aware text-size action is the exception to the normal body-level behavior: it applies to the selected text range, including partial text runs.

The preparation pipeline applies 0.75-inch body margins, Atkinson Hyperlegible Next where available, the selected body size, a larger title/heading hierarchy, VistaType heading colors, 1.2 line spacing, paragraph spacing, conservative cleanup, and pale-yellow/white table-row bands. It does not change paper dimensions.

## Feature catalogue

| Area | Available Google Docs tools | Important boundary |
|---|---|---|
| Typography and styles | Apply large-print styles; set selected text size; normalize heading spacing; reset direct font sizes | Body-size range is 14–42 pt. Resetting direct sizes is broad and may remove intentional size distinctions. |
| Text cleanup | Safe cleanup; remove empty paragraphs manually; repeated-space cleanup; tab-to-space conversion; dash/fraction normalization; underscore collapsing; square-bullet removal; white-text visibility | Default cleanup preserves blank paragraphs and tab stops. Destructive cleanup actions are separate and should be run only when intended. |
| Hyperlinks | Show linked addresses as plain text; show addresses as clickable URL text; remove hyperlink formatting | Does not reproduce every Writer hyperlink mode. |
| Tables | Yellow/white, grayscale, and high-contrast bands; first-row and first-column emphasis; empty-cell fill; integrity report | Header emphasis is basic visual formatting, not full semantic Writer header setup. |
| Table transformations | Accessible-text conversion; row-text conversion; column-header-labeled text; one-paragraph-per-cell; first-table transpose; two-/three-column table reflow | Replacement actions are text-only and limited to supported top-level rectangular tables. They do not preserve all formatting or embedded objects. Reflow creates a table, not page columns. |
| Lists | Materialize top-level list items as visible paragraphs, retaining common bullet variants and sequential Arabic, Latin, or Roman numbering and exposed indentation | Native list semantics, restart rules, and advanced numbering are not preserved. |
| Images | Resize oversized inline images; insert captions from image descriptions | Floating drawings and text frames are not supported; caption placement needs review. |
| Page and layout | US Letter body-margin presets; page breaks before Heading 1 | Does not set paper dimensions, mirrored/bound margins, tablet page sizes, section columns, or reliable keep-with-next behavior. |
| Contents and publisher references | Clean native or detected manually typed contents; append $pg; find likely page references; validate $pg markers | Does not regenerate a live TOC or infer true pagination. |
| Compatibility report | Counts paragraphs, lists, text elements, tables, nested/ragged tables, missing image descriptions, drawings, footnotes, unsupported elements, and header/footer sections | Structural counts do not replace visual review or pagination inspection. |

## Table transformation safety

The add-on's table replacement tools perform preflight checks and are intentionally conservative. The row-text, column-header-labeled, one-paragraph-per-cell, and two-/three-column reflow actions reject ragged tables or cells containing nested tables, inline images, or drawings before replacement. The transformations operate on the first top-level table and convert cell text; they do not retain rich formatting, hyperlinks/inline objects, nested tables, or image anchors.

Accessible-text conversion and transpose have their own limitations and can also replace source content. The reflow actions create a new table with two or three cells per row; they do not create page-section columns. Use the non-destructive compatibility report first and run replacement operations only on a duplicate.

See [Google Docs table-conversion boundaries](google-docs-table-boundaries.md) for a comparison with the Writer workflows, including row-only and row/column-header conversions, image-aware grouping, transcriber notes, repeated table headers, and page columns.

## First-document workflow

~~~mermaid
flowchart TD
 A[Make a copy of the Google Doc] --> B[Open VistaType side panel]
 B --> C[Choose body size and preparation scope]
 C --> D{Run full preparation?}
 D -->|Yes| E[Apply styles, spacing, safe cleanup and table bands]
 D -->|No| F[Run selected actions]
 E --> G[Review compatibility report and document structure]
 F --> G
 G --> H{Need a table replacement or structural change?}
 H -->|Yes| I[Check preconditions and documented limitations]
 H -->|No| J[Review full document]
 I --> J
 J --> K[Export PDF and inspect pagination]
~~~

## Review and quality control

Before distribution, review the entire document, not just the first page. Check font availability, body size, heading hierarchy, contrast, tables, list semantics, image dimensions, alt descriptions, caption placement, links, headers, footers, footnotes, page breaks, and every publisher page-reference marker. Export a PDF and inspect it at 100% and at the intended reading size.

Google Docs pagination can change when text, fonts, margins, or images change. VistaType does not provide automatic page-number mapping or guarantee that the final PDF will match the on-screen pagination.

## Development, tests, and release artifacts

The Google Docs source is in the repository's `GoogleDoc/` directory. Its automated checks validate Apps Script syntax and the manifest, run mocked runtime smoke tests, check documentation/source integrity, and generate the user-guide and starter-template DOCX assets. Release automation packages the source ZIP, editable DOCX guide, starter-template DOCX, PDF guide, and checksums for pushed tags.

These automated checks do not replace a live Google Workspace deployment. The add-on still requires a test deployment, scope authorization, and real-document integration testing before it should be considered validated for a user's Workspace environment.

## Complete Google Docs documentation

- [Full Google Docs user guide](google-docs-user-guide.md) — installation, preparation, every action group, limitations, and review checklist.
- [Feature and parity matrix](google-docs-porting-matrix.md) — Writer command-family coverage and deferred workflows.
- [Table conversion boundaries](google-docs-table-boundaries.md) — exact preservation limits and unsupported Writer behavior.
- [Google Docs source and release README](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/GoogleDoc/README.md).
- [Apps Script source tree](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/tree/main/GoogleDoc).
- [Release downloads](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases).
