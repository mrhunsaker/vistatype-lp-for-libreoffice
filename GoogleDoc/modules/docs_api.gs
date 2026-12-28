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
 return {documentId:document.getId(),tabId:tabId,body:body,documentTab:documentTab,headers:(documentTab&&documentTab.headers)||resource.headers||{},footers:(documentTab&&documentTab.footers)||resource.footers||{}};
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
function vtDocsApiIsPageless_(resource){
 var style=resource&&resource.documentTab&&resource.documentTab.documentStyle;
 return !!(style&&style.documentFormat&&style.documentFormat.documentMode==="PAGELESS");
}
function vtSetPageColumns_(columns){
 if(columns!==1&&columns!==2&&columns!==3)throw new Error("Choose one, two, or three page columns.");
 var resource=vtDocsApiDocumentBody_();
 if(vtDocsApiIsPageless_(resource))throw new Error("Switch the document to Pages mode before applying page columns.");
 var content=resource.body.content,last=content[content.length-1];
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
  ipadMiniPortrait:{label:"iPad mini portrait",width:4.64,height:7.10,margin:0.2},
  ipadMiniLandscape:{label:"iPad mini landscape",width:7.10,height:4.64,margin:0.2},
  ipad11Portrait:{label:"iPad 11-inch portrait",width:6.21,height:8.94,margin:0.2},
  ipad11Landscape:{label:"iPad 11-inch landscape",width:8.94,height:6.21,margin:0.2},
  ipadPro11Portrait:{label:"iPad Pro 11-inch portrait",width:6.32,height:9.17,margin:0.2},
  ipadPro11Landscape:{label:"iPad Pro 11-inch landscape",width:9.17,height:6.32,margin:0.2},
  ipadAir13Portrait:{label:"iPad Air 13-inch portrait",width:7.76,height:10.35,margin:0.2},
  ipadAir13Landscape:{label:"iPad Air 13-inch landscape",width:10.35,height:7.76,margin:0.2},
  ipadPro13Portrait:{label:"iPad Pro 13-inch portrait",width:7.82,height:10.42,margin:0.2},
  ipadPro13Landscape:{label:"iPad Pro 13-inch landscape",width:10.42,height:7.82,margin:0.2},
  tablet97Portrait:{label:"9.7-inch tablet portrait",width:5.82,height:7.76,margin:0.2},
  tablet97Landscape:{label:"9.7-inch tablet landscape",width:7.76,height:5.82,margin:0.2},
  tablet101Portrait:{label:"10.1-inch tablet portrait",width:5.33,height:8.52,margin:0.2},
  tablet101Landscape:{label:"10.1-inch tablet landscape",width:8.52,height:5.33,margin:0.2},
  tablet102Portrait:{label:"10.2-inch tablet portrait",width:6.14,height:8.18,margin:0.2},
  tablet102Landscape:{label:"10.2-inch tablet landscape",width:8.18,height:6.14,margin:0.2},
  tablet105Portrait:{label:"10.5-inch tablet portrait",width:6.32,height:8.42,margin:0.2},
  tablet105Landscape:{label:"10.5-inch tablet landscape",width:8.42,height:6.32,margin:0.2},
  tablet11Portrait:{label:"11-inch tablet portrait",width:6.30,height:9.01,margin:0.2},
  tablet11Landscape:{label:"11-inch tablet landscape",width:9.01,height:6.30,margin:0.2}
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


function vtAppendHeaderFooterText_(kind,text){
 if(kind!=="header"&&kind!=="footer")throw new Error("Choose header or footer.");
 text=String(text||"").trim();
 if(!text)throw new Error("Enter the text to add to the "+kind+".");
 var resource=vtDocsApiDocumentBody_(),style=resource.documentTab&&resource.documentTab.documentStyle||{},segmentId=kind==="header"?style.defaultHeaderId:style.defaultFooterId;
 if(vtDocsApiIsPageless_(resource))throw new Error("Switch the document to Pages mode before adding a header or footer.");
 if(!segmentId){
  var createRequest=kind==="header"?{createHeader:{type:"DEFAULT"}}:{createFooter:{type:"DEFAULT"}};
  var created=Docs.Documents.batchUpdate({requests:[createRequest]},resource.documentId);
  var reply=created&&created.replies&&created.replies[0];
  segmentId=reply&&reply[kind==="header"?"createHeader":"createFooter"]&&reply[kind==="header"?"createHeader":"createFooter"][kind==="header"?"headerId":"footerId"];
  if(!segmentId)throw new Error("Google Docs did not return the new "+kind+" segment ID.");
 }
 var end={segmentId:segmentId};
 if(resource.tabId)end.tabId=resource.tabId;
 Docs.Documents.batchUpdate({requests:[{insertText:{endOfSegmentLocation:end,text:text+"\n"}}]},resource.documentId);
 return "text appended to the document "+kind;
}

function vtProtectHeadingPagination_(){
 var resource=vtDocsApiDocumentBody_(),requests=[];
 function scan(elements){
  (elements||[]).forEach(function(element){
   if(element.paragraph){
    var style=element.paragraph.paragraphStyle||{},type=style.namedStyleType||"";
    if(type==="TITLE"||type==="SUBTITLE"||/^HEADING_[1-6]$/.test(type)){
     var range={startIndex:element.startIndex,endIndex:element.endIndex};
     if(resource.tabId)range.tabId=resource.tabId;
     requests.push({updateParagraphStyle:{
      range:range,
      paragraphStyle:{keepWithNext:true,keepLinesTogether:true},
      fields:"keepWithNext,keepLinesTogether"
     }});
    }
   }else if(element.table){
    (element.table.tableRows||[]).forEach(function(row){
     (row.tableCells||[]).forEach(function(cell){scan(cell.content||[]);});
    });
   }
  });
 }
 scan(resource.body.content);
 if(!requests.length)return "no title or heading paragraphs found in the first document tab";
 Docs.Documents.batchUpdate({requests:requests},resource.documentId);
 return requests.length+" title/heading paragraph(s) set to keep with next and keep lines together";
}

function vtDeleteAllHeadersFooters_(){
 var resource=vtDocsApiDocumentBody_(),headers=resource.headers||{},footers=resource.footers||{},requests=[];
 Object.keys(headers).forEach(function(id){requests.push({deleteHeader:{headerId:id}});});
 Object.keys(footers).forEach(function(id){requests.push({deleteFooter:{footerId:id}});});
 if(!requests.length)return "no headers or footers to remove";
 Docs.Documents.batchUpdate({requests:requests},resource.documentId);
 return "removed "+Object.keys(headers).length+" header(s) and "+Object.keys(footers).length+" footer(s) from the first document tab";
}

function vtAppendSectionHeaderFooterText_(kind,sectionNumber,text){
 if(kind!=="header"&&kind!=="footer")throw new Error("Choose header or footer.");
 text=String(text||"").trim();
 if(!text)throw new Error("Enter the text to add to the section "+kind+".");
 sectionNumber=Number(sectionNumber);
 if(!isFinite(sectionNumber)||sectionNumber<1||Math.floor(sectionNumber)!==sectionNumber)throw new Error("Enter a whole section number starting at 1.");
 var resource=vtDocsApiDocumentBody_();
 if(vtDocsApiIsPageless_(resource))throw new Error("Switch the document to Pages mode before adding section headers or footers.");
 var breaks=[];
 for(var i=0;i<resource.body.content.length;i++){
  var element=resource.body.content[i];
  if(element.sectionBreak)breaks.push(element);
 }
 if(sectionNumber>breaks.length)throw new Error("This document has "+breaks.length+" section(s); enter a section number from 1 to "+breaks.length+".");
 var style,sectionBreakLocation=null;
 if(sectionNumber===1){
  style=resource.documentTab&&resource.documentTab.documentStyle||resource.documentStyle||{};
 }else{
  var sectionBreak=breaks[sectionNumber-1];
  style=sectionBreak.sectionBreak.sectionStyle||{};
  sectionBreakLocation={index:sectionBreak.startIndex};
  if(resource.tabId)sectionBreakLocation.tabId=resource.tabId;
 }
 var styleKey=kind==="header"?"defaultHeaderId":"defaultFooterId";
 var segmentId=style[styleKey];
 if(!segmentId){
  var createRequest={type:"DEFAULT"};
  if(sectionBreakLocation)createRequest.sectionBreakLocation=sectionBreakLocation;
  var request=kind==="header"?{createHeader:createRequest}:{createFooter:createRequest};
  var created=Docs.Documents.batchUpdate({requests:[request]},resource.documentId);
  var reply=created&&created.replies&&created.replies[0];
  var resultKey=kind==="header"?"createHeader":"createFooter";
  var idKey=kind==="header"?"headerId":"footerId";
  segmentId=reply&&reply[resultKey]&&reply[resultKey][idKey];
  if(!segmentId)throw new Error("Google Docs did not return the new section "+kind+" segment ID.");
 }
 var end={segmentId:segmentId};
 if(resource.tabId)end.tabId=resource.tabId;
 Docs.Documents.batchUpdate({requests:[{insertText:{endOfSegmentLocation:end,text:text+"\n"}}]},resource.documentId);
 return "text appended to section "+sectionNumber+" "+kind;
}

function vtInsertSectionBreak_(sectionType){
 if(sectionType!=="NEXT_PAGE"&&sectionType!=="CONTINUOUS")throw new Error("Choose a next-page or continuous section break.");
 var resource=vtDocsApiDocumentBody_(),end={};
 if(vtDocsApiIsPageless_(resource))throw new Error("Switch the document to Pages mode before inserting a section break.");
 if(resource.tabId)end.tabId=resource.tabId;
 Docs.Documents.batchUpdate({requests:[{insertSectionBreak:{endOfSegmentLocation:end,sectionType:sectionType}}]},resource.documentId);
 return (sectionType==="NEXT_PAGE"?"next-page":"continuous")+" section break appended to the first document tab";
}
function vtFirstTableData_(){
 var resource=vtDocsApiDocumentBody_();
 for(var i=0;i<resource.body.content.length;i++){
  var element=resource.body.content[i];
  if(element.table&&typeof element.startIndex==="number"){
   return {documentId:resource.documentId,tabId:resource.tabId,startIndex:element.startIndex,table:element.table,documentTab:resource.documentTab};
  }
 }
 return null;
}
function vtTableLogicalColumnCount_(row){
 var cells=row&&row.tableCells||[],count=0;
 for(var i=0;i<cells.length;i++)count+=Math.max(1,Number(cells[i].tableCellStyle&&cells[i].tableCellStyle.columnSpan)||1);
 return count;
}
function vtTableCellStyleRequest_(table,rowIndex,columnCount,style,fields){
 var tableStart={index:table.startIndex};
 if(table.tabId)tableStart.tabId=table.tabId;
 return {updateTableCellStyle:{
  tableRange:{tableCellLocation:{tableStartLocation:tableStart,rowIndex:rowIndex,columnIndex:0},rowSpan:1,columnSpan:columnCount},
  tableCellStyle:style,fields:fields
 }};
}
function vtFormatFirstTableHeaderApi_(){
 var data=vtFirstTableData_();
 if(!data)return "no top-level table found in the first document tab";
 var rows=data.table.tableRows||[];
 if(!rows.length)return "the first table has no rows";
 var cells=rows[0].tableCells||[];
 if(!cells.length)return "the first table header row has no cells";
 var requests=[vtTableCellStyleRequest_(data,0,vtTableLogicalColumnCount_(rows[0]),{
  backgroundColor:{color:{rgbColor:{red:0.25,green:0.20,blue:0.38}}},
  paddingTop:{magnitude:6,unit:"PT"},paddingBottom:{magnitude:6,unit:"PT"},
  paddingLeft:{magnitude:6,unit:"PT"},paddingRight:{magnitude:6,unit:"PT"},
  contentAlignment:"MIDDLE"
 },"backgroundColor,paddingTop,paddingBottom,paddingLeft,paddingRight,contentAlignment")];
 for(var i=0;i<cells.length;i++){
  var content=cells[i].content||[];
  for(var j=0;j<content.length;j++){
   var part=content[j];
   if(typeof part.startIndex==="number"&&typeof part.endIndex==="number"&&part.endIndex>part.startIndex){
    var range={startIndex:part.startIndex,endIndex:part.endIndex};
    if(data.tabId)range.tabId=data.tabId;
    requests.push({updateTextStyle:{range:range,textStyle:{bold:true,foregroundColor:{color:{rgbColor:{red:1,green:1,blue:1}}}},fields:"bold,foregroundColor"}});
   }
  }
 }
 Docs.Documents.batchUpdate({requests:requests},data.documentId);
 return "first table header row styled with high-contrast fill, white bold text, and cell padding";
}
function vtBandFirstTableRowsApi_(){
 var data=vtFirstTableData_();
 if(!data)return "no top-level table found in the first document tab";
 var rows=data.table.tableRows||[];
 if(!rows.length)return "the first table has no rows";
 var requests=[];
 for(var i=0;i<rows.length;i++){
  var cells=rows[i].tableCells||[];
  if(!cells.length)continue;
  var rgb=i===0?{red:0.25,green:0.20,blue:0.38}:(i%2===1?{red:1,green:0.95,blue:0.80}:{red:1,green:1,blue:1});
  requests.push(vtTableCellStyleRequest_(data,i,vtTableLogicalColumnCount_(rows[i]),{
   backgroundColor:{color:{rgbColor:rgb}},
   paddingTop:{magnitude:4,unit:"PT"},paddingBottom:{magnitude:4,unit:"PT"},
   paddingLeft:{magnitude:5,unit:"PT"},paddingRight:{magnitude:5,unit:"PT"}
  },"backgroundColor,paddingTop,paddingBottom,paddingLeft,paddingRight"));
 }
 if(!requests.length)return "the first table has no formatable rows";
 Docs.Documents.batchUpdate({requests:requests},data.documentId);
 return rows.length+" table row(s) banded using Docs API cell styling";
}


function vtDistributeFirstTableColumnsEvenly_(){
 var data=vtFirstTableData_();
 if(!data)return "no top-level table found in the first document tab";
 var count=Number(data.table.columns)||0,rows=data.table.tableRows||[];
 if(!count)for(var i=0;i<rows.length;i++)count=Math.max(count,vtTableLogicalColumnCount_(rows[i]));
 if(!count)return "the first table has no columns";
 var indices=[];
 for(var column=0;column<count;column++)indices.push(column);
 var location={index:data.startIndex};
 if(data.tabId)location.tabId=data.tabId;
 Docs.Documents.batchUpdate({requests:[{updateTableColumnProperties:{
  tableStartLocation:location,columnIndices:indices,
  tableColumnProperties:{widthType:"EVENLY_DISTRIBUTED"},fields:"widthType"
 }}]},data.documentId);
 return count+" first-table column(s) set to evenly distributed widths";
}

function vtSetFirstTableBorderWidth_(width){
 width=Number(width);
 if(!isFinite(width)||width<0.5||width>3)throw new Error("Enter a table border width from 0.5 through 3 pt.");
 var data=vtFirstTableData_();
 if(!data)return "no top-level table found in the first document tab";
 var location={index:data.startIndex};
 if(data.tabId)location.tabId=data.tabId;
 var border={
  color:{color:{rgbColor:{red:0,green:0,blue:0}}},
  width:{magnitude:width,unit:"PT"},
  dashStyle:"SOLID"
 };
 Docs.Documents.batchUpdate({requests:[{updateTableCellStyle:{
  tableStartLocation:location,
  tableCellStyle:{borderRight:border,borderLeft:border,borderBottom:border,borderTop:border},
  fields:"borderRight,borderLeft,borderBottom,borderTop"
 }}]},data.documentId);
 return "first table cell borders set to "+width+" pt solid black";
}

function vtSetAllTableBorderWidths_(width){
 width=Number(width);
 if(!isFinite(width)||width<0.5||width>3)throw new Error("Enter a table border width from 0.5 through 3 pt.");
 var resource=vtDocsApiDocumentBody_(),requests=[],count=0;
 var border={
  color:{color:{rgbColor:{red:0,green:0,blue:0}}},
  width:{magnitude:width,unit:"PT"},
  dashStyle:"SOLID"
 };
 (resource.body.content||[]).forEach(function(element){
  if(!element.table||typeof element.startIndex!=="number")return;
  var location={index:element.startIndex};
  if(resource.tabId)location.tabId=resource.tabId;
  requests.push({updateTableCellStyle:{
   tableStartLocation:location,
   tableCellStyle:{borderRight:border,borderLeft:border,borderBottom:border,borderTop:border},
   fields:"borderRight,borderLeft,borderBottom,borderTop"
  }});
  count++;
 });
 if(!count)return "no top-level tables found in the first document tab";
 Docs.Documents.batchUpdate({requests:requests},resource.documentId);
 return count+" top-level table(s) set to "+width+" pt solid black borders";
}

function vtSetFirstTableRowsPreventOverflow_(enabled){
 if(typeof enabled!=="boolean")throw new Error("Row pagination setting must be true or false.");
 var data=vtFirstTableData_();
 if(!data)return "no top-level table found in the first document tab";
 if(vtDocsApiIsPageless_({documentTab:data.documentTab}))throw new Error("Switch the document to Pages mode before changing table row pagination.");
 var rows=data.table.tableRows||[];
 if(!rows.length)return "the first table has no rows";
 var indices=[];
 for(var i=0;i<rows.length;i++)indices.push(i);
 var location={index:data.startIndex};
 if(data.tabId)location.tabId=data.tabId;
 Docs.Documents.batchUpdate({requests:[{updateTableRowStyle:{
  tableStartLocation:location,rowIndices:indices,
  tableRowStyle:{preventOverflow:enabled},fields:"preventOverflow"
 }}]},data.documentId);
 return enabled?"first-table rows will not split across page or column boundaries":"first-table rows may split across page or column boundaries";
}
