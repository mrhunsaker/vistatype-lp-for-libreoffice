function vtTables_(){var a=[];vtWalk_(vtBody_(),function(e){if(e.getType()===DocumentApp.ElementType.TABLE)a.push(e.asTable());});return a;}
function vtBandTables_(scheme){var a=vtTables_();a.forEach(function(t){for(var r=0;r<t.getNumRows();r++){var row=t.getRow(r),bg=scheme==="none"?"#FFFFFF":scheme==="gray"?(r===0?"#BFBFBF":(r%2?"#D9D9D9":"#FFFFFF")):scheme==="contrast"?(r%2?VT_CONFIG.colors.yellow:"#000000"):(r%2?"#FFFFFF":VT_CONFIG.colors.yellow),fg=scheme==="contrast"?(r%2?"#000000":"#FFFF00"):null;for(var c=0;c<row.getNumCells();c++){var cell=row.getCell(c);cell.setBackgroundColor(bg);if(fg)cell.editAsText().setForegroundColor(fg);}}});return a.length;}
function vtCleanSimpleTableText_(){
 var body=vtBody_(),plans=[],skipped=0;
 for(var i=0;i<body.getNumChildren();i++){
  var tableElement=body.getChild(i);
  if(tableElement.getType()!==DocumentApp.ElementType.TABLE)continue;
  var table=tableElement.asTable(),rows=table.getNumRows(),columns=rows?table.getRow(0).getNumCells():0;
  if(!rows||!columns){skipped++;continue;}
  var cells=[],simple=true;
  for(var r=0;r<rows&&simple;r++){
   var row=table.getRow(r);
   if(row.getNumCells()!==columns){simple=false;break;}
   for(var c=0;c<columns;c++){
    var cell=row.getCell(c);
    for(var childIndex=0;childIndex<cell.getNumChildren();childIndex++){
     var child=cell.getChild(childIndex);
     if(child.getType()!==DocumentApp.ElementType.PARAGRAPH){simple=false;break;}
     for(var part=0;part<child.getNumChildren();part++){
      var item=child.getChild(part);
      if(item.getType()!==DocumentApp.ElementType.TEXT){simple=false;break;}
      var text=item.asText(),indices=text.getTextAttributeIndices();
      for(var k=0;k<indices.length;k++)if(text.getLinkUrl(indices[k])){simple=false;break;}
      if(!simple)break;
     }
     if(!simple)break;
    }
    if(!simple)break;
    var current=cell.getText();
    var normalized=current.replace(/[\\r\\n\\t]+/g," ").replace(/ {2,}/g," ").replace(/^ +| +$/g,"");
    if(normalized!==current)cells.push({cell:cell,text:normalized});
   }
  }
  if(simple&&cells.length)plans.push({cells:cells});
  else if(!simple)skipped++;
 }
 var changed=0;
 plans.forEach(function(plan){plan.cells.forEach(function(item){item.cell.setText(item.text);changed++;});});
 return changed+" cell(s) normalized in "+plans.length+" simple top-level table(s); "+skipped+" table(s) skipped";
}
function vtRemoveBlankLinesBeforeTables_(){
 var body=vtBody_(),removed=0;
 for(var i=body.getNumChildren()-1;i>=0;i--){
  var element=body.getChild(i);
  if(element.getType()!==DocumentApp.ElementType.TABLE)continue;
  for(var j=i-1;j>=0;j--){
   var previous=body.getChild(j);
   if(previous.getType()!==DocumentApp.ElementType.PARAGRAPH)break;
   if(previous.getText().replace(/[\s\u00A0]/g,"")!=="")break;
   body.removeChild(previous);removed++;
  }
 }
 return removed;
}
function vtFillEmptyCells_(){var a=vtTables_(),n=0;a.forEach(function(t){for(var r=0;r<t.getNumRows();r++){var row=t.getRow(r);for(var c=0;c<row.getNumCells();c++){var cell=row.getCell(c);if(cell.getText().replace(/[\s\u00A0]/g,"")===""){cell.setText(" ");n++;}}}});return n;}
function vtFormatTableHeaders_(){var a=vtTables_(),n=0;a.forEach(function(t){if(!t.getNumRows())return;var row=t.getRow(0);for(var c=0;c<row.getNumCells();c++){var cell=row.getCell(c);cell.setBackgroundColor(VT_CONFIG.colors.h3);cell.editAsText().setBold(true).setForegroundColor("#FFFFFF").setFontSize(16);}n++;});return n;}
function vtTablesToAccessibleText_(){
 var b=vtBody_(),sources=[],n=0;
 for(var i=0;i<b.getNumChildren();i++){
  var element=b.getChild(i);if(element.getType()!==DocumentApp.ElementType.TABLE)continue;
  var table=element.asTable(),rows=table.getNumRows();
  if(!rows)continue;
  var width=table.getRow(0).getNumCells();
  if(!width)continue;
  var rectangular=true;
  for(var r=1;r<rows;r++)if(table.getRow(r).getNumCells()!==width){rectangular=false;break;}
  if(!rectangular)continue;
  // Preflight every eligible table before replacing any table, so unsupported
  // embedded objects cannot cause a partially converted document.
  sources.push({body:b,table:table,index:i,matrix:vtTableTextMatrix_(table)});
 }
 for(var k=sources.length-1;k>=0;k--){
  var source=sources[k],matrix=source.matrix,headers=[];
  for(var h=0;h<matrix[0].length;h++)headers.push(matrix[0][h].trim()||("Column "+(h+1)));
  var lines=["Headers: "+headers.join("; ")];
  for(var r=1;r<matrix.length;r++){
   var parts=[];
   for(var c=0;c<headers.length;c++){var value=matrix[r][c].trim();parts.push(headers[c]+": "+(value||"(blank)"));}
   lines.push(parts.join("; "));
  }
  var inserted=[];
  try{
   for(var j=0;j<lines.length;j++){var paragraph=source.body.insertParagraph(source.index+j,lines[j]);inserted.push(paragraph);paragraph.setIndentStart(18).setSpacingAfter(6);}
   source.body.removeChild(source.table);n++;
  }catch(err){
   for(var q=inserted.length-1;q>=0;q--){try{source.body.removeChild(inserted[q]);}catch(ignore){}}
   throw err;
  }
 }
 return n;
}
function vtTransposeFirstTable_(){
 var source=vtFirstTopLevelTable_();if(!source)return "no top-level table found";
 var rows=source.table.getNumRows();
 if(!rows)return "table has no rows; transpose skipped";
 var columns=source.table.getRow(0).getNumCells();
 if(!columns)return "table has no columns; transpose skipped";
 for(var check=1;check<rows;check++)if(source.table.getRow(check).getNumCells()!==columns)return "table is not rectangular; transpose skipped";
 var matrix=vtTableTextMatrix_(source.table),transposed=[];
 for(var c=0;c<matrix[0].length;c++){var row=[];for(var r=0;r<matrix.length;r++)row.push(matrix[r][c]);transposed.push(row);}
 var replacement=null;
 try{replacement=source.body.insertTable(source.index,transposed);source.body.removeChild(source.table);}
 catch(err){if(replacement){try{source.body.removeChild(replacement);}catch(ignore){}}throw err;}
 return "one table transposed";
}

function vtFormatFirstColumnHeaders_(){var a=vtTables_(),n=0;a.forEach(function(t){for(var r=0;r<t.getNumRows();r++){var row=t.getRow(r);if(!row.getNumCells())continue;var cell=row.getCell(0);cell.setBackgroundColor(VT_CONFIG.colors.h2);cell.editAsText().setBold(true).setForegroundColor("#FFFFFF").setFontSize(16);}n++;});return n;}

function vtTableIntegrityReport_(){
 var a=vtTables_(),ragged=0,empty=0,nested=0,zero=0;
 a.forEach(function(t){
  var parent=t.getParent();
  if(parent&&parent.getType()===DocumentApp.ElementType.TABLE_CELL)nested++;
  var rows=t.getNumRows(),width=null;
  if(!rows){zero++;return;}
  for(var r=0;r<rows;r++){
   var row=t.getRow(r),cells=row.getNumCells();
   if(width===null)width=cells;else if(cells!==width)ragged++;
   if(!cells)zero++;
   for(var c=0;c<cells;c++){
    if(row.getCell(c).getText().replace(/[\s\u00A0]/g,"")==="")empty++;
   }
  }
 });
 return a.length+" tables checked; "+ragged+" ragged rows; "+empty+" empty cells; "+nested+" nested tables; "+zero+" empty rows or tables. No content changed.";
}

function vtFirstTopLevelTable_(){
 var b=vtBody_();
 for(var i=0;i<b.getNumChildren();i++)if(b.getChild(i).getType()===DocumentApp.ElementType.TABLE)return {body:b,table:b.getChild(i).asTable(),index:i};
 return null;
}
function vtTableCellUnsupportedContent_(cell){
 var unsupported=null;
 vtWalk_(cell,function(e){
  var type=e.getType();
  if(type===DocumentApp.ElementType.TABLE){unsupported="nested tables";return;}
  if(type===DocumentApp.ElementType.INLINE_IMAGE){unsupported="inline images";return;}
  if(type===DocumentApp.ElementType.INLINE_DRAWING){unsupported="inline drawings";return;}
  if(type===DocumentApp.ElementType.UNSUPPORTED){unsupported="unsupported embedded elements";return;}
  if(type===DocumentApp.ElementType.TEXT&&typeof e.getTextAttributeIndices==="function"){
   var indices=e.getTextAttributeIndices();
   for(var i=0;i<indices.length;i++)if(e.getLinkUrl(indices[i])){unsupported="hyperlinks";return;}
  }
  var allowed=[DocumentApp.ElementType.TABLE_CELL,DocumentApp.ElementType.PARAGRAPH,DocumentApp.ElementType.LIST_ITEM,DocumentApp.ElementType.TEXT];
  if(allowed.indexOf(type)<0)unsupported="unsupported embedded elements";
 });
 return unsupported;
}
function vtTableTextMatrix_(table){
 var rows=table.getNumRows(),cols=rows?table.getRow(0).getNumCells():0;
 if(!rows||!cols)throw new Error("Table is empty; no content changed.");
 var matrix=[];
 for(var r=0;r<rows;r++){
  var row=table.getRow(r);
  if(row.getNumCells()!==cols)throw new Error("ragged table structures are not supported; no content changed. Merged-cell structure may not be exposed reliably by DocumentApp.");
  var values=[];
  for(var c=0;c<cols;c++){
   var cell=row.getCell(c),unsupported=vtTableCellUnsupportedContent_(cell);
   if(unsupported)throw new Error("Tables containing "+unsupported+" are not supported by this text-only conversion; no content changed.");
   values.push(cell.getText().replace(/\r+$/g,""));
  }
  matrix.push(values);
 }
 return matrix;
}
function vtTableToColumnText_(){
 var source=vtFirstTopLevelTable_();if(!source)return "no top-level table found";
 var matrix=vtTableTextMatrix_(source.table),lines=[];
 for(var r=0;r<matrix.length;r++)for(var c=0;c<matrix[r].length;c++)lines.push(matrix[r][c]);
 var count=vtReplaceFirstTableWithParagraphs_(source,lines);
 return count+" cell paragraphs created; empty cells retained";
}
function vtReflowTable_(requestedColumns){
 if(requestedColumns!==2&&requestedColumns!==3)throw new Error("Only two- or three-column reflow is supported.");
 var source=vtFirstTopLevelTable_();if(!source)return "no top-level table found";
 var matrix=vtTableTextMatrix_(source.table),values=[];
 matrix.forEach(function(row){row.forEach(function(value){values.push(value);});});
 var rowCount=Math.ceil(values.length/requestedColumns),reflow=[];
 for(var r=0;r<rowCount;r++){var row=[];for(var c=0;c<requestedColumns;c++){var index=r*requestedColumns+c;row.push(index<values.length?values[index]:"");}reflow.push(row);}
 var replacement=null;
 try{
  replacement=source.body.insertTable(source.index,reflow);
  source.body.removeChild(source.table);
 }catch(err){
  if(replacement){try{source.body.removeChild(replacement);}catch(ignore){}}
  throw err;
 }
 return "table reflowed to "+requestedColumns+" columns; "+values.length+" text cells retained";
}

function vtReplaceFirstTableWithParagraphs_(source,lines){
 var inserted=[];
 try{
  for(var i=0;i<lines.length;i++){var paragraph=source.body.insertParagraph(source.index+i,lines[i]);inserted.push(paragraph);paragraph.setSpacingAfter(6);}
  source.body.removeChild(source.table);
 }catch(err){
  for(var j=inserted.length-1;j>=0;j--){try{source.body.removeChild(inserted[j]);}catch(ignore){}}
  throw err;
 }
 return inserted.length;
}
function vtTableRowsToText_(){
 var source=vtFirstTopLevelTable_();if(!source)return "no top-level table found";
 var matrix=vtTableTextMatrix_(source.table),lines=[];
 matrix.forEach(function(row){
  var parts=row.map(function(value){return value.trim();}).filter(function(value){return value.length>0;});
  if(parts.length)lines.push(parts.join(" — "));
 });
 if(!lines.length)return "table contains no nonempty rows; no content changed";
 var n=vtReplaceFirstTableWithParagraphs_(source,lines);
 return n+" row paragraphs created; empty cells omitted";
}
function vtTableHeaderRowsToText_(){
 var source=vtFirstTopLevelTable_();if(!source)return "no top-level table found";
 var matrix=vtTableTextMatrix_(source.table);
 if(matrix.length<2)throw new Error("A header row and at least one data row are required; no content changed.");
 var headers=matrix[0].map(function(value,index){return value.trim()||("Column "+(index+1));}),lines=[];
 for(var r=1;r<matrix.length;r++){
  for(var c=0;c<headers.length;c++){
   var value=matrix[r][c].trim();
   lines.push(c===0?headers[c]+": "+(value||"(blank)"):headers[c]+": "+(value||"(blank)"));
  }
 }
 var n=vtReplaceFirstTableWithParagraphs_(source,lines);
 return n+" header-labeled cell paragraphs created; empty cells identified";
}
