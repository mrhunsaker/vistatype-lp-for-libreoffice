function vtWalk_(e,fn){fn(e);if(typeof e.getNumChildren!=="function")return;for(var i=0;i<e.getNumChildren();i++)vtWalk_(e.getChild(i),fn);}
function vtApplyLargePrint_(size){var b=vtBody_(),n=0;vtWalk_(b,function(e){var t=e.getType();if(t===DocumentApp.ElementType.TEXT){var x=e.asText(),p=e.getParent(),h=null;if(p&&p.getType()===DocumentApp.ElementType.PARAGRAPH)h=p.asParagraph().getHeading();var s=size,c=null;if(h===DocumentApp.ParagraphHeading.TITLE)s+=14;else if(h===DocumentApp.ParagraphHeading.SUBTITLE)s+=6;else if(h===DocumentApp.ParagraphHeading.HEADING1){s+=10;c=VT_CONFIG.colors.h1;}else if(h===DocumentApp.ParagraphHeading.HEADING2){s+=7;c=VT_CONFIG.colors.h2;}else if(h===DocumentApp.ParagraphHeading.HEADING3){s+=5;c=VT_CONFIG.colors.h3;}else if(h===DocumentApp.ParagraphHeading.HEADING4||h===DocumentApp.ParagraphHeading.HEADING5){s+=3;c=VT_CONFIG.colors.h4;}x.setFontFamily(VT_CONFIG.font).setFontSize(s);if(c)x.setForegroundColor(c);n++;}else if(t===DocumentApp.ElementType.PARAGRAPH||t===DocumentApp.ElementType.LIST_ITEM)e.setLineSpacing(1.2).setSpacingAfter(8);});return n;}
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

function vtInspectLargePrintSettings_(){
 var body=vtBody_(),fonts={},sizes={},spans=0;
 vtWalk_(body,function(element){
  if(element.getType()!==DocumentApp.ElementType.TEXT)return;
  var text=element.asText(),indices=[];
  try{indices=text.getTextAttributeIndices();}catch(ignore){indices=[0];}
  if(!indices||!indices.length)indices=[0];
  for(var i=0;i<indices.length;i++){
   var index=indices[i],font=null,size=null;
   try{font=text.getFontFamily(index);}catch(ignoreFont){}
   try{size=text.getFontSize(index);}catch(ignoreSize){}
   if(font){fonts[font]=(fonts[font]||0)+1;}
   if(typeof size==="number"&&isFinite(size)){var key=String(size);sizes[key]=(sizes[key]||0)+1;}
   spans++;
  }
 });
 function mostCommon(values){
  var keys=Object.keys(values).sort(function(a,b){return values[b]-values[a];});
  return keys.length?keys[0]:"unavailable";
 }
 function metric(name){
  try{var getter=body[name];if(typeof getter==="function"){var value=Number(getter.call(body));return isFinite(value)?value:null;}}catch(ignore){}
  return null;
 }
 function inches(value){return value===null?"unavailable":(value/72).toFixed(2);}
 var width=metric("getPageWidth"),height=metric("getPageHeight");
 var top=metric("getMarginTop"),bottom=metric("getMarginBottom"),left=metric("getMarginLeft"),right=metric("getMarginRight");
 var size=mostCommon(sizes);
 return "Observed text spans: "+spans+"; most common font: "+mostCommon(fonts)+"; most common size: "+(size==="unavailable"?size:size+" pt")+
  "; page: "+inches(width)+" × "+inches(height)+" in; margins T/B/L/R: "+[top,bottom,left,right].map(inches).join("/")+
  " in. Run-level formatting is sampled; Google Docs does not expose a Writer page-style name.";
}
function vtInsertCountedFillInLine_(){
 var body=vtBody_(),count=40,last=body.getNumChildren()?body.getChild(body.getNumChildren()-1):null,paragraph=null;
 if(last&&(last.getType()===DocumentApp.ElementType.PARAGRAPH||last.getType()===DocumentApp.ElementType.LIST_ITEM))paragraph=last;
 else paragraph=body.appendParagraph("");
 var text=paragraph.editAsText(),current=text.getText(),prefix=current&&current.charAt(current.length-1)===" "?"":" ";
 var start=current.length+(prefix?1:0),underscores=new Array(count+1).join("_");
 text.appendText(prefix+underscores);
 text.setUnderline(start,start+count-1,true);
 text.setBold(start,start+count-1,false);
 return "40 underlined underscores appended at the document end";
}

function vtSetListParagraphIndents_(baseFontSize){
 var tiers={"14":-0.26,"16":-0.30,"18":-0.34,"20":-0.38,"22":-0.41,"24":-0.44,"26":-0.47,"28":-0.50,"30":-0.53,"32":-0.57,"34":-0.61,"36":-0.64,"38":-0.68,"40":-0.72,"42":-0.77};
 var size=Number(baseFontSize),key=String(size);
 if(!isFinite(size)||Math.floor(size)!==size||!Object.prototype.hasOwnProperty.call(tiers,key))throw new Error("Choose an even body size from 14 through 42 pt for list indentation.");
 var indentPoints=tiers[key]*72,targets=[];
 vtWalk_(vtBody_(),function(element){
  if(element.getType()!==DocumentApp.ElementType.LIST_ITEM)return;
  if(typeof element.setIndentFirstLine!=="function")throw new Error("A native list item does not expose first-line indentation; no list items were changed.");
  targets.push(element.asListItem());
 });
 if(!targets.length)return "no native list items found; no changes made";
 targets.forEach(function(item){item.setIndentFirstLine(indentPoints);});
 return targets.length+" native list item(s) set to "+indentPoints.toFixed(2)+" pt first-line indent for "+key+" pt body size";
}
