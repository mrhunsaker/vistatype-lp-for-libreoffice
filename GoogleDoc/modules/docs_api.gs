// Advanced Google Docs API helpers. The add-on keeps the documents.currentonly scope
// and targets the first document tab returned by the Docs API.
function vtDocsApiDocumentBody_(){
 if(typeof Docs==="undefined"||!Docs.Documents||typeof Docs.Documents.get!=="function"||typeof Docs.Documents.batchUpdate!=="function"){
  throw new Error("The Advanced Google Docs service is unavailable. Enable the Docs API service in this Apps Script project.");
 }
 var document=DocumentApp.getActiveDocument();
 if(!document||!document.getId())throw new Error("Open a Google Doc first.");
 var resource=Docs.Documents.get(document.getId(),{includeTabsContent:true}),tabId=null,body=null;
 if(resource.tabs&&resource.tabs.length){
  var tab=resource.tabs[0];
  tabId=tab.tabProperties?tab.tabProperties.tabId:null;
  body=tab.documentTab?tab.documentTab.body:null;
 }else body=resource.body||null;
 if(!body||!body.content||!body.content.length)throw new Error("The first document tab has no readable body content.");
 return {documentId:document.getId(),tabId:tabId,body:body};
}
function vtDocsApiFirstTableLocation_(){
 var resource=vtDocsApiDocumentBody_();
 for(var i=0;i<resource.body.content.length;i++){
  var element=resource.body.content[i];
  if(element.table&&typeof element.startIndex==="number"){
   var location={index:element.startIndex};
   if(resource.tabId)location.tabId=resource.tabId;
   return {documentId:resource.documentId,location:location};
  }
 }
 return null;
}
function vtPinFirstTableHeaderRows_(count){
 if(count!==0&&count!==1)throw new Error("Only one header row can be pinned by this action.");
 var table=vtDocsApiFirstTableLocation_();
 if(!table)return "no top-level table found in the first document tab";
 Docs.Documents.batchUpdate({requests:[{pinTableHeaderRows:{
  tableStartLocation:table.location,pinnedHeaderRowsCount:count
 }}]},table.documentId);
 return count?"first table header row will repeat across pages":"first table header row is no longer pinned";
}
function vtSetPageColumns_(columns){
 if(columns!==1&&columns!==2&&columns!==3)throw new Error("Choose one, two, or three page columns.");
 var resource=vtDocsApiDocumentBody_(),content=resource.body.content,last=content[content.length-1];
 if(!last||typeof last.endIndex!=="number")throw new Error("Could not determine the first tab's body range.");
 var range={startIndex:0,endIndex:last.endIndex};
 if(resource.tabId)range.tabId=resource.tabId;
 var properties=columns===1?[]:[];
 for(var i=0;i<columns;i++)if(columns>1)properties.push({paddingEnd:{magnitude:18,unit:"PT"}});
 var style={columnProperties:properties},fields="columnProperties";
 if(columns>1){style.columnSeparatorStyle="NONE";fields+=",columnSeparatorStyle";}
 Docs.Documents.batchUpdate({requests:[{updateSectionStyle:{
  range:range,sectionStyle:style,fields:fields
 }}]},resource.documentId);
 return columns+" page column"+(columns===1?"":"s")+" applied to all sections in the first document tab";
}
