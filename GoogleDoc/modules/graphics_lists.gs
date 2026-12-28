function vtResizeImages_(){var n=0,max=468;vtWalk_(vtBody_(),function(e){if(e.getType()!==DocumentApp.ElementType.INLINE_IMAGE)return;var x=e.asInlineImage(),w=x.getWidth(),h=x.getHeight();if(w>max&&w>0){var ratio=max/w;x.setWidth(max).setHeight(Math.round(h*ratio));n++;}});return n;}
function vtCaptionImages_(){var parents=[],groups=[];vtWalk_(vtBody_(),function(e){if(e.getType()!==DocumentApp.ElementType.INLINE_IMAGE)return;var x=e.asInlineImage(),d=x.getAltDescription(),p=x.getParent(),parent=p&&p.getParent();if(!d||!d.trim()||!p||p.getType()!==DocumentApp.ElementType.PARAGRAPH||!parent)return;var index=parent.getChildIndex(p),g=null;for(var i=0;i<groups.length;i++)if(groups[i].parent===parent&&groups[i].index===index){g=groups[i];break;}if(!g){g={parent:parent,index:index,texts:[]};groups.push(g);if(parents.indexOf(parent)<0)parents.push(parent);}g.texts.push(d.trim());});var n=0;parents.forEach(function(parent){var own=groups.filter(function(g){return g.parent===parent;});own.sort(function(a,b){return b.index-a.index;});own.forEach(function(g){var existing=0;while(existing<g.texts.length&&g.index+1+existing<parent.getNumChildren()){var next=parent.getChild(g.index+1+existing);if(next.getType()!==DocumentApp.ElementType.PARAGRAPH||next.asParagraph().getText().trim()!==g.texts[existing])break;existing++;}for(var j=g.texts.length-1;j>=existing;j--){var p=parent.insertParagraph(g.index+1+existing,g.texts[j]);vtMarkCaption_(p);n++;}});});return n;}
function vtRoman_(n){var vals=[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]],out="";for(var i=0;i<vals.length;i++)while(n>=vals[i][0]){out+=vals[i][1];n-=vals[i][0];}return out;}
function vtAlpha_(n){var out="";while(n>0){n--;out=String.fromCharCode(65+(n%26))+out;n=Math.floor(n/26);}return out;}
function vtListsToText_(){
 var b=vtBody_(),items=[],counters={},lastLevels={};
 for(var i=0;i<b.getNumChildren();i++){
  var e=b.getChild(i);if(e.getType()!==DocumentApp.ElementType.LIST_ITEM)continue;
  var x=e.asListItem(),level=typeof x.getNestingLevel==="function"?x.getNestingLevel():(typeof x.getIndentStart==="function"?Math.max(0,Math.round(x.getIndentStart()/18)-1):0);
  var listId=typeof x.getListId==="function"?String(x.getListId()):"default",glyph=typeof x.getGlyphType==="function"?String(x.getGlyphType()).toUpperCase().split(".").pop():"BULLET";
  var key=listId+":"+level,prefix="";
  if(glyph==="NUMBER"||glyph==="LATIN_UPPER"||glyph==="LATIN_LOWER"||glyph==="ROMAN_UPPER"||glyph==="ROMAN_LOWER"){
   if(counters[key]===undefined)counters[key]=0;counters[key]++;
   var value=counters[key],label=glyph==="NUMBER"?String(value):glyph==="LATIN_UPPER"?vtAlpha_(value):glyph==="LATIN_LOWER"?vtAlpha_(value).toLowerCase():glyph==="ROMAN_LOWER"?vtRoman_(value).toLowerCase():vtRoman_(value);
   prefix=label+". ";
  }else{prefix=glyph==="HOLLOW_BULLET"?"◦ ":glyph==="SQUARE_BULLET"?"▪ ":"• ";}
  for(var prior in lastLevels)if(prior.indexOf(listId+":")===0&&Number(prior.split(":")[1])>level)delete counters[prior];
  lastLevels[listId+":"+level]=true;
  var indent=typeof x.getIndentStart==="function"?x.getIndentStart():18;if(indent===null||!isFinite(indent))indent=18;
  var first=typeof x.getIndentFirstLine==="function"?x.getIndentFirstLine():indent-18;if(first===null||!isFinite(first))first=indent-18;
  items.push({item:x,text:prefix+x.getText(),indent:indent,first:first});
 }
 for(var j=items.length-1;j>=0;j--){var rec=items[j],idx=b.getChildIndex(rec.item),p=b.insertParagraph(idx,rec.text);p.setIndentStart(rec.indent).setIndentFirstLine(rec.first).setSpacingAfter(6);b.removeChild(rec.item);}
 return items.length;
}
