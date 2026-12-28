<!-- Copy of OpenOffice/Python27Version/docs/user-guide.md made by tools/build_reference.py. -->


# Read this first

VistaType prepares Writer documents in large print for readers with low vision. It is based closely on Jerry Whittaker’s VistaType LP for Microsoft Word.

**This OpenOffice version is experimental.** It has been tested with Python 2.7 against LibreOffice, but not yet thoroughly inside Apache OpenOffice. **Always work on a copy of your document** and check the result. Please report any error message in full.

A conversion changes styles, and undo cannot reliably reverse it.

# Install

## What you need

- Apache OpenOffice 4.1 Writer.
- The file **vistatype-lp.oxt** for OpenOffice. The LibreOffice file of the same name does not work here.
- The free **Atkinson Hyperlegible Next** font, from Google Fonts or the Braille Institute.

## The fonts

Two fonts are needed: **Atkinson Hyperlegible Next** for text and **Atkinson Hyperlegible Mono** for preformatted and code text. Copies with the grave accent repaired are in the fonts folder of the source code.

1. Unzip both downloads.
2. Install the .otf files. On Windows select them, right-click and choose Install. On Linux copy them to `~/.fonts` and run `fc-cache -f`.
3. Restart OpenOffice.

If a font is missing, commands still run and a message tells you.

## The extension

1. Open Writer and choose **Tools > Extension Manager**.
2. If an older VistaType is listed, select it and choose Remove.
3. Choose **Add** and select vistatype-lp.oxt.
4. Close OpenOffice completely, including the Quickstarter icon near the clock, then open it again.

Keep the file name exactly vistatype-lp.oxt. If your browser saved it as “vistatype-lp(1).oxt”, rename it first.

On Linux you can also use a terminal, with OpenOffice closed:

```
/opt/openoffice4/program/unopkg add vistatype-lp.oxt
```

## Building the file yourself

In the source code, open a terminal in OpenOffice/Python27Version and run one of these:

```
python3 extension/build_extension.py
/opt/openoffice4/program/python extension/build_extension.py
```

The second uses the Python that comes with OpenOffice. The file appears in the built-extension folder.

## The template

The release zip includes `LargePrintTemplate.ott`, made for OpenOffice. To keep your own copy, put it in your template folder: on Linux `~/.openoffice/4/user/template/`, on Windows `%APPDATA%\\OpenOffice\\4\\user\\template\\`, or macOS `~/Library/Application Support/OpenOffice/4/user/template/`. Check the active folder in Tools > Options > OpenOffice > Paths > Templates. **Attach the large-print template** uses your copy; otherwise the extension uses its bundled copy.

# Start using it

## The toolbar

After installing you should see seven pink buttons. If not, choose **View > Toolbars > VistaType Large Print**.

| Button | Dialog |
|---|---|
| ![](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/Python27Version/docs/images/convert_26.png) | Convert |
| ![](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/Python27Version/docs/images/cleanup_26.png) | Text cleanup |
| ![](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/Python27Version/docs/images/styles_26.png) | Paragraph and styles |
| ![](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/Python27Version/docs/images/page_26.png) | Page and graphics |
| ![](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/Python27Version/docs/images/contents_26.png) | Contents and page numbers |
| ![](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/Python27Version/docs/images/tables_26.png) | Tables and lists |
| ![](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/Python27Version/docs/images/tools_26.png) | Tools |

Click a button, choose a command and press **Run**. A message says “Done.” or explains what was wrong.

**If there is no toolbar:** choose **Tools > Macros**, open the Python macro list, find vistatype-lp.oxt and then toolbar, and run Convert, Cleanup, Styles, Page, Contents, Tables or Tools. Each opens the same dialog.

## Your first document

1. Open the document, then use File > Save As to make a copy.
2. If you want a different page size, open **Page and graphics** and run a command beginning “Page size”.
3. Open **Convert** and run **Do everything at** your size, from 18 to 42 pt.
4. Check the page numbers it says it tagged, then headings, tables, pictures and page breaks.
5. Save.

“Do everything” tags page numbers, cleans up the text, applies the font, sizes and colors, stripes tables, makes page number bars, adds picture descriptions and repeats table header rows. It leaves the page size and margins alone.

# Fonts and imported styles

A conversion puts preformatted text, and anything typed in Courier, Consolas or another fixed-width font, in Atkinson Hyperlegible Mono. Paragraphs in unknown or Body Text styles become normal text; unknown heading styles stay headings, and unknown fixed-width styles become Preformatted Text. No paragraph text is left smaller than the size you chose. Cleanup also reduces repeated spaces inside preformatted text, so check code and columns lined up with spaces.

# Page size and margins

Letter paper has 1, 0.75 or 0.5 inch margins, single-sided or bound. Bound layouts mirror facing pages. OpenOffice has no separate binding margin, so half the margin width is added to the inside margin.

Tablet layouts (iPad mini, 11-inch, Pro and Air 13-inch, and older sizes) match the screen size, in portrait or landscape, with 0.2 inch margins. The choice is saved with the document.

# Print page numbers

Type **$pg 12** where a print page begins. A conversion turns it into a pink bar with 12 at both margins. A “pn12” in the bar’s own color lets you search a PDF for that page without seeing it. Only the first word after $pg is the number.

A line holding only a number is also tagged by “Do everything”. Check these: a math answer on its own line would be tagged too.

# Colors, tables and captions

Headings 2 to 5 are brown, green, violet and blue. Captions and picture descriptions are on yellow. Tables are striped yellow and white; the Tables dialog also offers gray, yellow on black, and no color. Run a table color command again after adding rows.

To color text yourself, open **Format > Styles and Formatting** (F11) and choose a Box, Para, Words or Text style.

# Command reference

Paragraph commands act on the paragraph holding the cursor. Table commands act on the table holding the cursor unless they say every or first.

<!-- commands:start -->

## Convert

| Command | What it does |
|------------|--------------------|
| Do everything at 18 pt (tag page numbers, style, stripe tables) | Everything at 18 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Do everything at 20 pt (tag page numbers, style, stripe tables) | Everything at 20 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Do everything at 22 pt (tag page numbers, style, stripe tables) | Everything at 22 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Do everything at 24 pt (tag page numbers, style, stripe tables) | Everything at 24 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Do everything at 26 pt (tag page numbers, style, stripe tables) | Everything at 26 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Do everything at 28 pt (tag page numbers, style, stripe tables) | Everything at 28 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Do everything at 30 pt (tag page numbers, style, stripe tables) | Everything at 30 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Do everything at 32 pt (tag page numbers, style, stripe tables) | Everything at 32 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Do everything at 34 pt (tag page numbers, style, stripe tables) | Everything at 34 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Do everything at 36 pt (tag page numbers, style, stripe tables) | Everything at 36 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Do everything at 38 pt (tag page numbers, style, stripe tables) | Everything at 38 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Do everything at 40 pt (tag page numbers, style, stripe tables) | Everything at 40 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Do everything at 42 pt (tag page numbers, style, stripe tables) | Everything at 42 pt: tags page numbers, converts, stripes tables, shows picture descriptions, repeats table headers. Page size is not changed. |
| Apply Large Print 18pt | Full conversion at 18 pt. |
| Apply Large Print 20pt | Full conversion at 20 pt. |
| Apply Large Print 22pt | Full conversion at 22 pt. |
| Apply Large Print 24pt | Full conversion at 24 pt. |
| Apply Large Print 26pt | Full conversion at 26 pt. |
| Apply Large Print 28pt | Full conversion at 28 pt. |
| Apply Large Print 30pt | Full conversion at 30 pt. |
| Apply Large Print 32pt | Full conversion at 32 pt. |
| Apply Large Print 34pt | Full conversion at 34 pt. |
| Apply Large Print 36pt | Full conversion at 36 pt. |
| Apply Large Print 38pt | Full conversion at 38 pt. |
| Apply Large Print 40pt | Full conversion at 40 pt. |
| Apply Large Print 42pt | Full conversion at 42 pt. |
| Run Large Print Conversion 18pt | Same as Apply Large Print 18 pt. |
| Run Large Print Conversion 24pt | Same as Apply Large Print 24 pt. |

## Text cleanup

| Command | What it does |
|------------|--------------------|
| Cleanup Large Print Text | Runs the whole common-error cleanup: tabs, spaces, dashes, hyphens, bullets, fractions, ordinals, small caps, italics (to dashed underline, headings included), white text, ABBYY styles and page tags. |
| Collapse repeated underscores | Turns every run of underscores into one. This also shortens fill-in lines. |
| Remove multiple spaces | Turns repeated spaces into one. |
| Replace underlined tabs with underscores | Underlined tabs become underlined underscores. |
| Remove tabs at paragraph edges | Removes tabs at the start and end of paragraphs. |
| Replace tabs with a single space | Every run of tabs becomes one space, including tabs before page numbers. |
| Remove tab and space combinations | Deletes places where tabs and spaces sit together. No space is left behind. |
| Replace manual line breaks with spaces | Line breaks become spaces. |
| Delete zero-width spaces | Deletes invisible zero-width spaces. |
| Replace non-breaking spaces | Non-breaking spaces become normal spaces. |
| Remove spaces before punctuation | Removes spaces before ? . ! ; : and inside quotes and brackets. Commas are left alone. |
| Remove spaces at paragraph edges | Removes spaces at the start and end of paragraphs. |
| Fix hyphen errors | Removes soft hyphens, doubled hyphens and all spaces around hyphens. |
| Put one space on each side of dashes | One space each side of en and em dashes. |
| Delete square bullet characters | Deletes square bullet characters. |
| Expand fraction characters | Characters such as ½ become 1/2. |
| Take ordinals out of superscript | Superscript st, nd, rd and th become normal text. |
| Change small caps to all caps | Small capitals become full capitals. The typed text is unchanged. |
| Change italics to dashed underline | Italic becomes a dashed underline, headings included. |
| Change Strong Emphasis to bold | The Strong Emphasis character style becomes bold. |
| Make white text automatic | White text becomes the automatic color. |
| Fix ABBYY styles | Renames ABBYY FineReader paragraph styles to standard ones. |
| Remove empty paragraphs | Removes all empty paragraphs. |
| Collapse runs of blank paragraphs | Reduces several blank paragraphs in a row to one. Table cells are not touched. |
| End the paragraph after inline pictures | Starts a new paragraph after each inline picture. |
| Remove text boxes and frames | Moves text out of boxes and frames, between red BELOW and ABOVE markers, then deletes the boxes. Changes layout. |
| Remove box bullets, bullets and numbering | Whole document: removes bullets, turns numbers into typed text, removes tabs, links, single underline and font color. |
| Remove spaces around en dashes | Removes spaces around en dashes. |
| Remove spaces around em dashes | Removes spaces around em dashes. |

## Paragraph and styles

| Command | What it does |
|------------|--------------------|
| Normalize Large Print Styles | Turns Body Text and unknown styles into normal text at 18 pt; fixed-width text goes to the Mono font. |
| Set Large Print Styles 18pt | Sets the styles to 18 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Large Print Styles 20pt | Sets the styles to 20 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Large Print Styles 22pt | Sets the styles to 22 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Large Print Styles 24pt | Sets the styles to 24 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Large Print Styles 26pt | Sets the styles to 26 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Large Print Styles 28pt | Sets the styles to 28 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Large Print Styles 30pt | Sets the styles to 30 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Large Print Styles 32pt | Sets the styles to 32 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Large Print Styles 34pt | Sets the styles to 34 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Large Print Styles 36pt | Sets the styles to 36 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Large Print Styles 38pt | Sets the styles to 38 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Large Print Styles 40pt | Sets the styles to 40 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Large Print Styles 42pt | Sets the styles to 42 pt (headings larger) in the large-print font. Hand-applied formatting stays. |
| Set Selected Text 18pt | Makes the selected text 18 pt. Select text first. |
| Set Selected Text 20pt | Makes the selected text 20 pt. Select text first. |
| Set Selected Text 22pt | Makes the selected text 22 pt. Select text first. |
| Set Selected Text 24pt | Makes the selected text 24 pt. Select text first. |
| Set Selected Text 26pt | Makes the selected text 26 pt. Select text first. |
| Set Selected Text 28pt | Makes the selected text 28 pt. Select text first. |
| Set Selected Text 30pt | Makes the selected text 30 pt. Select text first. |
| Set Selected Text 32pt | Makes the selected text 32 pt. Select text first. |
| Set Selected Text 34pt | Makes the selected text 34 pt. Select text first. |
| Set Selected Text 36pt | Makes the selected text 36 pt. Select text first. |
| Set Selected Text 38pt | Makes the selected text 38 pt. Select text first. |
| Set Selected Text 40pt | Makes the selected text 40 pt. Select text first. |
| Set Selected Text 42pt | Makes the selected text 42 pt. Select text first. |
| Toggle keep with next | On/off: keep this paragraph on the same page as the next. |
| Toggle keep lines together | On/off: do not split this paragraph across pages. |
| Toggle page break before | On/off: start this paragraph on a new page. |
| Toggle space after | On/off: space after the paragraph equal to the large-print size. |
| Apply title case | Capitalizes this paragraph as a title. Hand formatting inside it may be lost. |
| Compress linear math in this paragraph | Removes the spaces from a line of math. Use only on math. |
| Set paragraph spacing | Intended to set paragraph spacing, but passes no values, so nothing visibly changes. |
| Clear hand-applied font sizes | Clears sizes applied by hand in body text and tables. |
| Remove unused custom styles | Deletes custom styles that are not VistaType styles. Text using them falls back to the default style. |
| Set the VistaType style sizes | Sets VistaType template styles to one size. |
| Set the VistaType heading styles | Sets heading size, weight and spacing. |
| Set the VistaType character spacing | Widens letter spacing in body styles. |
| Set the VistaType list indents | Sets the indent of List Paragraph text. |
| Set the VistaType style borders | Sets borders on the VistaType box styles. |
| Apply the VistaType colors to styles | Creates or recolors the VistaType heading, box, highlight and caption styles. |
| Mark this paragraph as a caption | Gives this paragraph the Caption style (yellow background). |

## Page and graphics

| Command | What it does |
|------------|--------------------|
| Resize Large Print Graphics | Shrinks pictures larger than 6.9 by 9.5 inches. Never enlarges. |
| Apply the large-print page setup | US Letter portrait with 1 inch margins on every page style. It is not remembered; use a “Page size” command instead. |
| Replace section breaks with page breaks | Turns page-style changes into plain page breaks. |
| Remove all headers and footers | Deletes all headers and footers and their content. |
| Set TOC and print page number tab stops | Sets right tab stops for contents and print page numbers. |
| Black page | Black page with inverted VistaType styles and tables. |
| White page | White page, normal styles and tables. |
| Toggle page color | Switches between black and white. |
| Set the display for large print | Shows formatting marks and rulers. |
| Update fields and indexes | Updates fields and indexes. |
| Anchor every picture as a character | Anchors every picture as a character. |
| Show picture descriptions as captions | Types each picture’s description under it as a yellow caption. Running it again adds nothing. |
| Page size: letter, 1 inch margins | Page 8.50 x 11.00 in, 1 in margins. Saved with the document. |
| Page size: letter, 1 inch margins, bound with mirrored margins | Page 8.50 x 11.00 in, 1 in margins, mirrored; the inside margin is 0.5 in wider for binding. Saved with the document. |
| Page size: letter, 0.75 inch margins | Page 8.50 x 11.00 in, 0.75 in margins. Saved with the document. |
| Page size: letter, 0.75 inch margins, bound with mirrored margins | Page 8.50 x 11.00 in, 0.75 in margins, mirrored; the inside margin is 0.375 in wider for binding. Saved with the document. |
| Page size: letter, 0.5 inch margins | Page 8.50 x 11.00 in, 0.5 in margins. Saved with the document. |
| Page size: letter, 0.5 inch margins, bound with mirrored margins | Page 8.50 x 11.00 in, 0.5 in margins, mirrored; the inside margin is 0.25 in wider for binding. Saved with the document. |
| Page size: iPad mini (A20 Pro), portrait | Page 4.64 x 7.10 in, 0.2 in margins. Saved with the document. |
| Page size: iPad mini (A20 Pro), landscape | Page 7.10 x 4.64 in, 0.2 in margins. Saved with the document. |
| Page size: iPad and iPad Air 11-inch, portrait | Page 6.21 x 8.94 in, 0.2 in margins. Saved with the document. |
| Page size: iPad and iPad Air 11-inch, landscape | Page 8.94 x 6.21 in, 0.2 in margins. Saved with the document. |
| Page size: iPad Pro 11-inch (M5), portrait | Page 6.32 x 9.17 in, 0.2 in margins. Saved with the document. |
| Page size: iPad Pro 11-inch (M5), landscape | Page 9.17 x 6.32 in, 0.2 in margins. Saved with the document. |
| Page size: iPad Air 13-inch, portrait | Page 7.76 x 10.35 in, 0.2 in margins. Saved with the document. |
| Page size: iPad Air 13-inch, landscape | Page 10.35 x 7.76 in, 0.2 in margins. Saved with the document. |
| Page size: iPad Pro 13-inch (M5), portrait | Page 7.82 x 10.42 in, 0.2 in margins. Saved with the document. |
| Page size: iPad Pro 13-inch (M5), landscape | Page 10.42 x 7.82 in, 0.2 in margins. Saved with the document. |
| Page size: older 9.7-inch tablet, portrait | Page 5.82 x 7.76 in, 0.2 in margins. Saved with the document. |
| Page size: older 9.7-inch tablet, landscape | Page 7.76 x 5.82 in, 0.2 in margins. Saved with the document. |
| Page size: older 10.1-inch tablet, portrait | Page 5.33 x 8.52 in, 0.2 in margins. Saved with the document. |
| Page size: older 10.1-inch tablet, landscape | Page 8.52 x 5.33 in, 0.2 in margins. Saved with the document. |
| Page size: older 10.2-inch tablet, portrait | Page 6.14 x 8.18 in, 0.2 in margins. Saved with the document. |
| Page size: older 10.2-inch tablet, landscape | Page 8.18 x 6.14 in, 0.2 in margins. Saved with the document. |
| Page size: older 10.5-inch tablet, portrait | Page 6.32 x 8.42 in, 0.2 in margins. Saved with the document. |
| Page size: older 10.5-inch tablet, landscape | Page 8.42 x 6.32 in, 0.2 in margins. Saved with the document. |
| Page size: older 11-inch tablet, portrait | Page 6.30 x 9.01 in, 0.2 in margins. Saved with the document. |
| Page size: older 11-inch tablet, landscape | Page 9.01 x 6.30 in, 0.2 in margins. Saved with the document. |

## Contents and page numbers

| Command | What it does |
|------------|--------------------|
| Clean contents text | Tidies the selected contents lines. Select them first. |
| Format contents page numbers | WARNING: applies to every paragraph that ends in a number, not only contents lines. Headings such as “Unit 3” are changed too. |
| Tag reference page numbers | Finds lines that are only a page number and tags them with $pg. Review the result. |
| Tag this paragraph as a page number | Puts a red $pg in front of this paragraph. |
| Remove this paragraph's page tag | Removes this paragraph’s $pg tag. |
| Start each page tag on its own paragraph | Starts a new paragraph at each $pg tag. |
| Color page tags red | Colors every $pg red. |
| Format tagged page numbers | Turns every $pg line into a pink bar with the page number at both margins. |
| Format Print Pg Num paragraphs | Same as formatting tagged page numbers; also rebuilds existing bars. |
| Add hidden page numbers to the page number bar | Same as formatting tagged page numbers; repairs a visible “pn”. |
| Check page numbers around tables | Checks page numbers around tables and reports a table at the very top. |
| Page tag validation | Reports tag problems and colors tags red. |
| Possible page numbers | Lists paragraphs that look like page numbers. Changes nothing. |
| Tagged page numbers | Counts tagged paragraphs. |

## Tables and lists

| Command | What it does |
|------------|--------------------|
| Fill Empty Large Print Table Cells | Puts an em dash in empty cells of every table. |
| Transpose First Large Print Table | Swaps rows and columns of the first table. Cell formatting is lost. |
| Change automatic numbering to typed text | Turns automatic numbering into typed text. Refuses, changing nothing, if there are bulleted items. |
| Change one-row tables to vertical lists | Every one-row table becomes a vertical list. |
| Table to list | One paragraph per row, cells separated by dashes. Plain text only. |
| Row header table to list | For tables with a header row: converts to a list with a transcriber note, keeping pictures. |
| Row and column header table to list | For row and column headers: each value is prefixed with its column heading. |
| Table to one paragraph per cell | One paragraph per cell. Plain text only. |
| Transpose this table | Swaps rows and columns. Plain text only. |
| Reflow table to 2 columns | Rearranges the cells into 2 columns. Plain text only. |
| Reflow table to 3 columns | Rearranges the cells into 3 columns. Plain text only. |
| Fill empty cells in this table | Puts an em dash in this table’s empty cells. |
| Clean this table's text | Tidies the text in each cell. |
| Repeat the header row | Repeats the first row on each new page. |
| Set up row and column headers | Applies VistaType list styles for header setup. |
| Apply capitals to the first row | Title case for the first row. |
| Apply capitals to the first column | Title case for the first column. |
| Keep table rows with the next | Keeps cell paragraphs with the next column’s text. |
| Anchor this table's pictures as characters | Anchors pictures in this table as characters. |
| Style cell paragraphs and pictures | Applies list styles to cell text and pictures. |
| Insert a transcriber note | Adds a note after the table saying it was changed into a list. |
| Set this table's border weight | Thicker borders on this table, matched to the text size. |
| Set all table border weights | Thicker borders on every table. |
| Remove blank lines before tables | Removes blank lines above each table. |
| Table check | Reports merged or uneven cells. |
| Yellow and white bands on every table | Yellow and white bands on every table. |
| Gray bands on every table | Gray bands on every table. |
| Yellow on black bands on every table | Yellow and black bands, white borders, on every table. |
| Remove table colors | Removes cell colors. Borders stay. |

## Tools

| Command | What it does |
|------------|--------------------|
| Inspect Large Print Settings | Shows the default font, size and page size. |
| Insert Counted Fill In Line | Inserts a 40-character fill-in line at the cursor. |
| Replace link labels with their addresses | Web links become their address as plain text. |
| Show every link as its address | Links show their address and stay clickable. |
| Remove links and their formatting | Removes links and their blue underline. The words stay. |
| Insert a fill-in line | Inserts a fill-in line at the cursor. |
| Fill in to the right margin | Draws a fill-in line to the right margin. |
| Attach the large-print template | Loads styles from LargePrintTemplate.ott in your template folder. |
| Attach the template and convert | Attaches that template, then converts at the current large size (or 18 pt). |
| File format check | Says whether the file format can keep the formatting. |

<!-- commands:end -->

# Problems and answers

**“attributes typeName and/or value of uno.Enum are not strings”.** You have the first, faulty OpenOffice build. Remove it and install version 0.9.0 or later.

**No toolbar.** Check View > Toolbars, restart OpenOffice fully, or use the Tools > Macros route above.

**A KeyError mentioning vistatype-lp.oxt.** The file was renamed. Remove the extension, restore the name and add it again.

**“Click inside a table first.”** Put the cursor in a cell, then open the dialog again.

**“Select text before applying a selection-only size change.”** Select the words first.

**Some other error.** Note the command you ran, and copy the whole message into your report.

To remove VistaType: Tools > Extension Manager, select it, choose Remove.

# Reporting a problem

Open an issue at github.com/mrhunsaker/vistatype-lp-for-libreoffice. Include your OpenOffice version, operating system, the command, and the full error text. Do not attach documents you are not allowed to share.


## Install and first-use decision flow

```mermaid
flowchart TD
 A[Obtain OpenOffice-specific OXT] --> B{Running Apache OpenOffice Writer 4.1?}
 B -->|No| C[Choose matching LibreOffice or Google Docs integration]
 B -->|Yes| D[Install font]
 D --> E[Close OpenOffice and Quickstarter]
 E --> F[Install OXT through Extension Manager]
 F --> G[Restart OpenOffice completely]
 G --> H{Toolbar appears?}
 H -->|No| I[Check package, runtime and extension status]
 I --> G
 H -->|Yes| J[Save a duplicate document]
 J --> K[Run conversion and inspect output]
 K --> L[Record runtime validation; port remains experimental]
```
