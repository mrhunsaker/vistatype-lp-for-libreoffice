# VistaType for Apache OpenOffice Writer

<small>Separate Writer extension · Python 2.7-compatible port · Experimental</small>

VistaType for Apache OpenOffice is a distinct extension for Apache OpenOffice Writer 4.1. It is not the LibreOffice OXT with a different label: it contains a Python 2.7-compatible port, its own build scripts, tests, template, and user documentation.

[Open the complete OpenOffice user guide](openoffice-user-guide.md) · [Install and build](#install-and-build) · [OpenOffice source folder](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/tree/main/OpenOffice)

## Main capabilities

The OpenOffice port follows the same broad command families and toolbar layout as the LibreOffice extension:

- Seven pink toolbar buttons: Convert, Text cleanup, Paragraph and styles, Page and graphics, Contents and page numbers, Tables and lists, and Tools.
- Large-print body and heading styles, common cleanup operations, and one-step document preparation.
- Letter margin presets, mirrored bound layouts, and supported tablet page presets.
- Publisher `$pg` print-page markers and page-number bars.
- Table banding, picture-description captions, repeated table headers, and selected table/list tools.
- A bundled OpenOffice large-print template, with optional installation into the user's template directory.

## Install and build

Requirements: Apache OpenOffice 4.1 Writer and the OpenOffice-specific package. Download the OpenOffice OXT from the [GitHub Releases](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases) page. Do not install the LibreOffice OXT: both packages may be named `vistatype-lp.oxt`, but their runtimes differ.

1. Close OpenOffice completely, including the Quickstarter.
2. In Writer, choose **Tools → Extension Manager**.
3. Remove an older VistaType extension if present.
4. Choose **Add** and select the OpenOffice `vistatype-lp.oxt`.
5. Restart OpenOffice completely.
6. Confirm the seven-button **VistaType Large Print** toolbar is visible under **View → Toolbars**.

To build from source:

```bash
cd OpenOffice/Python27Version
python3 extension/build_extension.py
# Or use the Python interpreter shipped with OpenOffice:
# /opt/openoffice4/program/python extension/build_extension.py
```

The output is `OpenOffice/Python27Version/built-extension/vistatype-lp.oxt`.

## First document

1. Save a copy of the source document; conversion changes styles and cannot reliably be undone.
2. Set the desired page size and margins using **Page and graphics**.
3. Choose **Convert → Do everything at** the target size (18–42 pt in 2 pt increments).
4. Review detected page-number lines, headings, tables, pictures, and page breaks.
5. Save and inspect the result, including a PDF export.

The combined conversion tags likely page numbers, cleans text, applies the font and styles, stripes tables, creates page-number bars, adds picture descriptions, and repeats table headers. It does not change page size or margins automatically.

## Status and limitations

**Experimental.** The port is built for the Python 2.7 environment used by Apache OpenOffice 4.1. Unit and bridge tests exercise its Python 2.7-compatible code, including comparison against LibreOffice behavior. It has **not** been thoroughly validated inside a running Apache OpenOffice installation. Treat the package as experimental, use document copies, and report full error messages when testing.

LibreOffice changes are not automatically inherited. Shared behavior is ported and maintained separately; platform-specific behavior can diverge. Do not assume that a LibreOffice test result proves OpenOffice runtime compatibility.

## Documentation

- [Complete OpenOffice user guide](openoffice-user-guide.md)
- [OpenOffice project README](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/README.md)
- [Python 2.7 port developer README](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/Python27Version/README.md)
- [Release downloads](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases)


## First-document workflow

```mermaid
flowchart TD
 A[Open source document] --> B[Save a copy]
 B --> C{Change page size or margins?}
 C -->|Yes| D[Set page geometry]
 C -->|No| E[Choose target print size]
 D --> E
 E --> F[Run Do everything]
 F --> G[Review page-number candidates and formatting]
 G --> H[Save and export PDF]
 H --> I{Validated in Apache OpenOffice?}
 I -->|No| J[Record issue; treat result as experimental]
 I -->|Yes| K[Continue document review]
```

## Product scope and runtime

The Apache OpenOffice edition is a separate Writer extension for **Apache OpenOffice 4.1**. It is built from a Python 2.7-compatible port because that is the Python environment used by the OpenOffice extension host. It has its own OXT build, bundled large-print template, tests, toolbar resources, and published user guide.

This is not the LibreOffice OXT renamed for OpenOffice. The two packages may share the filename `vistatype-lp.oxt`, but they target different runtimes and must not be interchanged. LibreOffice changes are not automatically inherited by the OpenOffice port; features are ported and tested separately.

## Requirements and installation

**Requirements**

- Apache OpenOffice 4.1 Writer.
- The OpenOffice-specific OXT package from [GitHub Releases](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases).
- Atkinson Hyperlegible Next recommended. Without it, the commands can run but the application substitutes an available font.
- A duplicate of the source document for conversion and testing.

**Install**

1. Download the OpenOffice-specific release package. Do not install the LibreOffice OXT.
2. Install Atkinson Hyperlegible Next and restart OpenOffice.
3. Close all OpenOffice windows and the Quickstarter.
4. In Writer, open **Tools → Extension Manager**. Remove an older VistaType version if one is installed.
5. Choose **Add** and select the OpenOffice OXT.
6. Restart OpenOffice completely.
7. Enable **View → Toolbars → VistaType Large Print** if the toolbar is not visible.

If the toolbar does not appear, the user guide describes how to launch the dialog macros through **Tools → Macros**. Keep the package filename exactly `vistatype-lp.oxt`.

**Build from source**

~~~bash
cd OpenOffice/Python27Version
python3 extension/build_extension.py
~~~

Where the bundled interpreter is available, the OpenOffice Python interpreter can also be used to run the build script. The package is written to `OpenOffice/Python27Version/built-extension/vistatype-lp.oxt`. The release includes the OpenOffice-specific `LargePrintTemplate.ott`; users may install it in their OpenOffice template directory or use the bundled copy.

## Toolbar and command families

The OpenOffice edition follows the same seven-dialog toolbar organization as the LibreOffice edition:

| Toolbar dialog | Main operations |
|---|---|
| **Convert** | Full large-print conversion at 18–42 pt in 2-point increments; one-step preparation and individual conversion commands |
| **Text cleanup** | Tabs, spaces, line breaks, punctuation, dashes, hyphens, fractions, ordinals, bullets, small caps, italics, white text, ABBYY styles, blank paragraphs, and text boxes/frames |
| **Paragraph and styles** | Large-print sizes, selected text, heading and VistaType style setup, title case, keep-with-next, keep-lines-together, page-break-before, borders, colors, indents, and character spacing |
| **Page and graphics** | Letter and tablet page presets, mirrored/bound layouts, black/white page display, header/footer operations, page breaks, image anchoring, resizing, and description captions |
| **Contents and page numbers** | Contents formatting, candidate page-number tagging, $pg validation, page-number bars, and tab stops |
| **Tables and lists** | Table banding, empty-cell fill, integrity checks, repeated headers, border weights, table-to-list workflows, transpose, reflow, cell styling, and list-to-text conversion |
| **Tools** | Settings inspection, fill-in lines, hyperlink address handling, template attachment, and file-format checks |

The [complete OpenOffice user guide](openoffice-user-guide.md) contains the command-by-command descriptions and important warnings. Commands can affect the paragraph under the cursor or the table containing the cursor; commands that affect every table or the first table are identified in the guide.

## Large-print conversion and page layout

The main conversion choices run from **18 to 42 points in 2-point increments**. VistaType applies a heading hierarchy, large-print font and paragraph styles, table banding, picture-description captions, page-number bars, and repeated table header rows as part of the combined preparation command.

The combined **Do everything at [size]** operation does not change page dimensions or margins. Choose a page preset first when the document needs a different page geometry. Supported page presets include US Letter with several margin widths, mirrored/bound variants, and portrait/landscape sizes for supported tablet devices.

The page and graphics tools also provide black/white page display modes, picture anchoring, image resizing, image-description captions, field/index refresh, and selected header/footer operations. Some of these operations can materially change document structure; review the user guide before using them on a production file.

## Tables, lists, contents, and page references

OpenOffice includes the Writer-style table and list command family: table integrity checks, empty-cell fill, table banding, header repetition, border weight adjustment, row-only and row/column-header list conversions, transcriber-note insertion, image-aware cell formatting, transposition, and two-/three-column text reflow. It also includes list-number materialization and tools for cleaning contents and formatting publisher page references.

A table conversion may replace the source table or change its structure. The legacy workflows have specific expectations about headers, merged cells, images, nested tables, and transcriber notes. Review the table before conversion and retain the original. See the table conversion guide for the intended Writer workflow and preservation warnings.

## First-document workflow

~~~mermaid
flowchart TD
 A[Open document in OpenOffice Writer] --> B[Save a working copy]
 B --> C[Choose page size and margins if needed]
 C --> D[Inspect page references, tables, lists and images]
 D --> E[Run Do everything at target size]
 E --> F[Review page-number candidates and converted formatting]
 F --> G[Export and inspect PDF]
 G --> H{Tested successfully in Apache OpenOffice?}
 H -->|No| I[Record the issue; keep the result experimental]
 H -->|Yes| J[Review final document before distribution]
~~~

## Experimental status and validation boundary

**This port remains experimental.** Python 2.7 compatibility tests and automated build checks exercise the ported code, and the repository compares selected behavior with the LibreOffice implementation. These checks do not establish that every command works correctly inside a running Apache OpenOffice installation. In-application validation is limited and must be performed separately.

Use copies, inspect all output, and report the exact OpenOffice version, operating system, action, and complete error message when testing. A passing LibreOffice test is not evidence of OpenOffice runtime compatibility. Keep the port's feature and test status separate from the LibreOffice status.

## Complete OpenOffice documentation

- [Full OpenOffice user guide](openoffice-user-guide.md) — installation, bundled template, toolbar walkthrough, all command families, and troubleshooting.
- [OpenOffice project README](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/README.md).
- [Python 2.7 port developer README](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/Python27Version/README.md).
- [OpenOffice source tree](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/tree/main/OpenOffice).
- [Release downloads](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases).
