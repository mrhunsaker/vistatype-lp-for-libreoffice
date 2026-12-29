function vtReplace_(body,pairs){pairs.forEach(function(x){body.replaceText(x[0],x[1]);});return pairs.length;}
function vtCleanupSpacing_(){return vtReplace_(vtBody_(),[["[ ]{2,}"," "],["^[ ]+",""],["[ ]+$",""],["[ ]+([,.;:!?])","$1"],["\\u200B",""],["\\u00A0"," "]]);}
// Tab stops can carry layout meaning (especially in manually authored contents); convert only on request.
function vtCleanupTabs_(){return vtReplace_(vtBody_(),[["\\t+"," "]]);}
function vtCleanupTypography_(){return vtReplace_(vtBody_(),[["(^|[^0-9])1/2([^0-9]|$)","$1½$2"],["(^|[^0-9])1/4([^0-9]|$)","$1¼$2"],["(^|[^0-9])3/4([^0-9]|$)","$1¾$2"],["[.][.][.]","…"],["--","—"]]);}
// Keep the default cleanup non-destructive: blank paragraphs can be intentional layout spacing.
function vtCleanupAll_(){return vtCleanupSpacing_()+vtCleanupTypography_();}
function vtCleanupUnderscores_(){return vtReplace_(vtBody_(),[["_{2,}","_"]]);}
function vtCleanupSquareBullets_(){return vtReplace_(vtBody_(),[["[\\u25A0\\u25A1\\u25AA\\u25AB\\u25FE\\u25FD]",""]]);}
function vtRemoveEmptyParagraphs_(){var b=vtBody_(),n=0;for(var i=b.getNumChildren()-1;i>=0;i--){var e=b.getChild(i);if(e.getType()===DocumentApp.ElementType.PARAGRAPH&&e.asParagraph().getText().replace(/[\s\u200B\u00A0]/g,"")===""&&b.getNumChildren()>1){b.removeChild(e);n++;}}return n;}
function vtLinks_(mode){var n=0;vtWalk_(vtBody_(),function(e){if(e.getType()!==DocumentApp.ElementType.TEXT)return;var t=e.asText(),ix=t.getTextAttributeIndices(),len=t.getText().length,ranges=[];for(var i=0;i<ix.length;i++){var s=ix[i],end=(i+1<ix.length?ix[i+1]:len)-1,url=end>=s?t.getLinkUrl(s):null;if(!url)continue;var last=ranges.length?ranges[ranges.length-1]:null;if(last&&last.url===url&&last.end+1===s)last.end=end;else ranges.push({start:s,end:end,url:url});}for(var j=ranges.length-1;j>=0;j--){var range=ranges[j];if(mode==="addresses"||mode==="clickable"){t.deleteText(range.start,range.end);t.insertText(range.start,range.url);t.setLinkUrl(range.start,range.start+range.url.length-1,mode==="clickable"?range.url:null);}else{t.setLinkUrl(range.start,range.end,null);}n++;}});return n;}
function vtCleanToc_(){var b=vtBody_(),inside=false,n=0;for(var i=0;i<b.getNumChildren();i++){var e=b.getChild(i),type=e.getType();if(type===DocumentApp.ElementType.TABLE_OF_CONTENTS){vtWalk_(e,function(x){var xt=x.getType();if(xt===DocumentApp.ElementType.PARAGRAPH||xt===DocumentApp.ElementType.LIST_ITEM){x.editAsText().replaceText("[ ]{2,}"," ");x.setSpacingAfter(2);n++;}});continue;}if(type!==DocumentApp.ElementType.PARAGRAPH){if(inside)break;continue;}var p=e.asParagraph(),v=p.getText(),l=v.toLowerCase();if(/^\s*(table of contents|contents)\s*$/.test(l)){inside=true;continue;}if(!inside)continue;if(p.getHeading()!==DocumentApp.ParagraphHeading.NORMAL)break;if(!/(?:\.{2,}|…{2,}|\t+)\s*(?:[ivxlcdm]{1,8}|[0-9]{1,4})\s*$/i.test(v))break;p.editAsText().replaceText("[ ]{2,}"," ");p.setSpacingAfter(2);n++;}return n;}

function vtMakeWhiteTextVisible_(){var n=0;vtWalk_(vtBody_(),function(e){if(e.getType()!==DocumentApp.ElementType.TEXT)return;var t=e.asText(),ix=t.getTextAttributeIndices();for(var i=ix.length-1;i>=0;i--){var color=t.getForegroundColor(ix[i]);if(color&&(/^#?ffffff$/i.test(color)||/^#?fff$/i.test(color))){var end=(i+1<ix.length?ix[i+1]:t.getText().length)-1;if(end>=ix[i]){t.setForegroundColor(ix[i],end,"#000000");n++;}}}});return n;}

function vtCleanupOrdinals_(){
 var changed=0;
 vtWalk_(vtBody_(),function(element){
  if(element.getType()!==DocumentApp.ElementType.TEXT)return;
  var text=element.asText(),value=text.getText(),re=/[0-9]+(st|nd|rd|th)\b/gi,match;
  while((match=re.exec(value))!==null){
   var start=match.index+match[0].length-match[1].length,alignment=null;
   try{alignment=text.getTextAlignment(start);}catch(ignore){continue;}
   if(alignment===DocumentApp.TextAlignment.SUPERSCRIPT){
    text.setTextAlignment(start,start+match[1].length-1,DocumentApp.TextAlignment.NORMAL);
    changed++;
   }
  }
 });
 return changed+" superscript ordinal suffix(es) returned to baseline";
}

function vtReplaceUnderlinedTabs_(){
 var changed=0;
 vtWalk_(vtBody_(),function(element){
  if(element.getType()!==DocumentApp.ElementType.TEXT)return;
  var text=element.asText(),value=text.getText();
  for(var i=value.length-1;i>=0;i--){
   if(value.charAt(i)!=="\t")continue;
   var underlined=false;
   try{underlined=text.getUnderline(i)===true;}catch(ignore){continue;}
   if(!underlined)continue;
   text.deleteText(i,i);
   text.insertText(i,"_");
   text.setUnderline(i,i,true);
   changed++;
  }
 });
 return changed+" underlined tab(s) replaced with underscores";
}
function vtRemoveTabSpaceCombinations_(){
 var changed=0;
 vtWalk_(vtBody_(),function(element){
  if(element.getType()!==DocumentApp.ElementType.TEXT)return;
  var text=element.asText(),value=text.getText(),matches=value.match(/ +\t+/g);
  if(matches){changed+=matches.length;text.replaceText(" +\\t+","");}
  value=text.getText();matches=value.match(/\t+ +/g);
  if(matches){changed+=matches.length;text.replaceText("\\t+ +","");}
 });
 return changed+" tab/space combination(s) removed";
}

function vtCollapseBlankParagraphRuns_(){
 var body=vtBody_(),remove=[],previousBlank=false,last=body.getNumChildren()-1;
 for(var i=0;i<body.getNumChildren();i++){
  var element=body.getChild(i),blank=element.getType()===DocumentApp.ElementType.PARAGRAPH&&/^ *$/.test(element.asParagraph().getText());
  if(blank&&previousBlank&&i!==last)remove.push(element);
  previousBlank=blank;
 }
 for(var j=remove.length-1;j>=0;j--)body.removeChild(remove[j]);
 return remove.length+" redundant blank paragraph(s) removed; table cells and tab/NBSP paragraphs are preserved";
}

function vtConvertItalicsToSolidUnderline_(){
 var changed=0,notUnderlined=" .!?,:;\u00bf\u00a1";
 vtWalk_(vtBody_(),function(element){
  if(element.getType()!==DocumentApp.ElementType.TEXT)return;
  var text=element.asText(),value=text.getText(),indices=text.getTextAttributeIndices();
  if(!indices||!indices.length)return;
  for(var i=0;i<indices.length;i++){
   var start=indices[i],end=(i+1<indices.length?indices[i+1]:value.length)-1,italic=false;
   if(end<start)continue;
   try{italic=text.getItalic(start)===true;}catch(ignore){continue;}
   if(!italic)continue;
   text.setBold(start,end,true);
   text.setItalic(start,end,false);
   text.setUnderline(start,end,true);
   for(var j=start;j<=end;j++)if(notUnderlined.indexOf(value.charAt(j))>=0)text.setUnderline(j,j,false);
   changed++;
  }
 });
 return changed+" italic text run(s) converted to bold upright solid underline; dashed underline is unavailable in Google Docs";
}
