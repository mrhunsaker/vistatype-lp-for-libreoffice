# Python API reference

This reference is generated from the Python package source with [mkdocstrings](https://mkdocstrings.github.io/). The rendered signatures and docstrings are extracted from the code at documentation-build time; the hand-written pages in this section explain behavior and compatibility boundaries.

## Package modules

### Conversion functions

The conversion module contains document cleanup, formatting, table/list transformations, pagination helpers, and pure functions that can be tested without a live Writer document.

::: vistatype_lp.conversions
    options:
      members: true
      show_root_heading: false
      show_source: true
      show_if_no_docstring: true

### Ported legacy routines

These functions implement selected workflows from the original Word VBA implementation using Writer's UNO document model.

::: vistatype_lp.legacy_ports
    options:
      members: true
      show_root_heading: false
      show_source: true

### Large-print layout

::: vistatype_lp.large_print
    options:
      members: true
      show_root_heading: false
      show_source: true

### Writer utility layer

::: vistatype_lp.writer_util
    options:
      members: true
      show_root_heading: false
      show_source: true

## Runtime and compatibility

- Functions that accept Writer documents, ranges, tables, cursors, or styles require a live LibreOffice UNO runtime unless their docstring explicitly identifies them as pure helpers.
- Pure text/specification helpers should remain independent of UNO so that edge cases can be covered by ordinary unit tests.
- The Apache OpenOffice port is a separate Python 2.7-compatible implementation. This Python 3 API reference does not describe its import surface.
- The Google Docs add-on is Apps Script and is documented separately in the [Google Docs overview](../google-docs.md) and [porting matrix](../google-docs-porting-matrix.md).
- Treat the hand-written [conversion reference](conversions.md), [legacy routine map](legacy-ports.md), and [layout reference](large-print.md) as behavioral guides. The generated API reference describes the source currently checked out for the documentation build.

## API documentation conventions

Public functions should have docstrings that state purpose, parameters, return values, exceptions, side effects, and runtime requirements where applicable. Mark destructive operations and text-only transformations explicitly. Keep examples minimal and safe to run on a disposable document.

When changing a public function signature or behavior:

1. Update or add its tests.
2. Update its docstring and the relevant hand-written API page.
3. Record the change in `LibreOffice/CHANGELOG.md`.
4. Build the site and check the generated reference for import or rendering warnings.
