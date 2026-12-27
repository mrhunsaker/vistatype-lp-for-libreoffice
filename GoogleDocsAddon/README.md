# VistaType Large Print for Google Docs

Native Google Apps Script implementation for Google Docs. It is a Google Docs adapter, not a runtime for the LibreOffice UNO/Python code.

## Initial feature scope

- Google Workspace add-on home card with large-print controls.
- Body text and heading formatting; body size selectable from 14–42 pt.
- Basic cleanup of repeated spaces/tabs, punctuation spacing, zero-width spaces, common fractions, ellipses, and double hyphens.
- Alternating yellow/white table-row backgrounds.
- Insertion of a highlighted, searchable `$pg N` print-page marker.

This first port does not claim command-for-command parity with LibreOffice or Word. It does not provide automatic page presets, automatic page-number detection, image resizing/captions, or advanced table/list transformations. Google Docs has a different pagination and document API; inspect the output before sharing or printing.

## Development installation

1. Make a copy of the source document before testing.
2. Create a project at [script.google.com](https://script.google.com/).
3. Copy `Code.gs` into the project. In Project Settings, enable the `appsscript.json` manifest and replace it with the manifest in this folder.
4. Save, choose **Deploy → Test deployments**, and select **Google Docs** as the editor.
5. Open a Google Doc with the test deployment installed. Open the add-on from the Google Workspace side panel and use its card controls.
6. Authorize the current-document and container-UI scopes when prompted.

The release ZIP contains Apps Script source and a manifest. It is not a Marketplace installation package and does not publish a Google Apps Script project automatically. Marketplace publication requires separate Cloud/OAuth configuration and publisher action.

## User workflow

1. Make a copy of the original Google Doc.
2. Open VistaType from the Google Workspace side panel.
3. Enter a body size from 14 through 42 points and select **Apply large-print formatting**, or select **Prepare document (18 pt)**.
4. Use **Clean text**, **Apply table bands**, and **Append print-page marker** as needed.
5. Use Atkinson Hyperlegible Next if available in the Google Docs font picker; otherwise choose a supported readable sans-serif.
6. Review headings, tables, images, lists, headers/footers, page breaks, and page count. Export and inspect a PDF when exact pagination matters.

## Build

From the repository root:

```bash
python3 -m pip install python-docx
python3 GoogleDocsAddon/templates/build_assets.py --output-dir /tmp/vistatype-google-docs
node --check < GoogleDocsAddon/Code.gs
```

The release workflow creates a user-guide PDF, a starter-template DOCX, and a ZIP of the Apps Script source for each pushed `v*` tag.

## License

GPL-3.0-or-later. See the repository-root `LICENSE`.
