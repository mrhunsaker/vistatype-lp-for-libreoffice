# -*- coding: utf-8 -*-
# SPDX-License-Identifier: GPL-3.0-or-later
"""Hand-written text used by build_reference.py: everything the code cannot say."""

# ---- Writer add-ons (LibreOffice and Apache OpenOffice) ---------------------

BUTTONS = {
    "Convert": ("Large A with an arrow", "Turn a whole document into large print, at a size you pick.",
                "Start here. “Do everything at” is the one-step choice."),
    "Cleanup": ("Broom", "Repair common import and OCR faults in the text.",
                "Use one repair on its own when you do not want a full conversion."),
    "Styles": ("Paragraph mark", "Set styles and sizes, and change how single paragraphs break.",
               "Use after a conversion to adjust details."),
    "Page": ("Page with a picture", "Choose page size, margins and binding; fit pictures; page color.",
             "Choose the page size before converting."),
    "Contents": ("Lines with page numbers", "Tidy contents lines and manage print page numbers ($pg).",
                 "Use for books that keep the print edition’s page numbers."),
    "Tables": ("Grid", "Color, reshape and check tables, and turn tables or lists into text.",
               "Click inside a table before most of these."),
    "Tools": ("Wrench", "Fill-in lines, links, the template and reports.", "Everything else."),
}

# name prefix -> what the command acts on; the first match wins
SCOPES = (
    (r"SetSelectedText", "Selected text"),
    (r"Paragraph", "Paragraph at the cursor"),
    (r"RefPages(TagParagraph|RemoveTag)", "Paragraph at the cursor"),
    (r"Insert", "Text cursor position"),
    (r"TocCleanText", "Selected contents lines"),
    (r"TableColor|TableAllBorderWeights|TableRemoveBlankLinesBefore|FillEmptyLargePrintTableCells",
     "Every table"),
    (r"TransposeFirst", "First table"),
    (r"Table", "Table at the cursor"),
    (r"Report|Inspect|RefPages(Validate|FindCandidates|Count)", "Reads the document only"),
    (r".", "Whole document"),
)

# name pattern -> what to watch for
CAUTIONS = (
    (r"PrepareDocument", "A line that is only a number is tagged as a page number: check the count shown."),
    (r"ApplyLargePrint|RunLargePrintConversion", "Undo cannot reliably reverse it: work on a copy."),
    (r"Cleanup(LargePrintText|MultipleSpaces)$", "Also reduces spacing inside preformatted text."),
    (r"CleanupCollapseUnderscores", "Shortens fill-in lines."),
    (r"CleanupTabsToSpaces", "Breaks tab-aligned columns and contents page numbers."),
    (r"CleanupEmptyParagraphs", "Removes intentional spacing too."),
    (r"CleanupTextBoxesAndFrames", "Changes layout; review the BELOW and ABOVE markers."),
    (r"CleanupBulletsAndNumbering", "Removes lists, links, underlines and font colors everywhere."),
    (r"ParagraphCompressMath", "Removes spaces; use on mathematics only."),
    (r"ParagraphFixSpacing", "Makes no visible change at present."),
    (r"StylesRemoveUnused", "Deletes styles; text using them falls back to the default."),
    (r"PageRemoveHeadersAndFooters", "Deletes their content without asking."),
    (r"TocFormatPageNumbers", "Changes every paragraph ending in a number, including headings."),
    (r"ListsToText", "Stops without changes if there are bulleted items."),
    (r"Table(ToAccessibleList|ToColumnText|Transpose|Reflow)|TransposeFirst",
     "Cell formatting and pictures in cells can be lost: work on a copy."),
)

PIPELINE = [
    ("Imported styles and fonts", "Fixed-width text is marked for Atkinson Hyperlegible Mono; unknown and "
     "Body Text styles become normal text (unknown headings stay headings, unknown fixed-width styles "
     "become Preformatted Text)."),
    ("Page and styles", "US Letter with 0.65 in top and bottom and 0.75 in side margins unless you chose a "
     "page size; body size, headings and 120% line spacing."),
    ("VistaType colors", "Heading, box, highlight and caption styles."),
    ("Size tier values", "For 14 to 42 pt in steps of 2: heading offsets, letter spacing, list indents, "
     "borders."),
    ("Hand-applied sizes", "Removed, so text follows its style."),
    ("Text cleanup", "The same repairs as Cleanup Large Print Text."),
    ("Fonts", "Atkinson Hyperlegible Next; Mono for fixed-width text; symbol fonts kept."),
    ("Tables", "Thicker borders and yellow and white bands."),
    ("Pictures", "Oversized pictures are shrunk."),
    ("Minimum size", "No paragraph style is smaller than the chosen size or italic."),
    ("Page choice and page numbers", "Your page size is applied again; every $pg line becomes a page "
     "number bar."),
]

# ---- Google Docs add-on ----------------------------------------------------

GOOGLE_INPUTS = [
    ("Body size (14–42 pt)", "Used by Prepare document, Apply large-print styles and Set selected text size. "
     "Starts at 18."),
    ("Header text to append", "For Append text to document header."),
    ("Footer text to append", "For Append text to document footer."),
    ("Section number (1 = first section)", "For the two section header and footer buttons."),
    ("Section-specific header text", "For Append text to section header."),
    ("Section-specific footer text", "For Append text to section footer."),
    ("First-table border width (0.5–3 pt)", "For Set first-table border width."),
    ("Print page number", "Used by Append $pg marker; 1 to 4 digits."),
]

REGEX_WARNING = (
    "**Warning, known defect.** These rules pass `$1` and `$2` to `replaceText`, and Google documents that "
    "it does not support capture groups. Punctuation preceded by a space, and typed fractions such as 1/2, "
    "may be replaced wrongly. This affects **Prepare document**, **Run all safe cleanup**, **Clean repeated "
    "spaces** and **Normalize dashes and fractions**. Try them on a copy and check punctuation; this has not "
    "been run in Google Docs.")

# action function -> (acts on, what it does, caution)
GOOGLE_ACTIONS = {
    "tableRepeatHeaderRow": ('First table, first tab', 'Repeats the first row on each page.', 'Needs the Docs API service.'),
    "tableUnpinHeaderRows": ('First table, first tab', 'Stops repeating the header row.', 'Needs the Docs API service.'),
    "pageSetTwoColumns": ('All sections, first tab', 'Two text columns with 18 pt space after each.', 'Needs the Docs API service and Pages mode.'),
    "pageSetThreeColumns": ('All sections, first tab', 'Three text columns with 18 pt space after each.', 'Needs the Docs API service and Pages mode.'),
    "pageSetOneColumn": ('All sections, first tab', 'Returns to one column.', 'Needs the Docs API service and Pages mode.'),
    "pageSetLetterLandscape": ('First document tab', 'US Letter landscape (11 x 8.5 in) with 0.75 in margins.', 'Needs the Docs API service and Pages mode.'),
    "pageSetIpad11Portrait": ('First document tab', '6.21 x 8.94 in page with 0.2 in margins.', 'Needs the Docs API service and Pages mode.'),
    "pageSetIpad11Landscape": ('First document tab', '8.94 x 6.21 in page with 0.2 in margins.', 'Needs the Docs API service and Pages mode.'),
    "docsAppendHeader": ('Default header', 'Adds the typed text to the end of the header, creating one if needed.', 'Running it again adds the text again. Needs the Docs API service and Pages mode.'),
    "docsAppendFooter": ('Default footer', 'Adds the typed text to the end of the footer, creating one if needed.', 'Running it again adds the text again. Needs the Docs API service and Pages mode.'),
    "docsAppendSectionHeader": ('One section’s header', 'Adds the typed text to the header of the numbered section.', 'Needs the Docs API service and Pages mode.'),
    "docsAppendSectionFooter": ('One section’s footer', 'Adds the typed text to the footer of the numbered section.', 'Needs the Docs API service and Pages mode.'),
    "docsAppendNextPageSection": ('End of the first tab', 'Appends a section break that starts a new page.', 'Needs the Docs API service and Pages mode.'),
    "docsAppendContinuousSection": ('End of the first tab', 'Appends a section break on the same page.', 'Needs the Docs API service and Pages mode.'),
    "docsStyleTableHeader": ('First table, first tab', 'First row: dark purple fill, bold white text, 6 pt padding, centered vertically.', 'Needs the Docs API service.'),
    "docsBandTableRows": ('First table, first tab', 'Purple first row, then cream and white rows, with padding.', 'Does not set header text to white: use the header button too. Needs the Docs API service.'),
    "docsDistributeTableColumns": ('First table, first tab', 'Makes the columns equal widths.', 'Needs the Docs API service.'),
    "docsSetTableBorderWidth": ('First table, first tab', 'Solid black borders of the typed width.', 'Needs the Docs API service.'),
    "docsKeepTableRowsTogether": ('First table, first tab', 'Rows do not split across pages.', 'Needs the Docs API service and Pages mode.'),
    "docsAllowTableRowsToSplit": ('First table, first tab', 'Rows may split across pages.', 'Needs the Docs API service and Pages mode.'),
    "prepareDocument": ('Whole document', 'Sets 0.75 in margins, applies large-print styles at the body size, runs the safe cleanup, then bands every table yellow and white.', 'See the warning above.'),
    "applyCustomLargePrint": ('Body', 'Sets Atkinson Hyperlegible Next, 1.2 line spacing and 8 pt paragraph spacing. Title is body size + 14 pt, Subtitle + 6, Heading 1 + 10, 2 + 7, 3 + 5, 4 and 5 + 3; headings 1 to 5 are colored. Margins are not changed.', 'Fixed-width fonts are replaced too.'),
    "setSelectedTextSize": ("Selection", "Sets the selected characters to the body size.", "Select text first."),
    "normalizeHeadingStyles": ("Headings", "Sets space before (18 pt for Heading 1, else 12), 8 pt after and "
                               "1.2 line spacing.", ""),
    "resetDirectFontSizes": ("Body", "Sets all text to Atkinson Hyperlegible Next 18 pt.",
                             "Ignores the body size box and flattens heading sizes."),
    "cleanupAllText": ("Body", "Clean repeated spaces, then Normalize dashes and fractions.",
                       "See the warning above."),
    "cleanupSpacing": ("Body", "Collapses repeated spaces, trims paragraph ends, removes spaces before "
                       "punctuation and zero-width spaces, makes non-breaking spaces normal.",
                       "See the warning above."),
    "cleanupTabs": ("Body", "Each run of tabs becomes one space.", "Breaks tab-aligned text."),
    "cleanupTypography": ("Body", "1/2, 1/4 and 3/4 to single fraction characters, three periods to an "
                          "ellipsis, two hyphens to an em dash.", "See the warning above."),
    "cleanupUnderscores": ("Body", "Runs of underscores become one.", "Shortens fill-in lines."),
    "cleanupSquareBullets": ("Body", "Deletes square bullet characters.", ""),
    "linksShowAddresses": ("Body links", "Replaces link text with the address, as plain text.", "Link text is lost."),
    "linksShowAddressesClickable": ("Body links", "Replaces link text with the address and keeps it "
                                    "clickable.", "Link text is lost."),
    "linksRemove": ("Body links", "Removes links and keeps the words.", ""),
    "cleanupWhiteText": ("Body", "Pure white text becomes black.", "Also affects white text on dark cells."),
    "removeEmptyParagraphs": ("Body", "Removes empty top-level paragraphs.", "Removes intentional spacing."),
    "tableColorYellowOnWhite": ("Every table", "Rows alternate light yellow and white, starting yellow.", ""),
    "tableColorGrayScale": ("Every table", "Darker gray first row, then gray and white.", ""),
    "tableColorYellowOnBlack": ("Every table", "Black rows with yellow text alternate with yellow rows with "
                                "black text.", ""),
    "tableFillEmptyCells": ("Every table", "Puts a space in empty cells.", "The cell still looks empty."),
    "tableHeaderSetup": ("Every table", "First row: purple background, bold white 16 pt text.",
                         "16 pt may be below your body size."),
    "tableFirstColumnHeaders": ("Every table", "First column: green background, bold white 16 pt text.",
                                "16 pt may be below your body size."),
    "tableCheckIntegrity": ("Reads only", "Counts ragged rows, empty cells, nested and empty tables.", ""),
    "tableToAccessibleList": ("Every top-level rectangular table", "Replaces each table with a line of "
                              "headers and one labeled line per row.", "Replaces the tables: use a copy."),
    "tableTranspose": ("First top-level table", "Swaps rows and columns.", "Cell formatting is lost."),
    "tableToColumnText": ("First top-level table", "One paragraph per cell.", "Replaces the table."),
    "tableRowsToText": ("First top-level table", "One line per row, cells joined by dashes; empty cells "
                        "omitted.", "Replaces the table."),
    "tableHeaderRowsToText": ("First top-level table", "One line per cell, labeled with its column header.",
                              "Replaces the table."),
    "tableReflowTwoColumns": ("First top-level table", "Rearranges the cell texts into 2 columns.",
                              "Text only; formatting is lost."),
    "tableReflowThreeColumns": ("First top-level table", "Rearranges the cell texts into 3 columns.",
                                "Text only; formatting is lost."),
    "listsToText": ("Top-level list items", "Turns list items into paragraphs with typed numbers or bullets.",
                    "Check numbering afterwards."),
    "pageLetter1Inch": ('First document tab', 'Sets US Letter (8.5 x 11 in) paper with 1 in margins.', 'Needs the Docs API service and Pages mode.'),
    "pageLetter075Inch": ('First document tab', 'Sets US Letter (8.5 x 11 in) paper with 0.75 in margins.', 'Needs the Docs API service and Pages mode.'),
    "pageLetterHalfInch": ('First document tab', 'Sets US Letter (8.5 x 11 in) paper with 0.5 in margins.', 'Needs the Docs API service and Pages mode.'),
    "pageBreaksBeforeHeading1": ("Body", "Inserts a page break before each Heading 1 after the first element.",
                                 "Running it twice adds breaks twice."),
    "graphicsResize": ("Inline images", "Shrinks images wider than 468 pt (6.5 in), keeping proportion.", ""),
    "graphicsShowDescriptions": ("Images with alt text", "Inserts each description under its image, "
                                 "centered italic 14 pt gray; skips ones already there.",
                                 "14 pt italic is small for large print."),
    "refPagesTagParagraph": ("End of document", "Appends a centered “$pg N” line in bold red on pink.",
                             "Move it to where the print page begins."),
    "refPagesFindCandidates": ("Reads only", "Lists up to 8 lines that look like page references.", ""),
    "refPagesValidate": ("Reads only", "Counts $pg markers and those without a 1 to 4 digit number.", ""),
    "tocCleanText": ("Contents", "Tidies spacing in a native contents table, or in typed lines after a "
                     "“Contents” line.", ""),
    "reportCompatibility": ("Reads only", "Counts paragraphs, lists, tables, images, drawings, footnotes "
                            "and unsupported items.", ""),
}

# every other Apps Script function
GOOGLE_HELPERS = {
    'vtDocsApiDocumentBody_': 'Reads the first document tab through the Docs API.',
    'vtDocsApiFirstTableLocation_': 'Finds where the first table starts.',
    'vtPinFirstTableHeaderRows_': 'Pins or unpins the header row.',
    'vtDocsApiIsPageless_': 'True for a pageless document.',
    'vtSetPageColumns_': 'Sets 1 to 3 columns.',
    'vtSetPagePreset_': 'Sets paper size and margins from a preset.',
    'vtAppendHeaderFooterText_': 'Appends to the default header or footer.',
    'vtAppendSectionHeaderFooterText_': 'Appends to one section’s header or footer.',
    'vtInsertSectionBreak_': 'Appends a section break.',
    'vtFirstTableData_': 'The first table with its Docs API data.',
    'vtTableLogicalColumnCount_': 'Counts columns including merged spans.',
    'vtTableCellStyleRequest_': 'Builds a cell style request for one row.',
    'vtFormatFirstTableHeaderApi_': 'Styles the first table’s header row.',
    'vtBandFirstTableRowsApi_': 'Bands the first table’s rows.',
    'vtDistributeFirstTableColumnsEvenly_': 'Equalizes column widths.',
    'vtSetFirstTableBorderWidth_': 'Sets border width.',
    'vtSetFirstTableRowsPreventOverflow_': 'Controls row splitting.',
    'vtTableCellUnsupportedContent_': 'Names content that would be lost by converting a cell to text.',
    "onHomepage": "Builds the side-panel card: inputs, five sections and their buttons.",
    "vtButton_": "Makes a button that calls the named function.",
    "vtNotify_": "Shows a notification.",
    "vtRun_": "Runs an operation and reports its result or error.",
    "vtInput_": "Reads a text box from the card, with a default.",
    "vtBody_": "The body of the active document; errors when no document is open.",
    "vtReplace_": "Applies a list of search and replace rules to the body.",
    "vtCleanupSpacing_": "The spacing rules.",
    "vtCleanupTabs_": "Tabs to one space.",
    "vtCleanupTypography_": "Fraction, ellipsis and dash rules.",
    "vtCleanupAll_": "Spacing plus typography rules.",
    "vtCleanupUnderscores_": "Collapses underscores.",
    "vtCleanupSquareBullets_": "Deletes square bullet characters.",
    "vtRemoveEmptyParagraphs_": "Removes empty top-level paragraphs.",
    "vtLinks_": "Shows link addresses or removes links, by mode.",
    "vtCleanToc_": "Tidies contents lines.",
    "vtMakeWhiteTextVisible_": "White text to black.",
    "vtCompatibilityReport_": "Counts document structures.",
    "vtWalk_": "Calls a function on an element and all its children.",
    "vtApplyLargePrint_": "Font, sizes, heading colors and spacing.",
    "vtNormalizeHeadings_": "Heading spacing.",
    "vtResetFontSizes_": "All text to the default font and size.",
    "vtSetMargins_": "Sets all four margins in points; paper size unchanged.",
    "vtMarkCaption_": "Formats an inserted caption.",
    "vtInsertBreaksBeforeH1_": "Page breaks before Heading 1.",
    "vtSetSelectedTextSize_": "Sizes the selected characters.",
    "vtResizeImages_": "Shrinks wide inline images.",
    "vtCaptionImages_": "Inserts captions from alt descriptions.",
    "vtRoman_": "A number as a Roman numeral.",
    "vtAlpha_": "A number as a list letter.",
    "vtListsToText_": "List items to paragraphs.",
    "vtAppendPageMarker_": "Appends a $pg line.",
    "vtFindPageCandidates_": "Finds likely page reference lines.",
    "vtValidatePageTags_": "Checks $pg markers.",
    "vtTables_": "All tables in the document.",
    "vtBandTables_": "Colors rows by scheme.",
    "vtFillEmptyCells_": "Puts a space in empty cells.",
    "vtFormatTableHeaders_": "Styles first rows.",
    "vtTablesToAccessibleText_": "Tables to labeled lines.",
    "vtTransposeFirstTable_": "Transposes the first table.",
    "vtFormatFirstColumnHeaders_": "Styles first columns.",
    "vtTableIntegrityReport_": "Builds the table report.",
    "vtFirstTopLevelTable_": "Finds the first table that is not inside another element.",
    "vtTableTextMatrix_": "A rectangular table as rows of text; refuses ragged tables and content that would be lost.",
    "vtTableToColumnText_": "Table to one paragraph per cell.",
    "vtReflowTable_": "Reflows a table to 2 or 3 columns.",
    "vtReplaceFirstTableWithParagraphs_": "Replaces a table with lines, undoing on failure.",
    "vtTableRowsToText_": "Table rows to lines.",
    "vtTableHeaderRowsToText_": "Table cells to header-labeled lines.",
}
