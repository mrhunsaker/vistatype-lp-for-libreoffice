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
