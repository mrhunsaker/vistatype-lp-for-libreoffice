# VistaType for LibreOffice Writer

<small>Native Writer extension · Python 3 · UNO</small>

VistaType for LibreOffice is the native Writer extension for large-print document preparation. It is the most extensively validated of the three current integrations and provides a broad set of document conversion and maintenance commands.

[Open the complete LibreOffice user guide](user-guide.md) · [Install and build](#install-and-build) · [Toolbar reference](toolbar.md)

## Main capabilities

- **Large-print conversion:** body text sizes from 14–42 pt, larger heading hierarchy, paragraph styles, font and line spacing.
- **One-step preparation:** candidate print-page tagging, text cleanup, large-print styling, table banding, picture-description captions, repeated table headers, and contents/field refresh.
- **Seven toolbar dialogs:** Convert, Text cleanup, Paragraph and styles, Page and graphics, Contents and page numbers, Tables and lists, and Tools.
- **Page layouts:** US Letter margin presets, bound-book layouts, and supported tablet/iPad portrait and landscape presets.
- **Cleanup:** tabs, whitespace, punctuation, dashes, fractions, small caps, italics, ABBYY style repair, and common publishing artifacts.
- **Tables and graphics:** table banding and borders, header repetition, image resizing, table/list conversions, and page-reference utilities.

## Install and build

Requirements: Python 3 and LibreOffice Writer. From the repository root:

```bash
cd LibreOffice
python3 extension/build_extension.py
```

This creates `built-extension/vistatype-lp.oxt`. With LibreOffice closed, install it using:

```bash
unopkg add --force built-extension/vistatype-lp.oxt
```

Alternatively, use **Tools → Extensions → Add**. Restart LibreOffice after installation. Install Atkinson Hyperlegible Next if available on the system; without it, Writer substitutes another font.

## First document

1. Use **File → Save As** to create a working copy. Full conversion changes styles and cannot reliably be reversed with Undo.
2. Open **View → Toolbars → VistaType Large Print** if the toolbar is hidden.
3. Set page geometry in **Page and graphics** if required.
4. Choose **Convert → Do everything at** the desired size.
5. Inspect headings, tables, images, page breaks, and detected page-number lines before distributing the document.

The one-step command does not select page geometry. A line containing only a number can be mistaken for a print-page number; review automatically tagged candidates.

## Validation and boundaries

The December 2026 live audit reports 29/29 checks passing against LibreOffice 24.2.7 on Linux. Windows behavior and broad real-world DOCX/ODT coverage have not been established. Some table/list conversions intentionally handle only supported structures and may not preserve all embedded objects or rich formatting.

See [port status](port-status.md), [parity audit](parity-audit.md), [table conversion audit](guides/table-conversions.md), and [testing guide](testing.md) for current evidence and caveats.

## Detailed references

- [Complete user guide](user-guide.md)
- [Install and setup](installing.md) · [Getting started](getting-started.md)
- [Toolbar reference](toolbar.md) · [All macro commands](macros.md)
- [Building](building.md) · [Developer guide](developer.md)
- [Architecture](architecture.md) · [Tests](testing.md)


## First-document workflow

```mermaid
flowchart TD
 A[Open source document] --> B[Save a working copy]
 B --> C{Need different page geometry?}
 C -->|Yes| D[Set page layout and margins]
 C -->|No| E[Choose target print size]
 D --> E
 E --> F[Run Do everything at target size]
 F --> G[Review tagged page-number candidates]
 G --> H[Inspect headings, tables, images and page breaks]
 H --> I{Output acceptable?}
 I -->|No| J[Correct issues and rerun selected tools]
 J --> H
 I -->|Yes| K[Save and inspect PDF]
```

## Product scope and runtime

The LibreOffice edition is a native Writer extension packaged as an OXT. Its toolbar and dialog layer calls Python command handlers, which use LibreOffice's UNO component model to inspect and modify the open Writer document. It runs inside the LibreOffice process; it is not a Google Docs add-on, a standalone document converter, or a generic Python script that can be run against any office suite.

The implementation is the primary maintained Writer edition and the reference port for much of the OpenOffice work. Its feature set is broader than the Google Docs adapter because UNO exposes Writer-specific document, style, page-style, table, image-anchor, and field operations.

## Requirements and installation

**Requirements**

- A supported desktop installation of LibreOffice Writer.
- Python 3-compatible extension runtime bundled with the selected LibreOffice build.
- Atkinson Hyperlegible Next recommended for the intended typography. The extension can run if the font is missing, but LibreOffice will substitute another font.
- A writable document copy. Conversion changes styles and direct formatting; Undo is not a reliable rollback mechanism.

**Install a release package**

1. Download the LibreOffice-specific OXT from [GitHub Releases](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases). Do not use the OpenOffice package even if the filename is also `vistatype-lp.oxt`.
2. Close every LibreOffice process, including the Start Center.
3. Install through **Tools → Extensions → Add**, or from the LibreOffice installation directory run `unopkg add --force path/to/vistatype-lp.oxt`.
4. Restart Writer. If necessary, enable **View → Toolbars → VistaType Large Print**.
5. Confirm that the seven VistaType toolbar buttons appear.

To build from source, use Python 3 from the repository's `LibreOffice/` directory:

~~~bash
python3 extension/build_extension.py
~~~

The build creates `built-extension/vistatype-lp.oxt`. To update, close LibreOffice and install the new OXT with `--force`. To remove it, use the Extension Manager or `unopkg remove org.vistatype.largeprint`.

See [Installing](installing.md) and [Building](building.md) for platform-specific paths, troubleshooting, and packaging details.

## Toolbar and command families

The extension presents seven dialogs. Each groups related actions so the user can run a full preparation or a single targeted operation.

| Toolbar dialog | Scope |
|---|---|
| **Convert** | Full large-print conversion at a selected size; one-step preparation; conversion without the full preparation sequence |
| **Text cleanup** | Whitespace, tabs, line breaks, dashes, hyphens, punctuation, fractions, ordinals, bullets, small caps, italics, white text, OCR/ABBYY artifacts, and blank paragraphs |
| **Paragraph and styles** | Body and heading sizes, selected text, title case, paragraph keep/page-break controls, VistaType style normalization, borders, colors, indents, and character spacing |
| **Page and graphics** | Letter and tablet page presets, mirrored/bound layouts, page color/display, headers/footers, page breaks, image anchoring, image resizing, and image-description captions |
| **Contents and page numbers** | Contents cleanup, field/index refresh, print-page candidate tagging, $pg validation, page-number bars, and tab stops |
| **Tables and lists** | Empty-cell handling, table integrity checks, table banding, border weights, repeated header rows, table/list conversions, transposition, cell formatting, and list materialization |
| **Tools** | Settings inspection, fill-in lines, hyperlink display/cleanup, template attachment, and file-format compatibility checks |

The exact command names, macro names, and command-specific cautions are maintained in the [generated command reference](macros.md). The [toolbar reference](toolbar.md) explains the dialogs and their launch behavior.

## Typography and document preparation

The standard large-print size choices run from **18 to 42 points in 2-point increments**. VistaType applies a larger heading hierarchy rather than making every paragraph visually identical. The large-print style system includes heading, body, list, caption, highlight, and box styles, with VistaType colors and paragraph spacing.

The **Do everything at [size]** command is the coordinated preparation pipeline. It:

1. Finds paragraphs that look like publisher print-page numbers and tags candidates with $pg markers.
2. Runs the large-print conversion and supported text cleanup.
3. Applies the selected body size, heading hierarchy, font, and paragraph styling.
4. Applies table banding and supported table formatting.
5. Displays available picture descriptions as caption paragraphs.
6. Formats print-page-number bars and updates contents/fields where supported.

**Do everything does not choose page size or margins.** Select the desired page preset separately before running it. Automatically detected page-number candidates must be reviewed: a standalone number may be a math answer, list item, or other content rather than a print-page reference.

## Page layout, graphics, and publisher references

The page-layout dialog includes US Letter presets with several margin widths and mirrored/bound variants, plus supported tablet/iPad portrait and landscape page sizes. Page geometry is stored with the document. The bound presets mirror facing-page margins and provide additional inside binding space.

Graphics tools can resize oversized pictures without enlarging smaller images, anchor pictures as characters, and turn available image descriptions into caption paragraphs. These operations should be checked where pictures occur in tables, frames, or complex layouts.

Publisher page references use the visible $pg marker convention. VistaType can find candidate paragraphs, tag or untag a selected paragraph, validate tags, and format tagged paragraphs as page-number bars. This is a publisher reference workflow; it does not infer the true pagination of an arbitrary source document.

## Tables, lists, and structural transformations

Table tools include alternating color bands, grayscale and high-contrast treatments, empty-cell fill, table integrity reporting, header-row repetition, border-weight scaling, and text cleanup inside cells. Conversion tools include row-oriented table-to-list workflows, row-and-column-header workflows, one-paragraph-per-cell conversion, transposition, and two-/three-column reflow.

These are not interchangeable transformations. Some deliberately replace a table with text and may discard cell formatting or embedded objects. Use the table integrity check first, review the exact command description, and run structural conversions only on a copy. The [table conversion guide](guides/table-conversions.md) documents source preconditions, image handling, list grouping, transcriber notes, and preservation boundaries.

## Recommended first-document workflow

~~~mermaid
flowchart TD
 A[Open source in Writer] --> B[Save a separate working copy]
 B --> C[Choose Letter or tablet page preset]
 C --> D[Review source tables, lists, images and page references]
 D --> E[Run Do everything at the target size]
 E --> F[Review automatically tagged $pg candidates]
 F --> G[Inspect headings, tables, captions and pagination]
 G --> H{Any corrections needed?}
 H -->|Yes| I[Run targeted commands; compare with source]
 I --> G
 H -->|No| J[Save and export PDF]
 J --> K[Review PDF at intended print size]
~~~

## File compatibility and validation

VistaType can report file-format compatibility, but conversion does not guarantee that every target format preserves all Writer-specific styles, fields, page settings, or embedded objects. Keep an editable Writer source and review the exported deliverable.

The current published live audit reports **29 of 29 checks passing on Linux with LibreOffice 24.2.7**; the repository also records testing against another Linux LibreOffice version. This is evidence for the tested environment, not a claim that all operating systems, all LibreOffice releases, or arbitrary source documents have been validated. Windows behavior and broad real-world DOCX/ODT coverage remain unestablished. See [port status](port-status.md), [parity audit](parity-audit.md), and [testing](testing.md).

## Complete LibreOffice documentation

- [Full user guide](user-guide.md) — installation, toolbar walkthrough, detailed conversion behavior, page presets, and command reference.
- [Every command and macro name](macros.md).
- [Toolbar dialogs and icons](toolbar.md).
- [Install and troubleshoot](installing.md) · [build the OXT](building.md).
- [Table conversion guide](guides/table-conversions.md).
- [Architecture](architecture.md) · [developer guide](developer.md) · [testing](testing.md).
- [Port status](port-status.md) · [parity audit](parity-audit.md).
