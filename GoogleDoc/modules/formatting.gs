function vtWalk_(e,fn){fn(e);if(typeof e.getNumChildren!=="function")return;for(var i=0;i<e.getNumChildren();i++)vtWalk_(e.getChild(i),fn);}
function vtApplyLargePrint_(size){var b=vtBody_(),n=0;b.setMarginTop(54).setMarginBottom(54).setMarginLeft(54).setMarginRight(54);vtWalk_(b,function(e){var t=e.getType();if(t===DocumentApp.ElementType.TEXT){var x=e.asText(),p=e.getParent(),h=null;if(p&&p.getType()===DocumentApp.ElementType.PARAGRAPH)h=p.asParagraph().getHeading();var s=size,c=null;if(h===DocumentApp.ParagraphHeading.TITLE)s+=14;else if(h===DocumentApp.ParagraphHeading.SUBTITLE)s+=6;else if(h===DocumentApp.ParagraphHeading.HEADING1){s+=10;c=VT_CONFIG.colors.h1;}else if(h===DocumentApp.ParagraphHeading.HEADING2){s+=7;c=VT_CONFIG.colors.h2;}else if(h===DocumentApp.ParagraphHeading.HEADING3){s+=5;c=VT_CONFIG.colors.h3;}else if(h===DocumentApp.ParagraphHeading.HEADING4||h===DocumentApp.ParagraphHeading.HEADING5){s+=3;c=VT_CONFIG.colors.h4;}x.setFontFamily(VT_CONFIG.font).setFontSize(s);if(c)x.setForegroundColor(c);n++;}else if(t===DocumentApp.ElementType.PARAGRAPH||t===DocumentApp.ElementType.LIST_ITEM)e.setLineSpacing(1.2).setSpacingAfter(8);});return n;}
function vtNormalizeHeadings_(){var n=0;vtWalk_(vtBody_(),function(e){if(e.getType()!==DocumentApp.ElementType.PARAGRAPH)return;var p=e.asParagraph(),h=p.getHeading();if(h!==DocumentApp.ParagraphHeading.NORMAL&&h!==DocumentApp.ParagraphHeading.TITLE&&h!==DocumentApp.ParagraphHeading.SUBTITLE){p.setSpacingBefore(h===DocumentApp.ParagraphHeading.HEADING1?18:12).setSpacingAfter(8).setLineSpacing(1.2);n++;}});return n;}
function vtResetFontSizes_(){var n=0;vtWalk_(vtBody_(),function(e){if(e.getType()===DocumentApp.ElementType.TEXT){e.asText().setFontFamily(VT_CONFIG.font).setFontSize(VT_CONFIG.defaultSize);n++;}});return n;}
function vtSetMargins_(p){var b=vtBody_();b.setMarginTop(p).setMarginBottom(p).setMarginLeft(p).setMarginRight(p);return "all margins "+p+" pt; paper dimensions unchanged";}
function vtMarkCaption_(p){p.setSpacingBefore(6).setSpacingAfter(10).setAlignment(DocumentApp.HorizontalAlignment.CENTER);p.editAsText().setItalic(true).setFontSize(14).setForegroundColor("#555555");}

function vtInsertBreaksBeforeH1_(){var b=vtBody_(),indices=[];for(var i=1;i<b.getNumChildren();i++){var e=b.getChild(i);if(e.getType()===DocumentApp.ElementType.PARAGRAPH&&e.asParagraph().getHeading()===DocumentApp.ParagraphHeading.HEADING1)indices.push(i);}for(var j=indices.length-1;j>=0;j--)b.insertPageBreak(indices[j]);return indices.length;}

function vtSetSelectedTextSize_(size){
 var selection=DocumentApp.getActiveDocument().getSelection();
 if(!selection)return "select text first; no content changed";
 var ranges=selection.getRangeElements(),characters=0;
 for(var i=0;i<ranges.length;i++){
  var range=ranges[i],element=range.getElement();
  if(element.getType()!==DocumentApp.ElementType.TEXT)continue;
  var text=element.asText(),start=range.isPartial()?range.getStartOffset():0;
  var end=range.isPartial()?range.getEndOffsetInclusive():text.getText().length-1;
  if(end<start)continue;
  text.setFontSize(start,end,size);
  characters+=end-start+1;
 }
 return characters?characters+" selected characters set to "+size+" pt":"selection contains no text; no content changed";
}
