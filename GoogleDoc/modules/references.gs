function vtAppendPageMarker_(n){var p=vtBody_().appendParagraph("$pg "+n);p.setAlignment(DocumentApp.HorizontalAlignment.CENTER).setSpacingBefore(8).setSpacingAfter(8);p.editAsText().setFontFamily(VT_CONFIG.font).setFontSize(14).setBold(true).setForegroundColor(VT_CONFIG.colors.red).setBackgroundColor(VT_CONFIG.colors.pink);return "inserted $pg "+n+" at document end; move it to the correct location";}
function vtFindPageCandidates_(){var b=vtBody_(),a=[];for(var i=0;i<b.getNumChildren();i++){var e=b.getChild(i);if(e.getType()!==DocumentApp.ElementType.PARAGRAPH)continue;var s=e.asParagraph().getText().trim();if(/^(?:page\s*)?(?:[0-9]{1,4}|[ivxlcdm]{1,8})$/i.test(s)||/^(?:print\s+)?page\s*(?:no\.?\s*)?[0-9]{1,4}$/i.test(s))a.push((i+1)+": "+s);}return a.length?a.slice(0,8).join("; "):"no candidates found";}
function vtValidatePageTags_(){var total=0,bad=0;vtWalk_(vtBody_(),function(e){if(e.getType()!==DocumentApp.ElementType.TEXT)return;var re=/\$pg(?:\s+([0-9]+))?/g,m,s=e.asText().getText();while((m=re.exec(s))!==null){total++;if(!m[1]||!/^[0-9]{1,4}$/.test(m[1]))bad++;}});return total+" markers; "+bad+" missing or invalid numeric values";}

function vtColorPageTagsRed_(){
 var count=0;
 vtWalk_(vtBody_(),function(element){
  if(element.getType()!==DocumentApp.ElementType.TEXT)return;
  var text=element.asText(),value=text.getText(),index=value.indexOf("$pg");
  while(index>=0){
   text.setForegroundColor(index,index+2,VT_CONFIG.colors.red);
   count++;
   index=value.indexOf("$pg",index+3);
  }
 });
 return count+" $pg tag(s) colored red";
}
function vtCountPageTagParagraphs_(){
 var count=0;
 vtWalk_(vtBody_(),function(element){
  var type=element.getType();
  if(type!==DocumentApp.ElementType.PARAGRAPH&&type!==DocumentApp.ElementType.LIST_ITEM)return;
  if(element.getText().indexOf("$pg")>=0)count++;
 });
 return count+" paragraph(s) contain $pg markers";
}
