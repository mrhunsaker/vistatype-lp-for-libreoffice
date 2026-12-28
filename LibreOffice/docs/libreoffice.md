# VistaType for LibreOffice Writer

<small>Native Writer extension · Python 3 · UNO · Primary maintained Writer implementation</small>

VistaType for LibreOffice is a desktop extension for preparing existing Writer documents as readable large-print editions. It brings typography, paragraph and heading styles, page setup, text cleanup, table and list operations, image descriptions, and publisher page-reference tools into Writer's toolbar.

[Read the complete user guide](user-guide.md) · [Install and build](#requirements-and-installation) · [Toolbar and command reference](toolbar.md) · [All commands and macro names](macros.md)

<badge color="success">Most extensively validated platform edition</badge>

## Purpose and intended use

VistaType addresses the fact that large-print production is more than enlarging text. Increasing type size changes line lengths and pagination; headings, lists, tables, graphics, page references, and paragraph spacing must also be reviewed. The extension provides a coordinated preparation pipeline plus individual commands for targeted repairs.

It is intended for transcribers, accessible-format producers, publishers, educators, organizations, and individuals who prepare documents for readers with low vision. It assists with production but does not replace a final human accessibility and proofreading review.

## Main capabilities

- **Large-print typography:** body sizes from 18–42 pt in 2-point increments, larger heading hierarchy, Atkinson Hyperlegible Next, VistaType styles, paragraph spacing, and line spacing.
- **One-step preparation:** candidate print-page tagging, text cleanup, typography, table banding, picture-description captions, repeated table headers, and contents/field refresh.
- **Seven toolbar dialogs:** Convert; Text cleanup; Paragraph and styles; Page and graphics; Contents and page numbers; Tables and lists; Tools.
- **Page layouts:** US Letter margin presets, mirrored/bound layouts, and supported tablet/iPad portrait and landscape presets.
- **Text cleanup:** spaces, tabs, punctuation, dashes, hyphens, fractions, ordinals, small caps, italics, white text, ABBYY style repair, blank paragraphs, and publishing artifacts.
- **Tables and lists:** table banding and borders, integrity checks, repeated header rows, empty-cell fill, table/list conversions, transposition, reflow, and list materialization.
- **Graphics:** resize oversized images, anchor images as characters, and place available image descriptions in caption paragraphs.
- **Publisher references:** find likely page-number lines, add and validate $pg markers, and format tagged references as page-number bars.
- **Production utilities:** clean contents text, update fields/indexes, inspect settings, add fill-in lines, handle hyperlink display, attach the large-print template, and check file-format compatibility.

## Runtime and architecture

The LibreOffice edition is an OXT extension. Its toolbar and dialogs call Python command handlers, which use the LibreOffice UNO component model to inspect and modify the open Writer document. The code runs inside LibreOffice's extension runtime. It is not a standalone Python converter and it is not compatible with Apache OpenOffice's separate extension runtime.

The LibreOffice implementation is the principal maintained Writer port. The OpenOffice edition is maintained separately, and Google Docs uses a separate Apps Script implementation.

## Requirements and installation

**Requirements**

- LibreOffice Writer.
- The LibreOffice-specific OXT package.
- Atkinson Hyperlegible Next (text) and Atkinson Hyperlegible Mono (fixed-width text); repaired copies are in the repository's `fonts` folder. If either is unavailable, Writer substitutes another font and a message says so.
- A working copy of the source document.

**Install a release package**

1. Download the LibreOffice-specific OXT from [GitHub Releases](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases). Do not install the OpenOffice package even if its filename is also `vistatype-lp.oxt`.
2. Close every LibreOffice process, including the Start Center.
3. Install using **Tools → Extensions → Add**, or run the following from the LibreOffice installation directory:

~~~bash
unopkg add --force path/to/vistatype-lp.oxt
~~~

4. Restart LibreOffice.
5. If the toolbar is hidden, choose **View → Toolbars → VistaType Large Print**.

To build from source, run from the repository's `LibreOffice/` directory:

~~~bash
python3 extension/build_extension.py
~~~

The build writes `built-extension/vistatype-lp.oxt`. To update, close LibreOffice and reinstall with `--force`. To remove the extension, use Extension Manager or run `unopkg remove org.vistatype.largeprint`.

See [Installing](installing.md) and [Building](building.md) for OS-specific paths, troubleshooting, and packaging detail.

## First document: recommended workflow

1. Open the source document and use **File → Save As** to create a working copy.
2. Install or confirm the availability of Atkinson Hyperlegible Next.
3. Open **Page and graphics** and choose a page-size/margin preset if the output requires different geometry.
4. Review source page references, tables, lists, and images before a broad conversion.
5. Open **Convert** and run **Do everything at** the selected size, or run only the individual commands needed.
6. Review every automatically tagged page-number candidate. A standalone number can be ordinary content rather than a publisher page number.
7. Inspect headings, tables, image descriptions, page breaks, contents, and the complete pagination.
8. Save, export PDF, and review the PDF at the intended reading size.

~~~mermaid
flowchart TD
 A[Open source in Writer] --> B[Save a working copy]
 B --> C{Need different page geometry?}
 C -->|Yes| D[Choose Letter or tablet page preset]
 C -->|No| E[Review source structure]
 D --> E
 E --> F[Run Do everything at target size]
 F --> G[Review $pg candidates and formatting]
 G --> H[Inspect tables, images, contents and pagination]
 H --> I{Any corrections needed?}
 I -->|Yes| J[Run targeted commands and compare]
 J --> H
 I -->|No| K[Save and export PDF]
 K --> L[Review PDF at intended print size]
~~~

## Typography and coordinated preparation

The standard body-size commands run from 18 through 42 points in 2-point increments. VistaType applies a heading hierarchy rather than making all paragraphs visually identical. Its style system includes body, heading, list, caption, highlight, and box styles, with VistaType colors and spacing.

**Do everything at [size]** is the coordinated preparation command. It tags likely publisher page-number lines, runs the large-print conversion and supported cleanup, applies typography and paragraph styling, bands tables, displays available picture descriptions as captions, repeats table header rows, formats tagged page-number bars, and refreshes contents/fields where supported.

This command **does not choose page size or margins**. Set page geometry separately before conversion. Review automatically tagged page-number candidates; number-only paragraphs can be misidentified.

Imported fixed-width text moves to Atkinson Hyperlegible Mono, and unknown or Body Text styles become normal text. The [complete reference](reference.md) defines every button, command, the template and each function, with diagrams.

## Toolbar and command reference

| Dialog | What it covers |
|---|---|
| **Convert** | One-step preparation and individual large-print conversion at supported sizes |
| **Text cleanup** | Tabs, spaces, line breaks, punctuation, dashes, hyphens, fractions, ordinals, bullets, small caps, italics, white text, OCR/ABBYY artifacts, and blank paragraphs |
| **Paragraph and styles** | Body and heading sizes, selected text, title case, keep-with-next, keep-lines-together, page-break-before, style normalization, colors, borders, indents, and character spacing |
| **Page and graphics** | Letter/tablet presets, mirrored/bound margins, page color/display, headers/footers, image anchoring/resizing, and description captions |
| **Contents and page numbers** | Contents cleanup, field/index refresh, candidate page tagging, $pg validation, page-number bars, and tab stops |
| **Tables and lists** | Empty-cell fill, table checks, banding, borders, repeated headers, conversions, transposition, reflow, cell styling, and list materialization |
| **Tools** | Settings inspection, fill-in lines, hyperlink address handling, template attachment, and file-format checks |

The [toolbar guide](toolbar.md) explains how to open the dialogs. The [command reference](macros.md) lists the exact action labels, macro names, effects, and warnings. Commands may act on the current paragraph, current table, first table, or every table; check each command's scope before running it.

## Page layout, graphics, and publisher page references

Page presets include US Letter with several margin widths and mirrored/bound variants, plus supported tablet/iPad portrait and landscape dimensions. These page properties are saved with the document. Bound presets provide additional inside binding space.

Graphics commands can shrink oversized pictures without enlarging smaller ones, anchor pictures as characters, and insert available image descriptions as caption paragraphs. Review placement around tables, frames, and complex image groups.

The $pg convention marks publisher print-page references. VistaType can find candidate paragraphs, tag or untag a selected paragraph, validate markers, and format tagged lines as page-number bars. It does not infer the true pagination of an arbitrary source file.

## Tables, lists, and structural transformations

Table operations include yellow/white, grayscale, and high-contrast banding; empty-cell fill; integrity checks; repeated header rows; border-weight scaling; and cell-text cleanup. Conversion operations include row-based table-to-list workflows, row-and-column-header workflows, one-paragraph-per-cell conversion, transposition, and two-/three-column reflow. List tools can materialize automatic numbering as typed text under supported conditions.

These operations have different preservation characteristics. Some replace a table or list with text and may discard cell formatting, native list semantics, or embedded objects. Check the table first, follow the command-specific preconditions, and retain the original. The [table conversion guide](guides/table-conversions.md) explains the legacy workflows, image-aware grouping, transcriber notes, and limitations.

## Compatibility and validation

The extension includes a file-format compatibility check, but that report does not guarantee that every target format preserves all Writer styles, fields, page settings, and embedded objects. Keep an editable Writer source and inspect the final exported file.

The current documented live audit reports **29 of 29 checks passing on Linux with LibreOffice 24.2.7**. The repository also records testing on another Linux LibreOffice version. This evidence applies to the tested environment; it does not establish compatibility with every OS, release, or arbitrary DOCX/ODT source. Windows behavior and broad real-world format coverage remain unestablished.

See [port status](port-status.md), [parity audit](parity-audit.md), and [testing](testing.md) for evidence and known gaps.

## Complete LibreOffice documentation

- [Full user guide](user-guide.md) — installation, toolbar walkthrough, conversion behavior, page presets, command details, and troubleshooting.
- [All commands and macro names](macros.md).
- [Toolbar dialogs and icons](toolbar.md).
- [Install and troubleshoot](installing.md) · [build the OXT](building.md).
- [Table conversion guide](guides/table-conversions.md).
- [Architecture](architecture.md) · [developer guide](developer.md) · [testing](testing.md).
- [Port status](port-status.md) · [parity audit](parity-audit.md).
