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
