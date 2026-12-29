var VT_CONFIG={font:"Atkinson Hyperlegible Next",colors:{h1:"#7F6000",h2:"#38761D",h3:"#674EA7",h4:"#3D85C6",yellow:"#FFF2CC",gray:"#D9D9D9",pink:"#F4CCCC",red:"#CC0000"},defaultSize:18};
function onHomepage(e){
 var card=CardService.newCardBuilder().setHeader(CardService.newCardHeader().setTitle("VistaType Large Print").setSubtitle("Prepare, clean, and structure Google Docs"));
 var main=CardService.newCardSection().setHeader("Document preparation")
  .addWidget(CardService.newTextParagraph().setText("Work on a copy. Google Docs repaginates after font and margin changes; inspect the final document."))
  .addWidget(CardService.newTextInput().setFieldName("bodySize").setTitle("Body size (14–42 pt)").setValue("18"))
  .addWidget(vtButton_("Prepare document","prepareDocument")).addWidget(vtButton_("Apply large-print styles","applyCustomLargePrint")).addWidget(vtButton_("Set selected text size","setSelectedTextSize"))
  .addWidget(vtButton_("Normalize heading styles","normalizeHeadingStyles")).addWidget(vtButton_("Reset direct font sizes","resetDirectFontSizes"))
  .addWidget(vtButton_("Inspect large-print settings","inspectLargePrintSettings")).addWidget(vtButton_("Normalize list indentation","normalizeListIndents")).addWidget(vtButton_("Title case selected paragraph(s)","paragraphTitleCase"));
 var cleanup=CardService.newCardSection().setHeader("Text cleanup")
  .addWidget(vtButton_("Run all safe cleanup","cleanupAllText")).addWidget(vtButton_("Clean repeated spaces","cleanupSpacing")).addWidget(vtButton_("Convert tabs to spaces","cleanupTabs"))
  .addWidget(vtButton_("Normalize dashes and fractions","cleanupTypography")).addWidget(vtButton_("Normalize ordinal superscripts","cleanupOrdinals")).addWidget(vtButton_("Convert italics to bold solid underline (approximation)","cleanupItalicsApprox")).addWidget(vtButton_("Replace underlined tabs with underscores","cleanupUnderlinedTabs")).addWidget(vtButton_("Remove tab/space combinations","cleanupTabSpaceCombinations")).addWidget(vtButton_("Collapse repeated underscores (shortens fill-in lines)","cleanupUnderscores")).addWidget(vtButton_("Insert 40-character fill-in line at cursor","insertFillInLineAtCursor")).addWidget(vtButton_("Fill to right margin (60-character fallback)","insertFillInToMarginFallback")).addWidget(vtButton_("Append 40-character fill-in line","insertCountedFillInLine")).addWidget(vtButton_("Remove square bullet characters","cleanupSquareBullets")).addWidget(vtButton_("Show hyperlink addresses as text","linksShowAddresses")).addWidget(vtButton_("Show hyperlink addresses as clickable links","linksShowAddressesClickable")).addWidget(vtButton_("Remove hyperlink formatting","linksRemove"))
  .addWidget(vtButton_("Make white text visible","cleanupWhiteText"))
  .addWidget(vtButton_("Remove empty paragraphs (manual)","removeEmptyParagraphs")).addWidget(vtButton_("Collapse blank paragraph runs","cleanupBlankParagraphRuns"));
 var tables=CardService.newCardSection().setHeader("Tables and lists")
  .addWidget(vtButton_("Yellow-on-white table bands","tableColorYellowOnWhite")).addWidget(vtButton_("Grayscale table bands","tableColorGrayScale"))
  .addWidget(vtButton_("High-contrast table bands","tableColorYellowOnBlack")).addWidget(vtButton_("Clear table cell backgrounds (white fill)","tableColorRemove")).addWidget(vtButton_("Fill empty table cells","tableFillEmptyCells")).addWidget(vtButton_("Remove blank lines before tables","tableRemoveBlankLinesBefore")).addWidget(vtButton_("Clean simple table text","tableCleanText"))
  .addWidget(vtButton_("Format table headers","tableHeaderSetup")).addWidget(vtButton_("Format first-column row headers","tableFirstColumnHeaders")).addWidget(vtButton_("Check table integrity","tableCheckIntegrity")).addWidget(vtButton_("Convert tables to accessible text","tableToAccessibleList"))
  .addWidget(vtButton_("Transpose first table","tableTranspose")).addWidget(vtButton_("Table to one paragraph per cell","tableToColumnText")).addWidget(vtButton_("Convert first table to row text","tableRowsToText")).addWidget(vtButton_("Convert first table with column labels","tableHeaderRowsToText")).addWidget(vtButton_("Reflow first table to 2 columns","tableReflowTwoColumns")).addWidget(vtButton_("Reflow first table to 3 columns","tableReflowThreeColumns")).addWidget(vtButton_("Repeat first table header row","tableRepeatHeaderRow")).addWidget(vtButton_("Stop repeating first table header row","tableUnpinHeaderRows")).addWidget(vtButton_("Convert list items to plain text","listsToText"));
 var layout=CardService.newCardSection().setHeader("Page layout and graphics")
  .addWidget(vtButton_("US Letter page · 1 inch margins","pageLetter1Inch")).addWidget(vtButton_("US Letter page · 0.75 inch margins","pageLetter075Inch"))
  .addWidget(vtButton_("US Letter page · 0.5 inch margins","pageLetterHalfInch")).addWidget(vtButton_("Insert page breaks before Heading 1","pageBreaksBeforeHeading1")).addWidget(vtButton_("Resize oversized images","graphicsResize"))
  .addWidget(vtButton_("Insert captions from image descriptions","graphicsShowDescriptions"))
  .addWidget(vtButton_("Set all sections to 2 page columns","pageSetTwoColumns")).addWidget(vtButton_("Set all sections to 3 page columns","pageSetThreeColumns")).addWidget(vtButton_("Restore 1 page column","pageSetOneColumn"))
  .addWidget(vtButton_("US Letter landscape","pageSetLetterLandscape"))
  .addWidget(CardService.newSelectionInput().setType(CardService.SelectionInputType.DROPDOWN).setFieldName("tabletPreset").setTitle("Tablet page preset")
   .addItem("iPad mini · portrait","ipadMiniPortrait",false).addItem("iPad mini · landscape","ipadMiniLandscape",false)
   .addItem("iPad 11-inch · portrait","ipad11Portrait",true).addItem("iPad 11-inch · landscape","ipad11Landscape",false)
   .addItem("iPad Pro 11-inch · portrait","ipadPro11Portrait",false).addItem("iPad Pro 11-inch · landscape","ipadPro11Landscape",false)
   .addItem("iPad Air 13-inch · portrait","ipadAir13Portrait",false).addItem("iPad Air 13-inch · landscape","ipadAir13Landscape",false)
   .addItem("iPad Pro 13-inch · portrait","ipadPro13Portrait",false).addItem("iPad Pro 13-inch · landscape","ipadPro13Landscape",false)
   .addItem("9.7-inch tablet · portrait","tablet97Portrait",false).addItem("9.7-inch tablet · landscape","tablet97Landscape",false)
   .addItem("10.1-inch tablet · portrait","tablet101Portrait",false).addItem("10.1-inch tablet · landscape","tablet101Landscape",false)
   .addItem("10.2-inch tablet · portrait","tablet102Portrait",false).addItem("10.2-inch tablet · landscape","tablet102Landscape",false)
   .addItem("10.5-inch tablet · portrait","tablet105Portrait",false).addItem("10.5-inch tablet · landscape","tablet105Landscape",false)
   .addItem("11-inch tablet · portrait","tablet11Portrait",false).addItem("11-inch tablet · landscape","tablet11Landscape",false))
  .addWidget(vtButton_("Apply tablet page preset","pageSetTabletPreset"))
  .addWidget(CardService.newTextInput().setFieldName("headerText").setTitle("Header text to append"))
  .addWidget(vtButton_("Append text to document header","docsAppendHeader"))
  .addWidget(CardService.newTextInput().setFieldName("footerText").setTitle("Footer text to append"))
  .addWidget(vtButton_("Append text to document footer","docsAppendFooter"))
  .addWidget(vtButton_("Remove all headers and footers","docsRemoveHeadersFooters"))
  .addWidget(vtButton_("Keep headings with next and keep heading lines together","docsProtectHeadingPagination"))
  .addWidget(CardService.newTextInput().setFieldName("sectionNumber").setTitle("Section number (1 = first section)"))
  .addWidget(CardService.newTextInput().setFieldName("sectionHeaderText").setTitle("Section-specific header text"))
  .addWidget(vtButton_("Append text to section header","docsAppendSectionHeader"))
  .addWidget(CardService.newTextInput().setFieldName("sectionFooterText").setTitle("Section-specific footer text"))
  .addWidget(vtButton_("Append text to section footer","docsAppendSectionFooter"))
  .addWidget(vtButton_("Append next-page section break","docsAppendNextPageSection"))
  .addWidget(vtButton_("Append continuous section break","docsAppendContinuousSection"))
  .addWidget(vtButton_("Style first table header with high contrast","docsStyleTableHeader"))
  .addWidget(vtButton_("Band first table rows using Docs API","docsBandTableRows"))
  .addWidget(vtButton_("Distribute first table columns evenly","docsDistributeTableColumns"))
  .addWidget(CardService.newTextInput().setFieldName("tableBorderWidth").setTitle("First-table border width (0.5–3 pt)"))
  .addWidget(vtButton_("Set first-table border width","docsSetTableBorderWidth"))
  .addWidget(vtButton_("Set all table border widths","docsSetAllTableBorderWidths"))
  .addWidget(vtButton_("Keep first table rows intact across pages","docsKeepTableRowsTogether"))
  .addWidget(vtButton_("Allow first table rows to split","docsAllowTableRowsToSplit"));
 var refs=CardService.newCardSection().setHeader("Contents and print-page references")
  .addWidget(CardService.newTextInput().setFieldName("pageNumber").setTitle("Print page number"))
  .addWidget(vtButton_("Append $pg marker","refPagesTagParagraph")).addWidget(vtButton_("Remove $pg tag from selected paragraph(s)","refPagesRemoveTag")).addWidget(vtButton_("Find likely page references","refPagesFindCandidates"))
  .addWidget(vtButton_("Validate $pg markers","refPagesValidate")).addWidget(vtButton_("Color $pg tags red","refPagesColorTags")).addWidget(vtButton_("Count tagged page references","refPagesCount")).addWidget(vtButton_("Clean table of contents","tocCleanText"))
  .addWidget(vtButton_("Compatibility report","reportCompatibility"));
 card.addSection(main).addSection(cleanup).addSection(tables).addSection(layout).addSection(refs);return [card.build()];
}
function vtButton_(label,name){return CardService.newTextButton().setText(label).setOnClickAction(CardService.newAction().setFunctionName(name));}
function vtNotify_(s){return CardService.newActionResponseBuilder().setNotification(CardService.newNotification().setText(s)).build();}
function vtRun_(label,fn){try{var r=fn();return vtNotify_(label+": "+r);}catch(err){return vtNotify_("VistaType: "+err.message);}}
function vtInput_(e,k,d){try{var x=e.commonEventObject.formInputs[k];if(x.stringInputs&&x.stringInputs.value.length)return x.stringInputs.value[0];}catch(ignore){}try{if(e.formInput&&e.formInput[k]!==undefined)return e.formInput[k];}catch(ignore2){}return d;}
function vtBody_(){var d=DocumentApp.getActiveDocument();if(!d)throw new Error("Open a Google Doc first.");return d.getBody();}
function applyCustomLargePrint(e){var s=Number(vtInput_(e,"bodySize","18"));if(!isFinite(s)||s<14||s>42)return vtNotify_("Enter a size from 14 through 42 pt.");return vtRun_("Large-print formatting",function(){return vtApplyLargePrint_(s)+" text elements styled at "+s+" pt";});}
function setSelectedTextSize(e){var s=Number(vtInput_(e,"bodySize","18"));if(!isFinite(s)||s<14||s>42)return vtNotify_("Enter a size from 14 through 42 pt.");return vtRun_("Selected text size",function(){return vtSetSelectedTextSize_(s);});}
function prepareDocument(e){var s=Number(vtInput_(e,"bodySize","18"));if(!isFinite(s)||s<14||s>42)return vtNotify_("Enter a size from 14 through 42 pt.");return vtRun_("Document preparation",function(){var margins=vtSetMargins_(54),a=vtApplyLargePrint_(s),b=vtCleanupAll_(),c=vtBandTables_("yellow");return s+" pt; "+margins+"; "+a+" text elements styled; "+b+" cleanup rules applied; "+c+" tables banded";});}
function cleanupAllText(e){return vtRun_("Cleanup rules applied",vtCleanupAll_);}function cleanupSpacing(e){return vtRun_("Spacing rules applied",vtCleanupSpacing_);}function cleanupTabs(e){return vtRun_("Tab normalization rules applied",vtCleanupTabs_);}function cleanupTypography(e){return vtRun_("Typography rules applied",vtCleanupTypography_);}function cleanupOrdinals(e){return vtRun_("Ordinal superscripts",vtCleanupOrdinals_);}function cleanupItalicsApprox(e){return vtRun_("Italic conversion",vtConvertItalicsToSolidUnderline_);}function cleanupUnderlinedTabs(e){return vtRun_("Underlined tabs",vtReplaceUnderlinedTabs_);}function cleanupTabSpaceCombinations(e){return vtRun_("Tab/space combinations",vtRemoveTabSpaceCombinations_);}function cleanupUnderscores(e){return vtRun_("Underscore cleanup rules applied",vtCleanupUnderscores_);}function cleanupSquareBullets(e){return vtRun_("Square-bullet cleanup rules applied",vtCleanupSquareBullets_);}
function removeEmptyParagraphs(e){return vtRun_("Empty paragraphs removed",vtRemoveEmptyParagraphs_);}function cleanupBlankParagraphRuns(e){return vtRun_("Blank paragraph runs",vtCollapseBlankParagraphRuns_);}
function normalizeHeadingStyles(e){return vtRun_("Heading normalization",vtNormalizeHeadings_);}function resetDirectFontSizes(e){return vtRun_("Font reset",vtResetFontSizes_);}
function inspectLargePrintSettings(e){return vtRun_("Large-print settings",vtInspectLargePrintSettings_);}
function insertCountedFillInLine(e){return vtRun_("Fill-in line",vtInsertCountedFillInLine_);}function insertFillInLineAtCursor(e){return vtRun_("Fill-in line at cursor",vtInsertFillInLineAtCursor_);}function insertFillInToMarginFallback(e){return vtRun_("Fill to margin",vtInsertFillInToMarginFallback_);}
function normalizeListIndents(e){var size=Number(vtInput_(e,"bodySize","18"));return vtRun_("List indentation",function(){return vtSetListParagraphIndents_(size);});}
function paragraphTitleCase(e){return vtRun_("Title case",vtApplyTitleCaseToSelection_);}
function refPagesRemoveTag(e){return vtRun_("Page tag removal",vtRemoveSelectedPageTags_);}
function refPagesColorTags(e){return vtRun_("Page-tag color",vtColorPageTagsRed_);}
function refPagesCount(e){return vtRun_("Tagged page references",vtCountPageTagParagraphs_);}
function linksShowAddresses(e){return vtRun_("Show link addresses",function(){return vtLinks_("addresses");});}
function linksShowAddressesClickable(e){return vtRun_("Clickable link addresses",function(){return vtLinks_("clickable");});}
function linksRemove(e){return vtRun_("Link formatting removal",function(){return vtLinks_("remove");});}
function cleanupWhiteText(e){return vtRun_("White-text cleanup",vtMakeWhiteTextVisible_);}
function tableToColumnText(e){return vtRun_("Table to column text",vtTableToColumnText_);}function tableRowsToText(e){return vtRun_("Table rows to text",vtTableRowsToText_);}function tableHeaderRowsToText(e){return vtRun_("Header-labeled table text",vtTableHeaderRowsToText_);}function tableReflowTwoColumns(e){return vtRun_("Two-column table reflow",function(){return vtReflowTable_(2);});}function tableReflowThreeColumns(e){return vtRun_("Three-column table reflow",function(){return vtReflowTable_(3);});}
function tableColorYellowOnWhite(e){return vtRun_("Yellow table bands",function(){return vtBandTables_("yellow");});}function tableColorGrayScale(e){return vtRun_("Gray table bands",function(){return vtBandTables_("gray");});}function tableColorYellowOnBlack(e){return vtRun_("High-contrast bands",function(){return vtBandTables_("contrast");});}
function tableColorRemove(e){return vtRun_("Table backgrounds cleared",function(){return vtBandTables_("none")+" table(s) set to white backgrounds";});}
function tableFillEmptyCells(e){return vtRun_("Fill empty cells",vtFillEmptyCells_);}function tableRemoveBlankLinesBefore(e){return vtRun_("Remove blank lines before tables",function(){return vtRemoveBlankLinesBeforeTables_()+" blank paragraph(s) removed before tables";});}function tableCleanText(e){return vtRun_("Clean simple table text",vtCleanSimpleTableText_);}function tableHeaderSetup(e){return vtRun_("Table headers",vtFormatTableHeaders_);}
function tableFirstColumnHeaders(e){return vtRun_("First-column row headers",vtFormatFirstColumnHeaders_);}function tableCheckIntegrity(e){return vtRun_("Table integrity report",vtTableIntegrityReport_);}function tableToAccessibleList(e){return vtRun_("Table conversion",vtTablesToAccessibleText_);}function tableTranspose(e){return vtRun_("Table transpose",vtTransposeFirstTable_);}
function pageLetter1Inch(e){return vtRun_("US Letter 1-inch page preset",function(){return vtSetPagePreset_("letter1");});}function pageLetter075Inch(e){return vtRun_("US Letter 0.75-inch page preset",function(){return vtSetPagePreset_("letter075");});}function pageLetterHalfInch(e){return vtRun_("US Letter 0.5-inch page preset",function(){return vtSetPagePreset_("letterHalf");});}
function pageBreaksBeforeHeading1(e){return vtRun_("Page breaks before Heading 1",vtInsertBreaksBeforeH1_);}
function graphicsResize(e){return vtRun_("Image resizing",vtResizeImages_);}function graphicsShowDescriptions(e){return vtRun_("Image captions",vtCaptionImages_);}function listsToText(e){return vtRun_("List conversion",vtListsToText_);}
function refPagesTagParagraph(e){var n=String(vtInput_(e,"pageNumber","")).trim();if(!/^[0-9]{1,4}$/.test(n))return vtNotify_("Enter a page number with 1–4 digits.");return vtRun_("Page marker",function(){return vtAppendPageMarker_(n);});}
function refPagesFindCandidates(e){return vtRun_("Page candidates",vtFindPageCandidates_);}function refPagesValidate(e){return vtRun_("Page marker validation",vtValidatePageTags_);}function tocCleanText(e){return vtRun_("TOC cleanup",vtCleanToc_);}function reportCompatibility(e){return vtRun_("Compatibility report",vtCompatibilityReport_);}

function tableRepeatHeaderRow(e){return vtRun_("Repeat first table header row",function(){return vtPinFirstTableHeaderRows_(1);});}
function tableUnpinHeaderRows(e){return vtRun_("Unpin first table header row",function(){return vtPinFirstTableHeaderRows_(0);});}
function pageSetOneColumn(e){return vtRun_("One-column page layout",function(){return vtSetPageColumns_(1);});}
function pageSetTwoColumns(e){return vtRun_("Two-column page layout",function(){return vtSetPageColumns_(2);});}
function pageSetThreeColumns(e){return vtRun_("Three-column page layout",function(){return vtSetPageColumns_(3);});}

function pageSetLetterLandscape(e){return vtRun_("US Letter landscape page preset",function(){return vtSetPagePreset_("letterLandscape");});}
function pageSetIpad11Portrait(e){return vtRun_("iPad 11-inch portrait page preset",function(){return vtSetPagePreset_("ipad11Portrait");});}
function pageSetIpad11Landscape(e){return vtRun_("iPad 11-inch landscape page preset",function(){return vtSetPagePreset_("ipad11Landscape");});}
function pageSetTabletPreset(e){var key=String(vtInput_(e,"tabletPreset","ipad11Portrait"));return vtRun_("Tablet page preset",function(){return vtSetPagePreset_(key);});}

function docsAppendHeader(e){return vtRun_("Document header",function(){return vtAppendHeaderFooterText_("header",vtInput_(e,"headerText",""));});}
function docsAppendFooter(e){return vtRun_("Document footer",function(){return vtAppendHeaderFooterText_("footer",vtInput_(e,"footerText",""));});}
function docsRemoveHeadersFooters(e){return vtRun_("Remove headers and footers",vtDeleteAllHeadersFooters_);}
function docsProtectHeadingPagination(e){return vtRun_("Heading pagination",vtProtectHeadingPagination_);}
function docsAppendSectionHeader(e){return vtRun_("Section header",function(){return vtAppendSectionHeaderFooterText_("header",vtInput_(e,"sectionNumber",""),vtInput_(e,"sectionHeaderText",""));});}
function docsAppendSectionFooter(e){return vtRun_("Section footer",function(){return vtAppendSectionHeaderFooterText_("footer",vtInput_(e,"sectionNumber",""),vtInput_(e,"sectionFooterText",""));});}
function docsAppendNextPageSection(e){return vtRun_("Section break",function(){return vtInsertSectionBreak_("NEXT_PAGE");});}
function docsAppendContinuousSection(e){return vtRun_("Section break",function(){return vtInsertSectionBreak_("CONTINUOUS");});}
function docsStyleTableHeader(e){return vtRun_("Table header formatting",vtFormatFirstTableHeaderApi_);}
function docsBandTableRows(e){return vtRun_("Table row banding",vtBandFirstTableRowsApi_);}

function docsDistributeTableColumns(e){return vtRun_("Table column widths",vtDistributeFirstTableColumnsEvenly_);}
function docsSetTableBorderWidth(e){return vtRun_("Table border width",function(){return vtSetFirstTableBorderWidth_(vtInput_(e,"tableBorderWidth",""));});}
function docsSetAllTableBorderWidths(e){return vtRun_("All table border widths",function(){return vtSetAllTableBorderWidths_(vtInput_(e,"tableBorderWidth",""));});}
function docsKeepTableRowsTogether(e){return vtRun_("Table row pagination",function(){return vtSetFirstTableRowsPreventOverflow_(true);});}
function docsAllowTableRowsToSplit(e){return vtRun_("Table row pagination",function(){return vtSetFirstTableRowsPreventOverflow_(false);});}
