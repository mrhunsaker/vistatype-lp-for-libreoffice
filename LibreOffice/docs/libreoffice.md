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
