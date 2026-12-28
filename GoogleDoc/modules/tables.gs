function vtTables_(){var a=[];vtWalk_(vtBody_(),function(e){if(e.getType()===DocumentApp.ElementType.TABLE)a.push(e.asTable());});return a;}
function vtBandTables_(scheme){var a=vtTables_();a.forEach(function(t){for(var r=0;r<t.getNumRows();r++){var row=t.getRow(r),bg=scheme==="gray"?(r===0?"#BFBFBF":(r%2?"#D9D9D9":"#FFFFFF")):scheme==="contrast"?(r%2?VT_CONFIG.colors.yellow:"#000000"):(r%2?"#FFFFFF":VT_CONFIG.colors.yellow),fg=scheme==="contrast"?(r%2?"#000000":"#FFFF00"):null;for(var c=0;c<row.getNumCells();c++){var cell=row.getCell(c);cell.setBackgroundColor(bg);if(fg)cell.editAsText().setForegroundColor(fg);}}});return a.length;}
function vtFillEmptyCells_(){var a=vtTables_(),n=0;a.forEach(function(t){for(var r=0;r<t.getNumRows();r++){var row=t.getRow(r);for(var c=0;c<row.getNumCells();c++){var cell=row.getCell(c);if(cell.getText().replace(/[\s\u00A0]/g,"")===""){cell.setText(" ");n++;}}}});return n;}
function vtFormatTableHeaders_(){var a=vtTables_(),n=0;a.forEach(function(t){if(!t.getNumRows())return;var row=t.getRow(0);for(var c=0;c<row.getNumCells();c++){var cell=row.getCell(c);cell.setBackgroundColor(VT_CONFIG.colors.h3);cell.editAsText().setBold(true).setForegroundColor("#FFFFFF").setFontSize(16);}n++;});return n;}
function vtTablesToAccessibleText_(){var b=vtBody_(),a=[];for(var i=0;i<b.getNumChildren();i++)if(b.getChild(i).getType()===DocumentApp.ElementType.TABLE)a.push(b.getChild(i).asTable());var n=0;for(var k=a.length-1;k>=0;k--){var t=a[k],rows=t.getNumRows(),parent=t.getParent(),idx=parent.getChildIndex(t);if(!rows)continue;var cols=t.getRow(0).getNumCells();if(!cols)continue;var rectangular=true;for(var r=1;r<rows;r++)if(t.getRow(r).getNumCells()!==cols){rectangular=false;break;}if(!rectangular)continue;var headers=[];for(var h=0;h<cols;h++){var label=t.getRow(0).getCell(h).getText().trim();headers.push(label||("Column "+(h+1)));}var lines=["Headers: "+headers.join("; ")];for(var r=1;r<rows;r++){var row=t.getRow(r),parts=[];for(var c=0;c<cols;c++){var v=row.getCell(c).getText().trim();parts.push(headers[c]+": "+(v||"(blank)"));}lines.push(parts.join("; "));}lines.forEach(function(line,j){parent.insertParagraph(idx+j,line).setIndentStart(18).setSpacingAfter(6);});parent.removeChild(t);n++;}return n;}
function vtTransposeFirstTable_(){var b=vtBody_(),t=null;for(var i=0;i<b.getNumChildren();i++)if(b.getChild(i).getType()===DocumentApp.ElementType.TABLE){t=b.getChild(i).asTable();break;}if(!t)return "no top-level table found";var nr=t.getNumRows();if(!nr)return "table has no rows; transpose skipped";var nc=t.getRow(0).getNumCells();if(!nc)return "table has no columns; transpose skipped";var m=[];for(var check=1;check<nr;check++)if(t.getRow(check).getNumCells()!==nc)return "table is not rectangular; transpose skipped";for(var c=0;c<nc;c++){m[c]=[];for(var r=0;r<nr;r++)m[c][r]=t.getRow(r).getCell(c).getText();}var p=t.getParent(),idx=p.getChildIndex(t);p.insertTable(idx,m);p.removeChild(t);return "one table transposed";}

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
function vtTableTextMatrix_(table){
 var rows=table.getNumRows(),cols=rows?table.getRow(0).getNumCells():0;
 if(!rows||!cols)throw new Error("Table is empty; no content changed.");
 var matrix=[];
 for(var r=0;r<rows;r++){
  var row=table.getRow(r);
  if(row.getNumCells()!==cols)throw new Error("Merged or ragged tables are not supported; no content changed.");
  var values=[];
  for(var c=0;c<cols;c++){
   var cell=row.getCell(c),unsupported=false;
   vtWalk_(cell,function(e){var type=e.getType();if(type===DocumentApp.ElementType.TABLE||type===DocumentApp.ElementType.INLINE_IMAGE||type===DocumentApp.ElementType.INLINE_DRAWING)unsupported=true;});
   if(unsupported)throw new Error("Tables containing nested tables, images, or drawings are not supported by this text-only conversion; no content changed.");
   values.push(cell.getText().replace(/\\r+$/g,""));
  }
  matrix.push(values);
 }
 return matrix;
}
function vtTableToColumnText_(){
 var source=vtFirstTopLevelTable_();if(!source)return "no top-level table found";
 var matrix=vtTableTextMatrix_(source.table),lines=[];
 for(var r=0;r<matrix.length;r++)for(var c=0;c<matrix[r].length;c++)lines.push(matrix[r][c]);
 for(var i=0;i<lines.length;i++)source.body.insertParagraph(source.index+i,lines[i]).setSpacingAfter(6);
 source.body.removeChild(source.table);
 return lines.length+" cell paragraphs created; empty cells retained";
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
  for(var i=0;i<lines.length;i++)inserted.push(source.body.insertParagraph(source.index+i,lines[i]).setSpacingAfter(6));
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
