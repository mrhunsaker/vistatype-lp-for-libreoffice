# VistaType Large Print — Google Docs Add-on

This directory contains the native Google Apps Script implementation for Google Docs. It is a separate adapter: LibreOffice UNO/Python scripts cannot run inside Google Docs.

## Contents
- Code.gs — Workspace add-on card, user actions, and operation dispatch.
- modules/ — formatting, cleanup, tables, images/lists, reference-page helpers, and compatibility reporting.
- appsscript.json — Docs add-on manifest and minimum OAuth scopes.
- docs/user-guide.md — complete end-user guide.
- CHANGELOG.md — implementation and audit history.
- tools/build_assets.py — generates the editable user-guide DOCX and starter-template DOCX.
- tests/ — source-integrity checks, mocked Apps Script runtime smoke tests, and build-asset tests.

## Feature coverage
| LibreOffice feature group | Google Docs implementation |
|---|---|
| Large-print conversion and style sizes | Body size 14–42 pt; heading hierarchy and VistaType colors |
| Cleanup spaces, tabs, punctuation, dashes, fractions | Conservative regex cleanup; preserves blank paragraphs and tab stops unless tab conversion is explicitly requested |
| Hyperlinks | Replace link text with URL; remove hyperlink formatting; white-text cleanup |
| Paragraph and heading styles | Heading spacing, font sizing, line spacing, explicit page breaks before Heading 1, margin presets |
| Page layout | Letter margin presets only; page dimensions and mirrored margins unsupported |
| Graphics | Resize oversized inline images; alt-description captions |
| Table colors and headers | Yellow, grayscale, high-contrast bands; first-row and first-column headers |
| Table conversion | Top-level table-to-labeled-paragraph conversion; first-table transpose; fill empty cells |
| Lists | Materialize top-level list items as visible bullet paragraphs while retaining exposed indentation |
| TOC and publisher page markers | Native and manually typed TOC cleanup, candidate scan, $pg append and validation |
| Compatibility | Structural audit of nested/ragged tables, images without alt descriptions, inline drawings, footnotes, unsupported elements, and header/footer sections |

## Install / test deployment
1. Create an Apps Script project at https://script.google.com/.
2. Add Code.gs and each script in modules/ as separate .gs files.
3. Enable the manifest in Project Settings and copy appsscript.json.
4. Use Deploy → Test deployments, selecting Google Docs.
5. Open the test deployment in a Google Doc and open VistaType in the Workspace side panel.

The release ZIP is source code, not a Marketplace installation. Marketplace publication needs separate Cloud/OAuth and publisher configuration.

## Build local companion documents
~~~bash
python3 -m pip install python-docx
python3 GoogleDoc/tools/build_assets.py --output-dir /tmp/vistatype-google-docs
~~~
The script creates VistaType-Google-Docs-User-Guide.docx and VistaType-Google-Docs-Template.docx. The Google Docs CI workflow also publishes these generated DOCX files as a downloadable workflow artifact when its checks run. The release workflow converts the guide DOCX to PDF.

## Important API boundaries
The add-on uses the Apps Script DocumentApp API and works on the whole document body, not the current selection. Some operations replace structures (table-to-text, transpose, list materialization); use a copy first. DocumentApp does not expose dependable paper-size, mirrored-margin, pagination, floating drawing, text-box, or all paragraph-keep controls. These are documented as limitations rather than silently approximated.

The code has not been run inside a live Google Workspace account. Validate a test deployment against representative documents before production use.

## License
GPL-3.0-or-later; see the repository-root LICENSE.


## Porting approach
The implementation is organized around the LibreOffice feature families while using Google Docs-native APIs. Operations that can damage structure (table conversion, transpose, list materialization, and broad font resets) should only be run on a duplicate. The companion `docs/porting-matrix.md` records the supported, partial, and deferred command families.
