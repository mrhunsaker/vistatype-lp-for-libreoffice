var VT_FONT="Atkinson Hyperlegible Next";
var VT_COLORS={h1:"#7F6000",h2:"#38761D",h3:"#674EA7",h4:"#3D85C6",band:"#FFF2CC",page:"#F4CCCC"};

function onOpen(e){
  DocumentApp.getUi().createMenu("VistaType Large Print")
    .addItem("Prepare document (18 pt)","prepareDocument")
    .addItem("Convert to large print…","convertPrompt")
    .addSeparator().addItem("Clean text","cleanText")
    .addItem("Apply table bands","formatTables")
    .addItem("Insert print-page marker…","insertPageMarker")
    .addSeparator().addItem("About VistaType","showAbout").addToUi();
}
function onInstall(e){onOpen(e);}
function onHomepage(e){
  var section=CardService.newCardSection()
    .addWidget(CardService.newTextParagraph().setText("Prepare a copy of your Google Doc for large-print reading."))
    .addWidget(CardService.newTextButton().setText("Apply 18 pt large print")
      .setOnClickAction(CardService.newAction().setFunctionName("applyDefaultLargePrint")))
    .addWidget(CardService.newTextButton().setText("Prepare document")
      .setOnClickAction(CardService.newAction().setFunctionName("prepareDocument")));
  return CardService.newCardBuilder().setHeader(CardService.newCardHeader()
    .setTitle("VistaType Large Print")).addSection(section).build();
}
function applyDefaultLargePrint(e){applyLargePrint_(18);return onHomepage(e);}
function convertPrompt(){
  var ui=DocumentApp.getUi(),r=ui.prompt("VistaType Large Print",
    "Enter body-text size in points (14–42). Recommended: 18.",ui.ButtonSet.OK_CANCEL);
  if(r.getSelectedButton()!==ui.Button.OK)return;
  var n=Number(r.getResponseText());
  if(!isFinite(n)||n<14||n>42){ui.alert("Enter a number from 14 through 42.");return;}
  applyLargePrint_(n);ui.alert("Formatting applied at "+n+" pt. Review before saving.");
}
function prepareDocument(){
  var ui=DocumentApp.getUi();
  if(ui.alert("Prepare document","This changes formatting throughout the current document. Make a copy first. Continue?",ui.ButtonSet.YES_NO)!==ui.Button.YES)return;
  applyLargePrint_(18);cleanText_();formatTables_();
  ui.alert("Preparation complete. Review headings, tables, images, page breaks, and page layout.");
}
function applyLargePrint_(bodySize){
  var body=DocumentApp.getActiveDocument().getBody();
  body.setMarginTop(54).setMarginBottom(54).setMarginLeft(54).setMarginRight(54);
  walk_(body,function(el){
    var type=el.getType();
    if(type===DocumentApp.ElementType.TEXT){
      var p=el.getParent(),h=null;
      if(p&&p.getType()===DocumentApp.ElementType.PARAGRAPH)h=p.asParagraph().getHeading();
      var size=bodySize,color=null;
      if(h===DocumentApp.ParagraphHeading.TITLE)size+=14;
      else if(h===DocumentApp.ParagraphHeading.SUBTITLE)size+=6;
      else if(h===DocumentApp.ParagraphHeading.HEADING1){size+=10;color=VT_COLORS.h1;}
      else if(h===DocumentApp.ParagraphHeading.HEADING2){size+=6;color=VT_COLORS.h2;}
      else if(h===DocumentApp.ParagraphHeading.HEADING3){size+=4;color=VT_COLORS.h3;}
      else if(h===DocumentApp.ParagraphHeading.HEADING4||h===DocumentApp.ParagraphHeading.HEADING5){size+=2;color=VT_COLORS.h4;}
      el.asText().setFontFamily(VT_FONT).setFontSize(size);
      if(color)el.asText().setForegroundColor(color);
    }else if(type===DocumentApp.ElementType.PARAGRAPH||type===DocumentApp.ElementType.LIST_ITEM){
      el.setLineSpacing(120).setSpacingAfter(8);
    }
  });
}
function cleanText(){cleanText_();DocumentApp.getUi().alert("Text cleanup complete. Review the result in context.");}
function cleanText_(){
  var body=DocumentApp.getActiveDocument().getBody();
  [["[\\\\t ]{2,}"," "],["[ ]+([,.;:!?])","$1"],["\\\\u200B",""],["--","—"],
   ["\\\\b1/2\\\\b","½"],["\\\\b1/4\\\\b","¼"],["\\\\b3/4\\\\b","¾"],["\\\\.\\\\.\\\\.","…"]]
    .forEach(function(x){body.replaceText(x[0],x[1]);});
}
function formatTables(){formatTables_();DocumentApp.getUi().alert("Table banding applied.");}
function formatTables_(){
  walk_(DocumentApp.getActiveDocument().getBody(),function(el){
    if(el.getType()!==DocumentApp.ElementType.TABLE)return;
    var t=el.asTable();
    for(var r=0;r<t.getNumRows();r++){
      var row=t.getRow(r),bg=r%2===0?VT_COLORS.band:"#FFFFFF";
      for(var c=0;c<row.getNumCells();c++)row.getCell(c).setBackgroundColor(bg);
    }
  });
}
function insertPageMarker(){
  var ui=DocumentApp.getUi(),r=ui.prompt("Insert print-page marker","Enter print page number:",ui.ButtonSet.OK_CANCEL);
  if(r.getSelectedButton()!==ui.Button.OK)return;
  var n=r.getResponseText().trim();
  if(!/^\\d{1,4}$/.test(n)){ui.alert("Enter a page number containing 1–4 digits.");return;}
  var p=DocumentApp.getActiveDocument().getBody().appendParagraph("$pg "+n);
  p.setAlignment(DocumentApp.HorizontalAlignment.CENTER).setSpacingBefore(8).setSpacingAfter(8);
  p.editAsText().setFontFamily(VT_FONT).setFontSize(14).setBold(true).setBackgroundColor(VT_COLORS.page);
}
function showAbout(){DocumentApp.getUi().alert("VistaType Large Print for Google Docs",
  "Native Apps Script implementation for large-print formatting, basic cleanup, table banding, and print-page markers. It does not claim parity with the LibreOffice or Word editions.",
  DocumentApp.getUi().ButtonSet.OK);}
function walk_(el,fn){
  fn(el);if(typeof el.getNumChildren!=="function")return;
  for(var i=0;i<el.getNumChildren();i++)walk_(el.getChild(i),fn);
}
