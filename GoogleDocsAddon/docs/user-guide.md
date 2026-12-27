# VistaType Large Print for Google Docs — User Guide

## Purpose
VistaType Large Print helps prepare Google Docs documents for readers who benefit from larger, clearer text. This is a native Apps Script add-on; it is not a one-for-one port of every Word or LibreOffice command.

## Before you begin
- Make a copy of the source document.
- Use Google Docs in a desktop browser.
- Install Atkinson Hyperlegible Next if it is available in your font picker.
- Review the output before distributing or printing.

## Open VistaType
Open a Google Doc where the add-on is installed. Choose **Extensions → VistaType Large Print**. The add-on home card also provides quick actions when installed as a Docs editor add-on.

## Prepare a document
Choose **Prepare document (18 pt)** and confirm. The add-on sets 0.75-inch body margins, applies Atkinson Hyperlegible Next at 18 pt, enlarges title and heading text, applies VistaType heading colors, sets 120% line spacing, runs basic cleanup, and applies alternating pale-yellow and white table-row backgrounds.

Choose **Convert to large print…** to enter a body size from 14 through 42 points. Heading sizes increase relative to the selected body size.

## Individual tools
- **Clean text** normalizes repeated spaces/tabs, removes zero-width spaces, tightens spaces before punctuation, changes double hyphens to an em dash, expands common fractions, and changes three periods to an ellipsis. Review changes in context.
- **Apply table bands** alternates pale-yellow and white backgrounds. It does not restructure tables or infer header rows.
- **Insert print-page marker…** appends a centered pink `$pg N` paragraph. Move it to the intended print-page location. Automatic page detection and forced page breaks are not implemented.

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
**Menu missing:** reload the document and confirm the test deployment is installed for the same Google account.

**Font unchanged:** choose a font available in the Docs font picker.

**Pagination changed:** Google Docs repaginates when fonts, margins, and text sizes change. Review page breaks and adjust page setup manually.

**Authorization prompt:** review the current-document and container-UI scopes and authorize only if you trust the project.

## Release files
Each tagged release publishes the Apps Script source ZIP, a printable user-guide PDF, and an editable starter-template DOCX. The source ZIP is copied into an Apps Script project and installed through a Google Docs test deployment; Marketplace publication is separate.
