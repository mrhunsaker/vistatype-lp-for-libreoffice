# VistaType for Apache OpenOffice Writer

<small>Separate Writer extension · Python 2.7-compatible port · Experimental</small>

VistaType for Apache OpenOffice is a separate extension for Apache OpenOffice Writer 4.1. It prepares Writer documents in large print using a port of the VistaType command families and toolbar organization. It has its own OXT package, Python 2.7-compatible code, build process, bundled template, tests, and user documentation.

[Read the complete OpenOffice user guide](openoffice-user-guide.md) · [Install and build](#requirements-and-installation) · [OpenOffice source folder](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/tree/main/OpenOffice)

<badge color="warning">Experimental — in-application validation is limited</badge>

Every button, command, the template and each function are defined in the [complete reference](openoffice-reference.md).

## Purpose and intended use

The OpenOffice edition is for users who prepare large-print documents in Apache OpenOffice Writer and need a native Writer toolbar rather than a Google Docs add-on or LibreOffice extension. Its command families follow the same broad VistaType workflow: large-print typography, text cleanup, paragraph styles, page setup, graphics, contents and page references, tables, lists, and production utilities.

This port is maintained separately. A LibreOffice change does not automatically appear in the OpenOffice edition, and passing a LibreOffice test does not prove that a command works in OpenOffice.

## Main capabilities

- **Large-print typography:** body-size commands from 18–42 pt in 2-point increments, heading hierarchy, large-print font, and VistaType paragraph styles.
- **One-step preparation:** candidate page-number tagging, text cleanup, large-print conversion, table banding, picture-description captions, page-number bars, and repeated table header rows.
- **Seven toolbar dialogs:** Convert; Text cleanup; Paragraph and styles; Page and graphics; Contents and page numbers; Tables and lists; Tools.
- **Page layouts:** US Letter margin presets, mirrored/bound layouts, and supported tablet portrait/landscape presets.
- **Text cleanup:** tabs, spaces, punctuation, dashes, hyphens, fractions, ordinals, bullets, small caps, italics, white text, ABBYY styles, blank paragraphs, and selected text-box/frame operations.
- **Paragraph and styles:** size and heading controls, keep-with-next, keep-lines-together, page-break-before, VistaType colors, borders, list indents, and character spacing.
- **Tables and lists:** table banding, empty-cell fill, integrity checks, repeated headers, border weights, table-to-list conversions, transcriber notes, transpose, reflow, cell formatting, and list-to-text conversion.
- **Graphics:** resize oversized pictures, anchor pictures as characters, and add available picture descriptions as captions.
- **Publisher references:** candidate page-number tagging, $pg validation, page-number bars, and contents cleanup.
- **Production tools:** hyperlink address handling, fill-in lines, settings inspection, template attachment, and file-format checks.

## Runtime and package distinction

The OpenOffice extension is built for the Python 2.7-compatible runtime used by Apache OpenOffice 4.1. It is not the LibreOffice OXT with a different label. The two packages may have the same filename, but they target different runtimes and must not be interchanged.

The OpenOffice source is under `OpenOffice/Python27Version/`. It includes the extension package source, tests, build scripts, and OpenOffice-specific template. The port uses Python 2.7-compatible code and maintains separate compatibility checks.

## Requirements and installation

**Requirements**

- Apache OpenOffice 4.1 Writer.
- The OpenOffice-specific `vistatype-lp.oxt` package from [GitHub Releases](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases).
- Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono (see the repository's `fonts` folder).
- A working copy of the document to convert.

**Install**

1. Download the OpenOffice-specific release package. Do not install the LibreOffice OXT.
2. Install both Atkinson Hyperlegible fonts and restart OpenOffice.
3. Close all OpenOffice windows and the Quickstarter.
4. Open **Tools → Extension Manager** in Writer. Remove an older VistaType version if necessary.
5. Choose **Add** and select the OpenOffice-specific OXT.
6. Restart OpenOffice completely.
7. If the toolbar is hidden, enable **View → Toolbars → VistaType Large Print**.

If the toolbar does not appear, the full user guide explains how to open the dialog macros through **Tools → Macros**. Keep the package filename exactly `vistatype-lp.oxt`.

**Build from source**

~~~bash
cd OpenOffice/Python27Version
python3 extension/build_extension.py
~~~

Where available, the Python interpreter shipped with OpenOffice can also run the build script. The output is `OpenOffice/Python27Version/built-extension/vistatype-lp.oxt`.

The release includes an OpenOffice-specific `LargePrintTemplate.ott`. You can use the bundled template or install a copy in your OpenOffice user template directory. The user guide describes the platform-specific template paths and the **Attach the large-print template** command.

## First document: recommended workflow

1. Open the source document and use **File → Save As** to make a working copy.
2. Confirm that the OpenOffice-specific extension and font are installed.
3. Open **Page and graphics** and choose a page-size/margin preset if required.
4. Open **Convert** and run **Do everything at** the target size (18–42 pt in 2-point increments).
5. Review the number of page references tagged and check that each candidate is actually a publisher page number.
6. Inspect headings, tables, pictures, captions, page breaks, and the complete document.
7. Save and export PDF for review.

~~~mermaid
flowchart TD
 A[Open document in Apache OpenOffice] --> B[Save a working copy]
 B --> C[Choose page size and margins if needed]
 C --> D[Review tables, lists, images and page references]
 D --> E[Run Do everything at target size]
 E --> F[Review page-number candidates and formatting]
 F --> G[Export and inspect PDF]
 G --> H{Validated in Apache OpenOffice itself?}
 H -->|No| I[Record the issue; treat result as experimental]
 H -->|Yes| J[Review final document before distribution]
~~~

## Toolbar and command families

| Dialog | What it covers |
|---|---|
| **Convert** | One-step preparation and individual large-print conversion |
| **Text cleanup** | Tabs, spaces, punctuation, dashes, fractions, ordinals, bullets, small caps, italics, white text, ABBYY styles, blank paragraphs, and text boxes/frames |
| **Paragraph and styles** | Body and heading sizes, selected text, title case, keep-with-next, keep-lines-together, page-break-before, style setup, colors, borders, indents, and character spacing |
| **Page and graphics** | Letter/tablet presets, mirrored/bound margins, black/white page modes, headers/footers, page breaks, image anchoring/resizing, and description captions |
| **Contents and page numbers** | Contents cleanup, candidate page tagging, $pg validation, page-number bars, and tab stops |
| **Tables and lists** | Empty-cell fill, table integrity, banding, borders, repeated headers, table-to-list workflows, transcriber notes, transpose, reflow, cell formatting, and list materialization |
| **Tools** | Settings inspection, fill-in lines, hyperlink address handling, template attachment, and file-format compatibility checks |

The [complete user guide](openoffice-user-guide.md) contains detailed command descriptions and cautions. Commands can operate on the current paragraph or table, the first table, or every table. Read each command's scope before running it.

## Page layout, graphics, and print references

Page presets include US Letter with several margin widths and mirrored/bound variants, plus supported tablet page dimensions in portrait and landscape. The bound layouts mirror facing pages and provide additional inside binding space.

Graphics commands can shrink oversized pictures, anchor pictures as characters, and insert picture descriptions as caption paragraphs. Page tools also include black/white display modes, field/index refresh, and selected header/footer operations.

Publisher print-page references use the $pg marker convention. VistaType can locate likely candidates, tag a paragraph, validate tags, and format tagged paragraphs as page-number bars. It does not infer the true pagination of an arbitrary source document.

## Tables, lists, and document structure

The table/list family includes table integrity reporting, empty-cell fill, yellow/white, grayscale, and high-contrast banding, repeated header rows, border-weight adjustment, row-only table-to-list conversion, row-and-column-header conversion, one-paragraph-per-cell conversion, transpose, and two-/three-column reflow. The Writer workflows can include image-aware handling, list paragraph styles, keep-with-next grouping, and transcriber-note insertion. Other commands materialize automatic numbering, change one-row tables to vertical lists, and style cell text and pictures.

Some operations replace source structures or discard formatting. Inspect the source table, read the command-specific instructions, and keep an untouched copy. The [table conversion guide](guides/table-conversions.md) describes the intended Writer conversion families and preservation concerns.

## Experimental status and validation

**This port remains experimental.** Automated tests exercise Python 2.7-compatible code, compare selected behavior with the LibreOffice implementation, and build the OpenOffice package. They do not establish that every command works correctly in a live Apache OpenOffice installation. In-application validation is limited.

Use document copies, inspect every result, and record the exact OpenOffice version, operating system, command, and complete error message when reporting a problem. Do not use LibreOffice test results as proof of OpenOffice runtime compatibility.

## Complete OpenOffice documentation

- [Full OpenOffice user guide](openoffice-user-guide.md) — installation, bundled template, toolbar walkthrough, every command family, and troubleshooting.
- [OpenOffice project README](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/README.md).
- [Python 2.7 port developer README](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/Python27Version/README.md).
- [OpenOffice source tree](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/tree/main/OpenOffice).
- [Release downloads](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases).
