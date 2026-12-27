var VT_FONT="Atkinson Hyperlegible Next";
var VT_COLORS={h1:"#7F6000",h2:"#38761D",h3:"#674EA7",h4:"#3D85C6",band:"#FFF2CC",page:"#F4CCCC"};

/** Google Workspace add-on homepage: the trigger must return an array of Cards. */
function onHomepage(e){
  var section=CardService.newCardSection()
    .addWidget(CardService.newTextParagraph().setText(
      "Prepare a copy of your document first. Google Docs repaginates as text and margins change."
    ))
    .addWidget(CardService.newTextInput().setFieldName("bodySize")
      .setTitle("Body text size in points (14–42)").setValue("18"))
    .addWidget(CardService.newTextButton().setText("Apply large-print formatting")
      .setOnClickAction(CardService.newAction().setFunctionName("applyCustomLargePrint")))
    .addWidget(CardService.newTextButton().setText("Prepare document (18 pt)")
      .setOnClickAction(CardService.newAction().setFunctionName("prepareDocument")))
    .addWidget(CardService.newTextButton().setText("Clean text")
      .setOnClickAction(CardService.newAction().setFunctionName("cleanText")))
    .addWidget(CardService.newTextButton().setText("Apply table bands")
      .setOnClickAction(CardService.newAction().setFunctionName("formatTables")))
    .addWidget(CardService.newTextInput().setFieldName("pageNumber")
      .setTitle("Print page number for a $pg marker"))
    .addWidget(CardService.newTextButton().setText("Append print-page marker")
      .setOnClickAction(CardService.newAction().setFunctionName("insertPageMarker")));
  var card=CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("VistaType Large Print"))
    .addSection(section).build();
  return [card];
}

function applyCustomLargePrint(e){
  var size=Number(formValue_(e,"bodySize","18"));
  if(!isFinite(size)||size<14||size>42)return notify_("Enter a body size from 14 through 42 points.");
  applyLargePrint_(size);
  return notify_("Large-print formatting applied at "+size+" pt. Review the document.");
}
function prepareDocument(e){
  applyLargePrint_(18);cleanText_();formatTables_();
  return notify_("Preparation complete. Review headings, tables, images, and pagination.");
}
function cleanText(e){cleanText_();return notify_("Text cleanup complete. Review changes in context.");}
function formatTables(e){formatTables_();return notify_("Alternating table bands applied.");}
function insertPageMarker(e){
  var number=String(formValue_(e,"pageNumber","")).trim();
  if(!/^[0-9]{1,4}$/.test(number))return notify_("Enter a print page number containing 1–4 digits.");
  var p=DocumentApp.getActiveDocument().getBody().appendParagraph("$pg "+number);
  p.setAlignment(DocumentApp.HorizontalAlignment.CENTER).setSpacingBefore(8).setSpacingAfter(8);
  p.editAsText().setFontFamily(VT_FONT).setFontSize(14).setBold(true).setBackgroundColor(VT_COLORS.page);
  return notify_("Print-page marker appended. Move it to the correct location.");
}
function formValue_(e,name,fallback){
  try{
    var field=e.commonEventObject.formInputs[name];
    if(field.stringInputs&&field.stringInputs.value&&field.stringInputs.value.length)return field.stringInputs.value[0];
  }catch(ignore){}
  try{if(e.formInput&&e.formInput[name]!==undefined)return e.formInput[name];}catch(ignore2){}
  return fallback;
}
function notify_(message){
  return CardService.newActionResponseBuilder()
    .setNotification(CardService.newNotification().setText(message)).build();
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
      el.setLineSpacing(1.2).setSpacingAfter(8);
    }
  });
}
function cleanText_(){
  var body=DocumentApp.getActiveDocument().getBody();
  [["[\\t ]{2,}"," "],["[ ]+([,.;:!?])","$1"],["\u200B",""],["--","—"],
   ["(^|[^0-9])1/2([^0-9]|$)","$1½$2"],["(^|[^0-9])1/4([^0-9]|$)","$1¼$2"],
   ["(^|[^0-9])3/4([^0-9]|$)","$1¾$2"],["[.][.][.]","…"]]
    .forEach(function(x){body.replaceText(x[0],x[1]);});
}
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
function walk_(el,fn){
  fn(el);if(typeof el.getNumChildren!=="function")return;
  for(var i=0;i<el.getNumChildren();i++)walk_(el.getChild(i),fn);
}
