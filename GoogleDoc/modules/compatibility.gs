function vtCompatibilityReport_(){
 var d=DocumentApp.getActiveDocument(),b=d.getBody();
 var s={paragraphs:0,lists:0,tables:0,nestedTables:0,raggedTables:0,images:0,imagesWithoutAlt:0,inlineDrawings:0,unsupported:0,textElements:0};
 vtWalk_(b,function(e){
  var t=e.getType();
  if(t===DocumentApp.ElementType.PARAGRAPH)s.paragraphs++;
  else if(t===DocumentApp.ElementType.LIST_ITEM)s.lists++;
  else if(t===DocumentApp.ElementType.TABLE){
   s.tables++;
   var parent=e.getParent();
   if(parent&&parent.getType()===DocumentApp.ElementType.TABLE_CELL)s.nestedTables++;
   var rows=e.asTable(),width=null;
   for(var r=0;r<rows.getNumRows();r++){
    var cells=rows.getRow(r).getNumCells();
    if(width===null)width=cells;else if(cells!==width){s.raggedTables++;break;}
   }
  }else if(t===DocumentApp.ElementType.INLINE_IMAGE){
   s.images++;
   var alt=e.asInlineImage().getAltDescription();
   if(!alt||!String(alt).trim())s.imagesWithoutAlt++;
  }else if(t===DocumentApp.ElementType.INLINE_DRAWING)s.inlineDrawings++;
  else if(t===DocumentApp.ElementType.UNSUPPORTED)s.unsupported++;
  else if(t===DocumentApp.ElementType.TEXT)s.textElements++;
 });
 var header=d.getHeader(),footer=d.getFooter(),footnotes=d.getFootnotes();
 return s.paragraphs+" paragraphs, "+s.lists+" list items, "+s.tables+" tables ("+s.nestedTables+" nested; "+s.raggedTables+" ragged), "+
  s.images+" inline images ("+s.imagesWithoutAlt+" without alt descriptions), "+s.inlineDrawings+" inline drawings, "+footnotes.length+" footnotes, "+s.unsupported+" unsupported elements, "+s.textElements+" text elements; "+
  (header?1:0)+" header section(s), "+(footer?1:0)+" footer section(s). "+
  "DocumentApp does not expose reliable pagination, floating drawings, text boxes, or print-page mapping; inspect these manually.";
}
