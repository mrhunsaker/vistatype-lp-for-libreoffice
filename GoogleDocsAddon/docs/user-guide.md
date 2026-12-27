# VistaType Large Print for Google Docs — User Guide

## Purpose
VistaType Large Print helps prepare Google Docs documents for readers who benefit from larger, clearer text. This is a native Apps Script add-on; it is not a one-for-one port of every Word or LibreOffice command.

## Before you begin
- Make a copy of the source document.
- Use Google Docs in a desktop browser.
- Install Atkinson Hyperlegible Next if it is available in your font picker.
- Review the output before distributing or printing.

## Open VistaType
Open a Google Doc where the add-on is installed. Open VistaType from the Google Workspace side panel. Its card provides the large-print and cleanup actions.

## Install the add-on source
1. Create an Apps Script project at [script.google.com](https://script.google.com/).
2. Copy `Code.gs` into the project and enable/replace the `appsscript.json` manifest.
3. Save and choose **Deploy → Test deployments**, selecting **Google Docs** as the editor.
4. Open a Google Doc with the test deployment installed, then open VistaType from the Google Workspace side panel.
5. Authorize the current-document and container-UI scopes when prompted.

The release ZIP contains source and a manifest; it is not a Marketplace installation package. Marketplace publication requires separate Cloud/OAuth configuration and publisher review.

## Prepare a document
Choose **Prepare document (18 pt)**. The add-on sets 0.75-inch body margins, applies Atkinson Hyperlegible Next at 18 pt, enlarges title and heading text, applies VistaType heading colors, sets 1.2 line spacing, runs basic cleanup, and applies alternating pale-yellow and white table-row backgrounds.

To choose another size, enter a body size from 14 through 42 points and select **Apply large-print formatting**. Heading sizes increase relative to the selected body size.

## Individual tools
- **Clean text** normalizes repeated spaces/tabs, removes zero-width spaces, tightens spaces before punctuation, changes double hyphens to an em dash, expands common fractions, and changes three periods to an ellipsis. Review changes in context.
- **Apply table bands** alternates pale-yellow and white backgrounds. It does not restructure tables or infer header rows.
- **Append print-page marker** inserts a centered pink `$pg N` paragraph at the end of the document. Move it to the intended print-page location. Automatic page detection and forced page breaks are not implemented.

## Starter template
The release includes an editable DOCX starter template with large-print styles, a title area, section headings, and placeholder text. Upload it to Drive, open with Google Docs, then choose **File → Save as Google Docs**. Make a copy of that Google Doc for each new document.

## Review and limitations
Google Docs uses a different document model and pagination engine from LibreOffice and Word. This edition does not currently provide:
- Automatic page-size and bound-book/tablet presets.
- Automatic print-page-number detection or pagination.
- Picture-description captions or automatic image resizing.
- Advanced table/list conversion, border controls, or repeated table headers.
- The complete LibreOffice command set.

Review heading hierarchy, tables, lists, images, links, headers/footers, page breaks, and page count. Export a PDF when exact page layout matters and inspect every page.

## Troubleshooting
**Add-on missing:** confirm the test deployment is installed for the same account and open it from the Workspace side panel.

**Font unchanged:** choose a font available in the Docs font picker.

**Pagination changed:** Google Docs repaginates when fonts, margins, and text sizes change. Review page breaks and adjust page setup manually.

**Authorization prompt:** review the current-document and container-UI scopes and authorize only if you trust the project.

## Release files
Each tagged release publishes the Apps Script source ZIP, a printable user-guide PDF, and an editable starter-template DOCX. The source ZIP is copied into an Apps Script project and installed through a Google Docs test deployment; Marketplace publication is separate.
