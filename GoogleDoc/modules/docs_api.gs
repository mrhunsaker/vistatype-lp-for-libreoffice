// Advanced Google Docs API helpers. The add-on keeps the documents.currentonly scope
// and targets the first document tab returned by the Docs API.
function vtDocsApiDocumentBody_(){
 if(typeof Docs==="undefined"||!Docs.Documents||typeof Docs.Documents.get!=="function"||typeof Docs.Documents.batchUpdate!=="function"){
  throw new Error("The Advanced Google Docs service is unavailable. Enable the Docs API service in this Apps Script project.");
 }
 var document=DocumentApp.getActiveDocument();
 if(!document||!document.getId())throw new Error("Open a Google Doc first.");
 var resource=Docs.Documents.get(document.getId(),{includeTabsContent:true}),tabId=null,body=null,documentTab=null;
 if(resource.tabs&&resource.tabs.length){
  var tab=resource.tabs[0];
  tabId=tab.tabProperties?tab.tabProperties.tabId:null;
  documentTab=tab.documentTab||null;body=documentTab?documentTab.body:null;
 }else{body=resource.body||null;documentTab={body:body,documentStyle:resource.documentStyle||null};}
 if(!body||!body.content||!body.content.length)throw new Error("The first document tab has no readable body content.");
 return {documentId:document.getId(),tabId:tabId,body:body,documentTab:documentTab};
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
 var properties=[];
 for(var i=0;i<columns;i++)if(columns>1)properties.push({paddingEnd:{magnitude:18,unit:"PT"}});
 var style={columnProperties:properties},fields="columnProperties";
 if(columns>1){style.columnSeparatorStyle="NONE";fields+=",columnSeparatorStyle";}
 Docs.Documents.batchUpdate({requests:[{updateSectionStyle:{
  range:range,sectionStyle:style,fields:fields
 }}]},resource.documentId);
 return columns+" page column"+(columns===1?"":"s")+" applied to all sections in the first document tab";
}

function vtSetPagePreset_(key){
 var presets={
  letter1:{label:"US Letter with 1-inch margins",width:8.5,height:11,margin:1},
  letter075:{label:"US Letter with 0.75-inch margins",width:8.5,height:11,margin:0.75},
  letterHalf:{label:"US Letter with 0.5-inch margins",width:8.5,height:11,margin:0.5},
  letterLandscape:{label:"US Letter landscape with 0.75-inch margins",width:11,height:8.5,margin:0.75},
  ipad11Portrait:{label:"iPad 11-inch portrait",width:6.21,height:8.94,margin:0.2},
  ipad11Landscape:{label:"iPad 11-inch landscape",width:8.94,height:6.21,margin:0.2}
 };
 var preset=presets[key];
 if(!preset)throw new Error("Unknown page preset.");
 var resource=vtDocsApiDocumentBody_(),format=resource.documentTab&&resource.documentTab.documentStyle&&resource.documentTab.documentStyle.documentFormat;
 if(format&&format.documentMode==="PAGELESS")throw new Error("Switch the document to Pages mode before applying a page-size preset.");
 var pt=function(inches){return {magnitude:inches*72,unit:"PT"};};
 var style={
  pageSize:{width:pt(preset.width),height:pt(preset.height)},
  marginTop:pt(preset.margin),marginBottom:pt(preset.margin),
  marginLeft:pt(preset.margin),marginRight:pt(preset.margin)
 };
 var update={documentStyle:style,fields:"pageSize,marginTop,marginBottom,marginLeft,marginRight"};
 if(resource.tabId)update.tabId=resource.tabId;
 Docs.Documents.batchUpdate({requests:[{updateDocumentStyle:update}]},resource.documentId);
 return preset.label+" applied to the first document tab";
}
