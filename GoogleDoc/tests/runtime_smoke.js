"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const types = { BODY: "BODY", PARAGRAPH: "PARAGRAPH", TEXT: "TEXT", TABLE: "TABLE", TABLE_CELL: "TABLE_CELL", LIST_ITEM: "LIST_ITEM", TABLE_OF_CONTENTS: "TABLE_OF_CONTENTS", INLINE_IMAGE: "INLINE_IMAGE", INLINE_DRAWING: "INLINE_DRAWING", UNSUPPORTED: "UNSUPPORTED" };

class Text {
  constructor(value) { this.value = value; }
  getType() { return types.TEXT; }
  getTextAttributeIndices() { return this.value.length ? [0] : []; }
  getFontFamily() { return "Atkinson Hyperlegible Next"; }
  getFontSize() { return 18; }
  getParent() { return this.parent || null; }
  setText(value) { this.value = value; return this; }
  deleteText(start, end) { this.value = this.value.slice(0, start) + this.value.slice(end + 1); return this; }
  appendText(value) { this.value += value; return this; }
  setUnderline(start, end, enabled) { this.underlineRange = { start, end, enabled }; this.underlineRanges = this.underlineRanges || []; this.underlineRanges.push(this.underlineRange); return this; }
  setBold(start, end, enabled) { this.boldRange = { start, end, enabled }; return this; }
  setForegroundColor(start, end, color) { this.colorRanges = this.colorRanges || []; this.colorRanges.push({ start, end, color }); return this; }
  getUnderline(offset) { return (this.underlineMap || {})[offset] === true; }
  getItalic(offset) { return (this.italicMap || {})[offset] === true; }
  setItalic(start, end, enabled) { this.italicRange = { start, end, enabled }; return this; }
  insertText(offset, value) { this.value = this.value.slice(0, offset) + value + this.value.slice(offset); return this; }
  getTextAlignment(offset) { return (this.alignmentMap || {})[offset] || "NORMAL"; }
  setTextAlignment(start, end, alignment) { this.alignmentRanges = this.alignmentRanges || []; this.alignmentRanges.push({ start, end, alignment }); return this; }
  asText() { return this; }
  getText() { return this.value; }
  setFontSize(start, end, size) { this.fontSizeRange = { start, end, size }; return this; }
  replaceText(pattern, replacement) {
    this.value = this.value.replace(new RegExp(pattern, "g"), replacement);
    return this;
  }
}
class Paragraph {
  constructor(value) { this.text = new Text(value); this.text.parent = this; this.indentStart = 0; this.indentFirstLine = 0; }
  getType() { return types.PARAGRAPH; }
  getText() { return this.text.getText(); }
  getNumChildren() { return 1; }
  getChild() { return this.text; }
  asParagraph() { return this; }
  setIndentStart(value) { this.indentStart = value; return this; }
  setIndentFirstLine(value) { this.indentFirstLine = value; return this; }
  setSpacingAfter() { return this; }
  getHeading() { return this.heading || "NORMAL"; }
  editAsText() { return this.text; }
}
class ListItem {
  constructor(text, indentStart, indentFirstLine, options = {}) { this.text = text; this.indentStart = indentStart; this.indentFirstLine = indentFirstLine; this.options = options; }
  getGlyphType() { return this.options.glyphType || "BULLET"; }
  getNestingLevel() { return this.options.level || 0; }
  getListId() { return this.options.listId || "default"; }
  setIndentFirstLine(value) { this.indentFirstLine = value; return this; }
  getType() { return types.LIST_ITEM; }
  asListItem() { return this; }
  getText() { return this.text; }
  getIndentStart() { return this.indentStart; }
  getIndentFirstLine() { return this.indentFirstLine; }
}
class TableCell {
  constructor(value) { this.value = value; this.children = []; }
  getType() { return types.TABLE_CELL; }
  getText() { return this.value; }
  setText(value) { this.value = value; this.children = []; return this; }
  setBackgroundColor(color) { this.backgroundColor = color; return this; }
  getNumChildren() { return this.children.length; }
  getChild(i) { return this.children[i]; }
  getChildIndex(child) { return this.children.indexOf(child); }
  insertParagraph(index, text) {
    const paragraph = new CaptionParagraph(text, this);
    this.children.splice(index, 0, paragraph);
    return paragraph;
  }
}
class TableRow {
  constructor(values) { this.cells = values.map(value => new TableCell(value)); }
  getType() { return "TABLE_ROW"; }
  getNumCells() { return this.cells.length; }
  getCell(i) { return this.cells[i]; }
  getNumChildren() { return this.cells.length; }
  getChild(i) { return this.cells[i]; }
}
class Table {
  constructor(rows, parent) { this.rows = rows.map(row => new TableRow(row)); this.parent = parent; }
  getType() { return types.TABLE; }
  asTable() { return this; }
  getParent() { return this.parent; }
  getNumRows() { return this.rows.length; }
  getRow(i) { return this.rows[i]; }
  getNumChildren() { return this.rows.length; }
  getChild(i) { return this.rows[i]; }
}
class Body {
  constructor(lines) { this.children = lines.map(line => new Paragraph(line)); }
  getType() { return types.BODY; }
  addTable(rows) { const table = new Table(rows, this); this.children.push(table); return table; }
  addListItem(text, indentStart, indentFirstLine, options) { const item = new ListItem(text, indentStart, indentFirstLine, options); this.children.push(item); return item; }
  insertParagraph(index, text) { const paragraph = new Paragraph(text); this.children.splice(index, 0, paragraph); return paragraph; }
  getChildIndex(child) { return this.children.indexOf(child); }
  insertTable(index, rows) {
    const table = new Table(rows, this);
    this.children.splice(index, 0, table);
    return table;
  }
  getNumChildren() { return this.children.length; }
  getChild(i) { return this.children[i]; }
  removeChild(child) {
    const i = this.children.indexOf(child);
    if (i < 0) throw new Error("Child not found");
    this.children.splice(i, 1);
    return this;
  }
  replaceText(pattern, replacement) {
    this.children.forEach(p => p.text.replaceText(pattern, replacement));
    return this;
  }
  getText() { return this.children.map(p => p.getText()).join("\n"); }
  appendParagraph(value) { const paragraph = new Paragraph(value); this.children.push(paragraph); return paragraph; }
  removeChild(element) { const index = this.children.indexOf(element); if (index >= 0) this.children.splice(index, 1); return this; }
  getPageWidth() { return 612; }
  getPageHeight() { return 792; }
  getMarginTop() { return 54; }
  getMarginBottom() { return 54; }
  getMarginLeft() { return 54; }
  getMarginRight() { return 54; }
}
let activeBody;
let activeSelection = null;
let activeCursor = null;
let activeHeader = null;
let activeFooter = null;
let activeFootnotes = [];
let activeDocsApiResource = null;
let activeDocsApiRequests = [];
let activeDocsApiGetOptions = null;
let activeDocsApiSegmentCounter = 0;
const context = {
  DocumentApp: {
    ElementType: types,
    HorizontalAlignment: { CENTER: "CENTER" },
    TextAlignment: { NORMAL: "NORMAL", SUPERSCRIPT: "SUPERSCRIPT", SUBSCRIPT: "SUBSCRIPT" },
    ParagraphHeading: { NORMAL: "NORMAL" },
    getActiveDocument: () => ({ getId: () => "doc-1", getBody: () => activeBody, getSelection: () => activeSelection, getCursor: () => activeCursor, getHeader: () => activeHeader, getFooter: () => activeFooter, getFootnotes: () => activeFootnotes })
  },
  Docs: { Documents: {
    get: (id, options) => { assert.equal(id, "doc-1"); activeDocsApiGetOptions = options; return activeDocsApiResource; },
    batchUpdate: (request, id) => { activeDocsApiRequests.push({ request, id }); return { replies: request.requests.map(item => item.createHeader ? { createHeader: { headerId: "header-" + (++activeDocsApiSegmentCounter) } } : item.createFooter ? { createFooter: { footerId: "footer-" + (++activeDocsApiSegmentCounter) } } : {}) }; }
  } },
  console,
  isFinite,
  Number,
  String
};
vm.createContext(context);
const moduleFiles = fs.readdirSync(path.join(root, "modules"))
  .filter(name => name.endsWith(".gs")).sort();
for (const file of ["Code.gs", ...moduleFiles.map(name => path.join("modules", name))]) {
  const full = path.join(root, file);
  vm.runInContext(fs.readFileSync(full, "utf8"), context, { filename: full });
}

function run(name, fn) {
  fn();
  process.stdout.write("PASS " + name + "\n");
}

run("italic cleanup makes text upright and bold with solid underline except spaces and punctuation", () => {
  activeBody = new Body(["Hello, world!"]);
  const text = activeBody.getChild(0).editAsText();
  text.italicMap = { 0: true };
  assert.equal(context.vtConvertItalicsToSolidUnderline_(), "1 italic text run(s) converted to bold upright solid underline; dashed underline is unavailable in Google Docs");
  assert.deepEqual(text.boldRange, { start: 0, end: 12, enabled: true });
  assert.deepEqual(text.italicRange, { start: 0, end: 12, enabled: false });
  assert.deepEqual(text.underlineRanges, [
    { start: 0, end: 12, enabled: true },
    { start: 5, end: 5, enabled: false },
    { start: 6, end: 6, enabled: false },
    { start: 12, end: 12, enabled: false }
  ]);
});

run("fill-in-to-margin action uses the documented fixed 60-character fallback", () => {
  activeBody = new Body(["Start"]);
  const text = activeBody.getChild(0).editAsText();
  activeCursor = { getElement: () => text, getOffset: () => 5 };
  assert.equal(context.vtInsertFillInToMarginFallback_(), "60-character underlined fill-in line inserted at the cursor; fixed-width fallback because Google Docs does not expose the Writer cursor-to-margin measurement.");
  assert.equal(text.getText(), "Start " + "_".repeat(60));
  assert.deepEqual(text.underlineRange, { start: 6, end: 65, enabled: true });
});

run("fill-in line inserts at the current cursor without replacing surrounding text", () => {
  activeBody = new Body(["Before after"]);
  const text = activeBody.getChild(0).editAsText();
  activeCursor = { getElement: () => text, getOffset: () => 7 };
  assert.equal(context.vtInsertFillInLineAtCursor_(), "40-character underlined fill-in line inserted at the cursor");
  assert.equal(text.getText(), "Before " + "_".repeat(40) + "after");
  assert.deepEqual(text.underlineRange, { start: 7, end: 46, enabled: true });
  assert.deepEqual(text.boldRange, { start: 7, end: 46, enabled: false });
  activeBody = new Body(["Start"]);
  const atStart = activeBody.getChild(0).editAsText();
  activeCursor = { getElement: () => atStart, getOffset: () => 0 };
  context.vtInsertFillInLineAtCursor_();
  assert.equal(atStart.getText(), " " + "_".repeat(40) + "Start");
  activeCursor = null;
  assert.match(context.vtInsertFillInLineAtCursor_(), /place the cursor/);
});

run("blank paragraph-run cleanup retains one blank and preserves tabs, NBSPs, and the final paragraph", () => {
  activeBody = new Body(["A", "", " ", "", "\t", "", "End"]);
  assert.equal(context.vtCollapseBlankParagraphRuns_(), "2 redundant blank paragraph(s) removed; table cells and tab/NBSP paragraphs are preserved");
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["A", "", "\t", "", "End"]);
  activeBody = new Body(["A", "", "", ""]);
  assert.equal(context.vtCollapseBlankParagraphRuns_(), "1 redundant blank paragraph(s) removed; table cells and tab/NBSP paragraphs are preserved");
  assert.equal(activeBody.getNumChildren(), 3);
});

run("underlined-tab cleanup replaces only tabs with underline formatting", () => {
  activeBody = new Body(["First\tSecond\tThird"]);
  const text = activeBody.getChild(0).editAsText();
  text.underlineMap = { 5: true, 12: false };
  assert.equal(context.vtReplaceUnderlinedTabs_(), "1 underlined tab(s) replaced with underscores");
  assert.equal(text.getText(), "First_Second\tThird");
  assert.deepEqual(text.underlineRange, { start: 5, end: 5, enabled: true });
});

run("tab-space cleanup removes only adjacent space/tab combinations in either order", () => {
  activeBody = new Body(["A \tB\t C"]);
  assert.equal(context.vtRemoveTabSpaceCombinations_(), "2 tab/space combination(s) removed");
  assert.equal(activeBody.getChild(0).getText(), "ABC");
});

run("ordinal cleanup returns only superscript ordinal suffixes to baseline", () => {
  activeBody = new Body(["The 1st and 2nd items; 3rd place; 4th floor"]);
  const text = activeBody.getChild(0).editAsText();
  text.alignmentMap = { 5: "SUPERSCRIPT", 13: "SUPERSCRIPT", 25: "NORMAL", 37: "SUPERSCRIPT" };
  assert.equal(context.vtCleanupOrdinals_(), "2 superscript ordinal suffix(es) returned to baseline");
  assert.deepEqual(text.alignmentRanges, [
    { start: 5, end: 6, alignment: "NORMAL" },
    { start: 13, end: 14, alignment: "NORMAL" }
  ]);
});

run("page-tag count reports paragraphs containing markers and red coloring marks every $pg occurrence", () => {
  activeBody = new Body(["$pg 1 text $pg 2", "plain text", "A $pg 3 marker"]);
  const first = activeBody.getChild(0).editAsText();
  assert.equal(context.vtCountPageTagParagraphs_(), "2 paragraph(s) contain $pg markers");
  assert.equal(context.vtColorPageTagsRed_(), "3 $pg tag(s) colored red");
  assert.deepEqual(first.colorRanges, [
    { start: 0, end: 2, color: "#CC0000" },
    { start: 11, end: 13, color: "#CC0000" }
  ]);
});

run("title case follows VistaType small-word rules on selected text-only paragraphs", () => {
  activeBody = new Body(["the lord of the rings", "war and peace"]);
  const first = activeBody.getChild(0), second = activeBody.getChild(1);
  activeSelection = { getRangeElements: () => [{ getElement: () => first.editAsText() }, { getElement: () => second.editAsText() }] };
  assert.equal(context.vtApplyTitleCaseToSelection_(), "2 selected paragraph(s) title-cased");
  assert.equal(first.getText(), "The Lord of the Rings");
  assert.equal(second.getText(), "War and Peace");
  activeSelection = null;
  assert.match(context.vtApplyTitleCaseToSelection_(), /select one or more text-only paragraphs/);
});

run("selected page-tag removal handles ordinary and braille tags without changing following text", () => {
  activeBody = new Body(["$pg 12 body text", "$pg[[*ii*]] 8"]); 
  const first = activeBody.getChild(0), second = activeBody.getChild(1);
  activeSelection = { getRangeElements: () => [{ getElement: () => first.editAsText() }, { getElement: () => second.editAsText() }] };
  assert.equal(context.vtRemoveSelectedPageTags_(), "2 selected page tag(s) removed");
  assert.equal(first.getText(), " 12 body text");
  assert.equal(second.getText(), " 8");
  activeSelection = null;
  assert.match(context.vtRemoveSelectedPageTags_(), /select one or more text-only paragraphs/);
});

run("list indentation applies the legacy hanging-indent tiers only to native list items", () => {
  activeBody = new Body([]);
  const first = activeBody.addListItem("First", 18, 0);
  const second = activeBody.addListItem("Second", 36, 0, { level: 1 });
  activeBody.insertParagraph(2, "Ordinary paragraph");
  assert.equal(context.vtSetListParagraphIndents_(18), "2 native list item(s) set to -24.48 pt first-line indent for 18 pt body size");
  assert.equal(first.getIndentFirstLine(), -24.48);
  assert.equal(second.getIndentFirstLine(), -24.48);
  assert.throws(() => context.vtSetListParagraphIndents_(19), /even body size from 14 through 42/);
  assert.equal(first.getIndentFirstLine(), -24.48);
  activeBody = new Body(["No list here"]);
  assert.equal(context.vtSetListParagraphIndents_(18), "no native list items found; no changes made");
});

run("large-print settings inspection reports font, size, page geometry, and margins without mutation", () => {
  activeBody = new Body(["Readable sample"]);
  const before = activeBody.getText();
  const report = context.vtInspectLargePrintSettings_();
  assert.match(report, /Atkinson Hyperlegible Next/);
  assert.match(report, /18 pt/);
  assert.match(report, /8.50 × 11.00 in/);
  assert.match(report, /0.75\/0.75\/0.75\/0.75 in/);
  assert.equal(activeBody.getText(), before);
});

run("counted fill-in line appends 40 underlined underscores and preserves an existing trailing space", () => {
  activeBody = new Body(["Existing content"]);
  assert.equal(context.vtInsertCountedFillInLine_(), "40 underlined underscores appended at the document end");
  let text = activeBody.getChild(0).editAsText();
  assert.equal(text.getText(), "Existing content " + "_".repeat(40));
  assert.deepEqual(text.underlineRange, { start: 17, end: 56, enabled: true });
  assert.deepEqual(text.boldRange, { start: 17, end: 56, enabled: false });
  activeBody = new Body(["Already "]);
  context.vtInsertCountedFillInLine_();
  assert.equal(activeBody.getChild(0).getText(), "Already " + "_".repeat(40));
  activeBody = new Body([]);
  activeBody.addTable([["Table content"]]);
  context.vtInsertCountedFillInLine_();
  assert.equal(activeBody.getNumChildren(), 2);
  assert.equal(activeBody.getChild(1).getText(), " " + "_".repeat(40));
});

run("table text cleanup normalizes plain cells and skips nested/irregular content", () => {
  activeBody = new Body([]);
  const simple = activeBody.addTable([["  A   value  ", "B\tC"], ["D\nE", "F"]]);
  const irregular = activeBody.addTable([["A", "B"], ["C"]]);
  const nested = activeBody.addTable([["Parent"]]);
  nested.getRow(0).getCell(0).children.push(new Table([[ "Nested  value" ]], nested.getRow(0).getCell(0)));
  assert.equal(context.vtCleanSimpleTableText_(), "3 cell(s) normalized in 1 simple top-level table(s); 2 table(s) skipped");
  assert.equal(simple.getRow(0).getCell(0).getText(), "A value");
  assert.equal(simple.getRow(0).getCell(1).getText(), "B C");
  assert.equal(simple.getRow(1).getCell(0).getText(), "D E");
  assert.equal(irregular.getRow(0).getCell(0).getText(), "A");
  assert.equal(nested.getRow(0).getCell(0).getText(), "Parent");
});

run("table cleanup removes only blank top-level paragraphs immediately before tables", () => {
  activeBody = new Body(["Intro", "", "  "]);
  const table = activeBody.addTable([["A"]]);
  activeBody.insertParagraph(4, "After content");
  activeBody.insertParagraph(5, "");
  assert.equal(context.vtRemoveBlankLinesBeforeTables_(), 2);
  assert.equal(activeBody.getNumChildren(), 4);
  assert.equal(activeBody.getChild(0).getText(), "Intro");
  assert.equal(activeBody.getChild(1), table);
  assert.equal(activeBody.getChild(2).getText(), "After content");
  assert.equal(activeBody.getChild(3).getText(), "");
});

run("table color removal clears cell backgrounds to white", () => {
  activeBody = new Body([]);
  const table = activeBody.addTable([["A", "B"], ["C", "D"]]);
  assert.equal(context.vtBandTables_("none"), 1);
  for (let r = 0; r < table.getNumRows(); r++) {
    for (let c = 0; c < table.getRow(r).getNumCells(); c++) {
      assert.equal(table.getRow(r).getCell(c).backgroundColor, "#FFFFFF");
    }
  }
});

run("compatibility report identifies nested and ragged tables and header/footer sections", () => {
  activeBody = new Body(["Intro"]);
  activeBody.addTable([["A", "B"], ["C"]]);
  const outer = activeBody.addTable([["Outer"]]);
  const cell = outer.getRow(0).getCell(0);
  cell.children.push(new Table([["Nested"]], cell));
  activeBody.children.push({ getType: () => types.INLINE_IMAGE, asInlineImage: () => ({ getAltDescription: () => "" }) });
  activeBody.children.push({ getType: () => types.INLINE_DRAWING });
  activeBody.children.push({ getType: () => types.UNSUPPORTED });
  activeHeader = {};
  activeFooter = null;
  activeFootnotes = [{}, {}];
  const report = context.vtCompatibilityReport_();
  assert.match(report, /3 tables \(1 nested; 1 ragged\)/);
  assert.match(report, /1 inline images \(1 without alt descriptions\)/);
  assert.match(report, /1 inline drawings, 2 footnotes, 1 unsupported elements/);
  assert.match(report, /1 header section\(s\), 0 footer section\(s\)/);
  activeHeader = null;
  activeFootnotes = [];
});

run("safe spacing cleanup preserves tab stops while normalizing spaces and nonbreaking spaces", () => {
  activeBody = new Body(["  Alpha\t\tBeta   ", "Gamma\u00a0Delta"]);
  context.vtCleanupSpacing_();
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["Alpha\t\tBeta", "Gamma Delta"]);
});

run("explicit tab cleanup converts tab runs to spaces", () => {
  activeBody = new Body(["Chapter\t\t12", "Label\tValue"]);
  context.vtCleanupTabs_();
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["Chapter 12", "Label Value"]);
});
run("TOC cleanup stops at the first ordinary body paragraph and preserves tab leaders", () => {
  activeBody = new Body(["Contents", "Chapter  1\t\t1", "Chapter 2 .... 2", "Body  paragraph must remain unchanged"]);
  assert.equal(context.vtCleanToc_(), 2);
  assert.equal(activeBody.children[1].getText(), "Chapter 1\t\t1");
  assert.equal(activeBody.children[2].getText(), "Chapter 2 .... 2");
  assert.equal(activeBody.children[3].getText(), "Body  paragraph must remain unchanged");
});

run("TOC cleanup handles native table-of-contents elements without touching following body text", () => {
  const tocEntry = new Paragraph("Chapter  1");
  const toc = {
    getType: () => types.TABLE_OF_CONTENTS,
    getNumChildren: () => 1,
    getChild: () => tocEntry
  };
  activeBody = new Body([]);
  const bodyParagraph = new Paragraph("Body  paragraph");
  activeBody.children.push(toc, bodyParagraph);
  assert.equal(context.vtCleanToc_(), 1);
  assert.equal(tocEntry.getText(), "Chapter 1");
  assert.equal(bodyParagraph.getText(), "Body  paragraph");
});

run("typography cleanup converts common fractions, ellipses, and double hyphens", () => {
  activeBody = new Body(["1/2, 1/4, 3/4 ... -- done"]);
  context.vtCleanupTypography_();
  assert.equal(activeBody.getText(), "½, ¼, ¾ … — done");
});
run("list materialization preserves numbered glyphs and increments counters", () => {
  activeBody = new Body([]);
  activeBody.addListItem("First", 18, 0, { glyphType: "NUMBER", listId: "n1" });
  activeBody.addListItem("Second", 18, 0, { glyphType: "NUMBER", listId: "n1" });
  activeBody.addListItem("Third", 18, 0, { glyphType: "LATIN_UPPER", listId: "n2" });
  assert.equal(context.vtListsToText_(), 3);
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["1. First", "2. Second", "A. Third"]);
});
run("list materialization preserves bullet glyph variants and nested indentation", () => {
  activeBody = new Body([]);
  activeBody.addListItem("Parent", 18, 0, { glyphType: "BULLET", listId: "b1", level: 0 });
  activeBody.addListItem("Nested", 36, 18, { glyphType: "HOLLOW_BULLET", listId: "b1", level: 1 });
  activeBody.addListItem("Square", 54, 36, { glyphType: "SQUARE_BULLET", listId: "b1", level: 2 });
  assert.equal(context.vtListsToText_(), 3);
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["• Parent", "◦ Nested", "▪ Square"]);
  assert.deepEqual(activeBody.children.map(p => [p.indentStart, p.indentFirstLine]), [[18, 0], [36, 18], [54, 36]]);
});
run("list materialization supplies safe indentation defaults when Docs returns null", () => {
  activeBody = new Body([]);
  activeBody.addListItem("No explicit indent", null, null, { glyphType: "BULLET", listId: "null-indent" });
  assert.equal(context.vtListsToText_(), 1);
  assert.equal(activeBody.children[0].getText(), "• No explicit indent");
  assert.deepEqual([activeBody.children[0].indentStart, activeBody.children[0].indentFirstLine], [18, 0]);
});
run("list materialization preserves distinct nesting indentation", () => {
  activeBody = new Body([]);
  activeBody.addListItem("Parent item", 18, 0);
  activeBody.addListItem("Nested item", 36, 18);
  assert.equal(context.vtListsToText_(), 2);
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["• Parent item", "• Nested item"]);
  assert.deepEqual(activeBody.children.map(p => [p.indentStart, p.indentFirstLine]), [[18, 0], [36, 18]]);
});

run("underscore cleanup is explicit and collapses repeated fill-in characters", () => {
  activeBody = new Body(["Name __________ Date ______", "single_under_score"]);
  context.vtCleanupUnderscores_();
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["Name _ Date _", "single_under_score"]);
});
run("square-bullet cleanup removes only configured square glyphs", () => {
  activeBody = new Body(["■ Filled □ open ▪ small • round", "Keep [brackets]"]);
  context.vtCleanupSquareBullets_();
  assert.deepEqual(activeBody.children.map(p => p.getText()), [" Filled  open  small • round", "Keep [brackets]"]);
});
run("default safe cleanup preserves intentional empty paragraphs", () => {
  activeBody = new Body(["Keep", "", "Visual spacer", "   ", "Also keep"]);
  context.vtCleanupAll_();
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["Keep", "", "Visual spacer", "", "Also keep"]);
});

run("explicit empty paragraph cleanup preserves nonempty content and one remaining paragraph", () => {
  activeBody = new Body(["Keep", "   ", "Also keep"]);
  assert.equal(context.vtRemoveEmptyParagraphs_(), 1);
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["Keep", "Also keep"]);
  activeBody = new Body(["   "]);
  assert.equal(context.vtRemoveEmptyParagraphs_(), 0);
});
run("page marker validation counts markers and flags missing numeric values", () => {
  activeBody = new Body(["Reference $pg 12", "Missing $pg", "Another $pg 3", "Invalid $pg 12345"]);
  assert.equal(context.vtValidatePageTags_(), "4 markers; 2 missing or invalid numeric values");
});

run("first-column header formatting skips zero-cell rows", () => {
  activeBody = new Body([]);
  activeBody.addTable([[]]);
  assert.equal(context.vtFormatFirstColumnHeaders_(), 1);
});

run("accessible table conversion preserves header labels and every cell value", () => {
  activeBody = new Body([]);
  activeBody.addTable([["Name", "Age"], ["Ada", "36"], ["Linus", ""]]);
  assert.equal(context.vtTablesToAccessibleText_(), 1);
  assert.deepEqual(activeBody.children.map(p => p.getText()), [
    "Headers: Name; Age",
    "Name: Ada; Age: 36",
    "Name: Linus; Age: (blank)"
  ]);
});

run("accessible table conversion leaves ragged tables untouched", () => {
  activeBody = new Body([]);
  const table = activeBody.addTable([["Name", "Age"], ["Ada"]]);
  assert.equal(context.vtTablesToAccessibleText_(), 0);
  assert.equal(activeBody.children.length, 1);
  assert.equal(activeBody.children[0], table);
});

run("accessible table conversion preserves a one-row header-only table", () => {
  activeBody = new Body([]);
  activeBody.addTable([["Category", "Description"]]);
  assert.equal(context.vtTablesToAccessibleText_(), 1);
  assert.equal(activeBody.children[0].getText(), "Headers: Category; Description");
});

run("table-to-column-text emits one paragraph per cell and retains empty cells", () => {
  activeBody = new Body([]);
  activeBody.addTable([["A", ""], ["B", "C"]]);
  assert.equal(context.vtTableToColumnText_(), "4 cell paragraphs created; empty cells retained");
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["A", "", "B", "C"]);
});
run("two-column table reflow uses row-major cell order and pads final row", () => {
  activeBody = new Body([]);
  activeBody.addTable([["A", "B"], ["C", "D"], ["E", "F"]]);
  assert.equal(context.vtReflowTable_(2), "table reflowed to 2 columns; 6 text cells retained");
  const table = activeBody.children[0];
  assert.equal(table.getNumRows(), 3);
  assert.deepEqual(Array.from({length: 3}, (_, r) => Array.from({length: 2}, (_, col) => table.getRow(r).getCell(col).getText())), [["A", "B"], ["C", "D"], ["E", "F"]]);
});
run("three-column table reflow flattens source row-major and pads final row", () => {
  activeBody = new Body([]);
  activeBody.addTable([["A", "B"], ["C", "D"]]);
  assert.equal(context.vtReflowTable_(3), "table reflowed to 3 columns; 4 text cells retained");
  const table = activeBody.children[0];
  assert.equal(table.getNumRows(), 2);
  assert.deepEqual(Array.from({length: 2}, (_, r) => Array.from({length: 3}, (_, col) => table.getRow(r).getCell(col).getText())), [["A", "B", "C"], ["D", "", ""]]);
});
run("table reflow rejects ragged tables without changing the source", () => {
  activeBody = new Body([]);
  const source = activeBody.addTable([["A", "B"], ["C"]]);
  assert.throws(() => context.vtReflowTable_(2), /ragged/);
  assert.equal(activeBody.children.length, 1);
  assert.equal(activeBody.children[0], source);
});
run("text-only table conversion rejects image content before changing the source", () => {
  activeBody = new Body([]);
  const source = activeBody.addTable([["A", "B"]]);
  source.getRow(0).getCell(1).children.push({ getType: () => types.INLINE_IMAGE });
  assert.throws(() => context.vtTableToColumnText_(), /inline images/);
  assert.equal(activeBody.children.length, 1);
  assert.equal(activeBody.children[0], source);
});
run("row-only table conversion emits one paragraph per nonempty row", () => {
  activeBody = new Body([]);
  activeBody.addTable([["Ada", "36", ""], ["Linus", "55", "Engineer"], ["", "", ""]]);
  assert.equal(context.vtTableRowsToText_(), "2 row paragraphs created; empty cells omitted");
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["Ada — 36", "Linus — 55 — Engineer"]);
});
run("column-header table conversion emits one labeled paragraph per data cell", () => {
  activeBody = new Body([]);
  activeBody.addTable([["Name", "Age"], ["Ada", "36"], ["Linus", ""]]);
  assert.equal(context.vtTableHeaderRowsToText_(), "4 header-labeled cell paragraphs created; empty cells identified");
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["Name: Ada", "Age: 36", "Name: Linus", "Age: (blank)"]);
});
run("column-header table conversion requires a header and data row without source mutation", () => {
  activeBody = new Body([]);
  const source = activeBody.addTable([["Name", "Age"]]);
  assert.throws(() => context.vtTableHeaderRowsToText_(), /header row and at least one data row/);
  assert.equal(activeBody.children.length, 1);
  assert.equal(activeBody.children[0], source);
});
run("row and column-header table conversions reject embedded objects before changing source", () => {
  activeBody = new Body([]);
  const source = activeBody.addTable([["Name", "Age"], ["Ada", "36"]]);
  source.getRow(1).getCell(1).children.push({ getType: () => types.INLINE_DRAWING });
  assert.throws(() => context.vtTableRowsToText_(), /inline drawings/);
  assert.equal(activeBody.children.length, 1);
  assert.equal(activeBody.children[0], source);
});
run("transpose skips an empty table without throwing", () => {
  activeBody = new Body([]);
  activeBody.addTable([]);
  assert.equal(context.vtTransposeFirstTable_(), "table has no rows; transpose skipped");
  assert.equal(activeBody.children.length, 1);
});
run("transpose skips a table with no columns without throwing", () => {
  activeBody = new Body([]);
  activeBody.addTable([[]]);
  assert.equal(context.vtTransposeFirstTable_(), "table has no columns; transpose skipped");
  assert.equal(activeBody.children.length, 1);
});
run("transpose swaps rows and columns while preserving cell text", () => {
  activeBody = new Body([]);
  activeBody.addTable([["Name", "Age"], ["Ada", "36"], ["Linus", "55"]]);
  assert.equal(context.vtTransposeFirstTable_(), "one table transposed");
  assert.equal(activeBody.children.length, 1);
  const result = activeBody.children[0];
  assert.equal(JSON.stringify(result.rows.map(row => row.cells.map(cell => cell.getText()))), JSON.stringify([
    ["Name", "Ada", "Linus"], ["Age", "36", "55"]
  ]));
});

run("transpose rejects ragged tables without replacing the source", () => {
  activeBody = new Body([]);
  activeBody.addTable([["A", "B"], ["C"]]);
  assert.equal(context.vtTransposeFirstTable_(), "table is not rectangular; transpose skipped");
  assert.equal(activeBody.children.length, 1);
  assert.equal(JSON.stringify(activeBody.children[0].rows.map(row => row.cells.map(cell => cell.getText()))), JSON.stringify([
    ["A", "B"], ["C"]
  ]));
});

class LinkedText {
  constructor(value, url) { this.value = value; this.url = url; this.parent = null; }
  getType() { return types.TEXT; }
  asText() { return this; }
  getText() { return this.value; }
  getNumChildren() { return 0; }
  getTextAttributeIndices() { return this.indices || (this.value.length ? [0] : []); }
  getLinkUrl() { return this.url; }
  deleteText(start, end) { this.value = this.value.slice(0, start) + this.value.slice(end + 1); return this; }
  insertText(index, value) { this.value = this.value.slice(0, index) + value + this.value.slice(index); return this; }
  setLinkUrl(start, end, url) { this.url = url; return this; }
}
class SegmentedLinkedText {
  constructor(value, segments) {
    this.value = value;
    this.attributes = Array.from(value, (_, i) => {
      const segment = segments.find(s => i >= s.start && i < s.end);
      return { url: segment ? segment.url : null };
    });
  }
  getType() { return types.TEXT; }
  asText() { return this; }
  getText() { return this.value; }
  getNumChildren() { return 0; }
  getTextAttributeIndices() {
    const out = [];
    for (let i = 0; i < this.attributes.length; i++) {
      if (i === 0 || this.attributes[i].url !== this.attributes[i - 1].url) out.push(i);
    }
    return out;
  }
  getLinkUrl(index) { return this.attributes[index]?.url || null; }
  deleteText(start, end) {
    this.value = this.value.slice(0, start) + this.value.slice(end + 1);
    this.attributes.splice(start, end - start + 1);
    return this;
  }
  insertText(index, value) {
    this.value = this.value.slice(0, index) + value + this.value.slice(index);
    this.attributes.splice(index, 0, ...Array.from(value, () => ({ url: null })));
    return this;
  }
  setLinkUrl(start, end, url) {
    for (let i = start; i <= end; i++) if (this.attributes[i]) this.attributes[i].url = url;
    return this;
  }
}
class LinkedParagraph {
  constructor(text) { this.text = text; text.parent = this; }
  getType() { return types.PARAGRAPH; }
  asParagraph() { return this; }
  getNumChildren() { return 1; }
  getChild() { return this.text; }
  getText() { return this.text.getText(); }
}
run("show hyperlink addresses replaces linked text and removes the link", () => {
  const linked = new LinkedText("Open site", "https://example.test/path");
  const paragraph = new LinkedParagraph(linked);
  activeBody = {
    getType: () => types.BODY,
    getNumChildren: () => 1,
    getChild: () => paragraph
  };
  assert.equal(context.vtLinks_("addresses"), 1);
  assert.equal(linked.getText(), "https://example.test/path");
  assert.equal(linked.url, null);
});
run("remove hyperlink formatting preserves visible text", () => {
  const linked = new LinkedText("Visible label", "https://example.test/");
  const paragraph = new LinkedParagraph(linked);
  activeBody = {
    getType: () => types.BODY,
    getNumChildren: () => 1,
    getChild: () => paragraph
  };
  assert.equal(context.vtLinks_("remove"), 1);
  assert.equal(linked.getText(), "Visible label");
  assert.equal(linked.url, null);
});

class CaptionText {
  setItalic() { return this; }
  setFontSize() { return this; }
  setForegroundColor() { return this; }
}
class CaptionParagraph {
  constructor(text, parent) { this.text = text; this.parent = parent; }
  getType() { return types.PARAGRAPH; }
  asParagraph() { return this; }
  getText() { return this.text; }
  getNumChildren() { return (this.images || []).length; }
  getChild(i) { return (this.images || [])[i]; }
  getParent() { return this.parent; }
  setSpacingBefore() { return this; }
  setSpacingAfter() { return this; }
  setAlignment() { return this; }
  editAsText() { return new CaptionText(); }
}
class CaptionImage {
  constructor(description, parent) { this.description = description; this.parent = parent; }
  getType() { return "INLINE_IMAGE"; }
  asInlineImage() { return this; }
  getAltDescription() { return this.description; }
  getParent() { return this.parent; }
}
class CaptionContainer {
  constructor(type = types.BODY) { this.children = []; this.type = type; }
  getType() { return this.type; }
  getNumChildren() { return this.children.length; }
  getChild(i) { return this.children[i]; }
  getChildIndex(child) { return this.children.indexOf(child); }
  insertParagraph(index, text) {
    const paragraph = new CaptionParagraph(text, this);
    this.children.splice(index, 0, paragraph);
    return paragraph;
  }
}
run("image captions are inserted after the image paragraph and are idempotent", () => {
  const parent = new CaptionContainer();
  const imageParagraph = new CaptionParagraph("", parent);
  const image = new CaptionImage("A chart showing annual growth", imageParagraph);
  imageParagraph.images = [image];
  parent.children.push(imageParagraph);
  activeBody = parent;
  assert.equal(context.vtCaptionImages_(), 1);
  assert.equal(parent.children.length, 2);
  assert.equal(parent.children[1].getText(), "A chart showing annual growth");
  assert.equal(context.vtCaptionImages_(), 0);
  assert.equal(parent.children.length, 2);
});

run("multiple images in one paragraph receive captions in image order exactly once", () => {
  const parent = new CaptionContainer();
  const imageParagraph = new CaptionParagraph("", parent);
  const first = new CaptionImage("First image", imageParagraph);
  const second = new CaptionImage("Second image", imageParagraph);
  imageParagraph.images = [first, second];
  parent.children.push(imageParagraph);
  activeBody = parent;
  assert.equal(context.vtCaptionImages_(), 2);
  assert.deepEqual(parent.children.slice(1).map(p => p.getText()), ["First image", "Second image"]);
  assert.equal(context.vtCaptionImages_(), 0);
  assert.deepEqual(parent.children.slice(1).map(p => p.getText()), ["First image", "Second image"]);
});

run("image captions are inserted in table cells as well as the body", () => {
  const cell = new CaptionContainer(types.TABLE_CELL);
  const imageParagraph = new CaptionParagraph("", cell);
  imageParagraph.images = [new CaptionImage("A table-cell image", imageParagraph)];
  cell.children.push(imageParagraph);
  activeBody = cell;
  assert.equal(context.vtCaptionImages_(), 1);
  assert.equal(cell.children[1].getText(), "A table-cell image");
});

run("image caption traversal reaches cells nested inside actual table structure", () => {
  activeBody = new Body([]);
  const table = activeBody.addTable([[""]]);
  const cell = table.getRow(0).getCell(0);
  const imageParagraph = new CaptionParagraph("", cell);
  imageParagraph.images = [new CaptionImage("Nested table image", imageParagraph)];
  cell.children.push(imageParagraph);
  assert.equal(context.vtCaptionImages_(), 1);
  assert.equal(cell.children[1].getText(), "Nested table image");
});

run("multiple hyperlink URLs separated by plain text expand independently", () => {
  const value = "First and second";
  const linked = new SegmentedLinkedText(value, [
    { start: 0, end: 5, url: "https://first.example/" },
    { start: 10, end: 16, url: "https://second.example/" }
  ]);
  const paragraph = new LinkedParagraph(linked);
  activeBody = {
    getType: () => types.BODY,
    getNumChildren: () => 1,
    getChild: () => paragraph
  };
  assert.equal(context.vtLinks_("addresses"), 2);
  assert.equal(linked.getText(), "https://first.example/ and https://second.example/");
  assert.deepEqual(linked.attributes.map(a => a.url), Array.from(linked.getText(), () => null));
});

run("adjacent hyperlinks with different URLs remain separate", () => {
  const linked = new SegmentedLinkedText("AB", [
    { start: 0, end: 1, url: "https://a.example/" },
    { start: 1, end: 2, url: "https://b.example/" }
  ]);
  const paragraph = new LinkedParagraph(linked);
  activeBody = {
    getType: () => types.BODY,
    getNumChildren: () => 1,
    getChild: () => paragraph
  };
  assert.equal(context.vtLinks_("addresses"), 2);
  assert.equal(linked.getText(), "https://a.example/https://b.example/");
});

run("remove mode clears multiple links without changing intervening text", () => {
  const linked = new SegmentedLinkedText("First and second", [
    { start: 0, end: 5, url: "https://first.example/" },
    { start: 10, end: 16, url: "https://second.example/" }
  ]);
  const paragraph = new LinkedParagraph(linked);
  activeBody = {
    getType: () => types.BODY,
    getNumChildren: () => 1,
    getChild: () => paragraph
  };
  assert.equal(context.vtLinks_("remove"), 2);
  assert.equal(linked.getText(), "First and second");
  assert.deepEqual(linked.attributes.map(a => a.url), Array.from(linked.getText(), () => null));
});

run("show hyperlink addresses expands one URL across styled text segments once", () => {
  const linked = new LinkedText("Open site", "https://example.test/styled");
  linked.indices = [0, 4];
  const paragraph = new LinkedParagraph(linked);
  activeBody = {
    getType: () => types.BODY,
    getNumChildren: () => 1,
    getChild: () => paragraph
  };
  assert.equal(context.vtLinks_("addresses"), 1);
  assert.equal(linked.getText(), "https://example.test/styled");
  assert.equal(linked.url, null);
});

run("show hyperlink addresses as clickable links preserves the original target", () => {
  const linked = new LinkedText("Open site", "https://example.test/clickable");
  const paragraph = new LinkedParagraph(linked);
  activeBody = {
    getType: () => types.BODY,
    getNumChildren: () => 1,
    getChild: () => paragraph
  };
  assert.equal(context.vtLinks_("clickable"), 1);
  assert.equal(linked.getText(), "https://example.test/clickable");
  assert.equal(linked.url, "https://example.test/clickable");
});

run("table integrity report is non-destructive and counts ragged rows and empty cells", () => {
  activeBody = new Body([]);
  const outer = activeBody.addTable([["Heading", ""], ["Short"]]);
  const nested = new Table([["Nested"]], outer.getRow(0).getCell(0));
  outer.getRow(0).getCell(0).children.push(nested);
  const before = activeBody.getNumChildren() + ":" + outer.getNumRows() + ":" + outer.getRow(0).getCell(1).getText();
  const report = context.vtTableIntegrityReport_();
  assert.match(report, /2 tables checked/);
  assert.match(report, /1 ragged rows/);
  assert.match(report, /1 empty cells/);
  assert.match(report, /1 nested tables/);
  assert.match(report, /No content changed/);
  assert.equal(activeBody.getNumChildren() + ":" + outer.getNumRows() + ":" + outer.getRow(0).getCell(1).getText(), before);
});

run("selected text sizing changes only the selected range", () => {
  const text = new Text("abcdef");
  activeSelection = {
    getRangeElements: () => [{
      getElement: () => text,
      isPartial: () => true,
      getStartOffset: () => 1,
      getEndOffsetInclusive: () => 3
    }]
  };
  assert.equal(context.vtSetSelectedTextSize_(24), "3 selected characters set to 24 pt");
  assert.deepEqual(text.fontSizeRange, { start: 1, end: 3, size: 24 });
  activeSelection = null;
  assert.equal(context.vtSetSelectedTextSize_(18), "select text first; no content changed");
});


run("accessible table conversion preflights all tables and rejects embedded images without partial replacement", () => {
  activeBody = new Body([]);
  const first = activeBody.addTable([["Name", "Age"], ["Ada", "36"]]);
  const second = activeBody.addTable([["Picture"], ["Chart"]]);
  second.getRow(1).getCell(0).children.push({ getType: () => types.INLINE_IMAGE });
  assert.throws(() => context.vtTablesToAccessibleText_(), /inline images/);
  assert.equal(activeBody.children.length, 2);
  assert.equal(activeBody.children[0], first);
  assert.equal(activeBody.children[1], second);
});

run("transpose rejects nested tables and embedded drawings before changing source", () => {
  activeBody = new Body([]);
  const source = activeBody.addTable([["A", "B"], ["C", "D"]]);
  source.getRow(0).getCell(0).children.push({ getType: () => types.INLINE_DRAWING });
  assert.throws(() => context.vtTransposeFirstTable_(), /inline drawings/);
  assert.equal(activeBody.children.length, 1);
  assert.equal(activeBody.children[0], source);
});

run("table-to-column replacement rolls back inserted paragraphs if source removal fails", () => {
  activeBody = new Body([]);
  const source = activeBody.addTable([["A", "B"], ["C", "D"]]);
  const remove = activeBody.removeChild.bind(activeBody);
  activeBody.removeChild = child => {
    if (child === source) throw new Error("simulated source removal failure");
    return remove(child);
  };
  assert.throws(() => context.vtTableToColumnText_(), /simulated source removal failure/);
  assert.equal(activeBody.children.length, 1);
  assert.equal(activeBody.children[0], source);
});


run("transpose rolls back its replacement table if source removal fails", () => {
  activeBody = new Body([]);
  const source = activeBody.addTable([["A", "B"], ["C", "D"]]);
  const remove = activeBody.removeChild.bind(activeBody);
  activeBody.removeChild = child => {
    if (child === source) throw new Error("simulated transpose removal failure");
    return remove(child);
  };
  assert.throws(() => context.vtTransposeFirstTable_(), /simulated transpose removal failure/);
  assert.equal(activeBody.children.length, 1);
  assert.equal(activeBody.children[0], source);
});


run("text-only table conversions reject linked text before dropping hyperlink targets", () => {
  activeBody = new Body([]);
  const source = activeBody.addTable([["Link label"]]);
  const linked = new LinkedText("Link label", "https://example.test/");
  source.getRow(0).getCell(0).children.push(linked);
  assert.throws(() => context.vtTableToColumnText_(), /hyperlinks/);
  assert.equal(activeBody.children.length, 1);
  assert.equal(activeBody.children[0], source);
});

run("text-only table conversions reject unknown rich elements before source replacement", () => {
  activeBody = new Body([]);
  const source = activeBody.addTable([["Smart chip"]]);
  source.getRow(0).getCell(0).children.push({ getType: () => "RICH_LINK" });
  assert.throws(() => context.vtTableRowsToText_(), /unsupported embedded elements/);
  assert.equal(activeBody.children.length, 1);
  assert.equal(activeBody.children[0], source);
});


run("row-text replacement rolls back a paragraph when styling fails after insertion", () => {
  activeBody = new Body([]);
  const source = activeBody.addTable([["A", "B"]]);
  const insert = activeBody.insertParagraph.bind(activeBody);
  activeBody.insertParagraph = (index, value) => {
    const paragraph = insert(index, value);
    paragraph.setSpacingAfter = () => { throw new Error("simulated paragraph styling failure"); };
    return paragraph;
  };
  assert.throws(() => context.vtTableRowsToText_(), /simulated paragraph styling failure/);
  assert.equal(activeBody.children.length, 1);
  assert.equal(activeBody.children[0], source);
});

run("accessible-text conversion rolls back paragraphs when styling fails after insertion", () => {
  activeBody = new Body([]);
  const source = activeBody.addTable([["Name"], ["Ada"]]);
  const insert = activeBody.insertParagraph.bind(activeBody);
  activeBody.insertParagraph = (index, value) => {
    const paragraph = insert(index, value);
    paragraph.setSpacingAfter = () => { throw new Error("simulated paragraph styling failure"); };
    return paragraph;
  };
  assert.throws(() => context.vtTablesToAccessibleText_(), /simulated paragraph styling failure/);
  assert.equal(activeBody.children.length, 1);
  assert.equal(activeBody.children[0], source);
});


run("repeat-header action pins the first top-level table header through Docs API", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-1" },
    documentTab: { body: { content: [
      { startIndex: 0, endIndex: 1, sectionBreak: {} },
      { startIndex: 1, endIndex: 12, table: { tableRows: [{}, {}] } }
    ] } }
  }] };
  activeDocsApiRequests = [];
  assert.equal(context.vtPinFirstTableHeaderRows_(1), "first table header row will repeat across pages");
  assert.equal(activeDocsApiGetOptions.includeTabsContent, true);
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0])), {
    id: "doc-1",
    request: { requests: [{
      pinTableHeaderRows: {
        tableStartLocation: { index: 1, tabId: "tab-1" },
        pinnedHeaderRowsCount: 1
      }
    }] }
  });
});

run("repeat-header action unpins rows and reports when no top-level table exists", () => {
  activeDocsApiResource = { body: { content: [
    { startIndex: 0, endIndex: 1, sectionBreak: {} },
    { startIndex: 1, endIndex: 20, table: {} }
  ] } };
  activeDocsApiRequests = [];
  assert.equal(context.vtPinFirstTableHeaderRows_(0), "first table header row is no longer pinned");
  assert.equal(activeDocsApiRequests[0].request.requests[0].pinTableHeaderRows.pinnedHeaderRowsCount, 0);
  activeDocsApiResource = { body: { content: [{ startIndex: 0, endIndex: 1, paragraph: {} }] } };
  activeDocsApiRequests = [];
  assert.equal(context.vtPinFirstTableHeaderRows_(1), "no top-level table found in the first document tab");
  assert.equal(activeDocsApiRequests.length, 0);
});

run("true page-column actions update every section in the first document tab", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-2" },
    documentTab: { body: { content: [
      { startIndex: 0, endIndex: 1, sectionBreak: {} },
      { startIndex: 1, endIndex: 80, paragraph: {} }
    ] } }
  }] };
  activeDocsApiRequests = [];
  assert.equal(context.vtSetPageColumns_(2), "2 page columns applied to all sections in the first document tab");
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests[0])), {
    updateSectionStyle: {
      range: { startIndex: 0, endIndex: 80, tabId: "tab-2" },
      sectionStyle: {
        columnProperties: [
          { paddingEnd: { magnitude: 18, unit: "PT" } },
          { paddingEnd: { magnitude: 18, unit: "PT" } }
        ],
        columnSeparatorStyle: "NONE"
      },
      fields: "columnProperties,columnSeparatorStyle"
    }
  });
  activeDocsApiRequests = [];
  assert.equal(context.vtSetPageColumns_(1), "1 page column applied to all sections in the first document tab");
  assert.equal(activeDocsApiRequests[0].request.requests[0].updateSectionStyle.sectionStyle.columnProperties.length, 0);
  activeDocsApiRequests = [];
  assert.equal(context.vtSetPageColumns_(3), "3 page columns applied to all sections in the first document tab");
  assert.equal(activeDocsApiRequests[0].request.requests[0].updateSectionStyle.sectionStyle.columnProperties.length, 3);
  assert.throws(() => context.vtSetPageColumns_(4), /one, two, or three/);
});

run("Advanced Docs API helpers fail clearly when the service is unavailable", () => {
  const service = context.Docs;
  context.Docs = undefined;
  assert.throws(() => context.vtPinFirstTableHeaderRows_(1), /Advanced Google Docs service is unavailable/);
  context.Docs = service;
});


run("page-size preset applies US Letter dimensions and margins through updateDocumentStyle", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-size" },
    documentTab: {
      body: { content: [{ startIndex: 0, endIndex: 1, paragraph: {} }] },
      documentStyle: { documentFormat: { documentMode: "PAGES" } }
    }
  }] };
  activeDocsApiRequests = [];
  assert.equal(context.vtSetPagePreset_("letter075"), "US Letter with 0.75-inch margins applied to the first document tab");
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests[0])), {
    updateDocumentStyle: {
      documentStyle: {
        pageSize: { width: { magnitude: 612, unit: "PT" }, height: { magnitude: 792, unit: "PT" } },
        marginTop: { magnitude: 54, unit: "PT" },
        marginBottom: { magnitude: 54, unit: "PT" },
        marginLeft: { magnitude: 54, unit: "PT" },
        marginRight: { magnitude: 54, unit: "PT" }
      },
      fields: "pageSize,marginTop,marginBottom,marginLeft,marginRight",
      tabId: "tab-size"
    }
  });
});

run("page-size presets support landscape and tablet dimensions and reject pageless documents", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-size" },
    documentTab: {
      body: { content: [{ startIndex: 0, endIndex: 1, paragraph: {} }] },
      documentStyle: { documentFormat: { documentMode: "PAGES" } }
    }
  }] };
  activeDocsApiRequests = [];
  context.vtSetPagePreset_("letterLandscape");
  const landscape = activeDocsApiRequests[0].request.requests[0].updateDocumentStyle.documentStyle.pageSize;
  assert.equal(landscape.width.magnitude, 792);
  assert.equal(landscape.height.magnitude, 612);
  activeDocsApiRequests = [];
  context.vtSetPagePreset_("ipad11Portrait");
  const tablet = activeDocsApiRequests[0].request.requests[0].updateDocumentStyle.documentStyle;
  assert.equal(tablet.pageSize.width.magnitude, 6.21 * 72);
  assert.equal(tablet.pageSize.height.magnitude, 8.94 * 72);
  assert.equal(tablet.marginTop.magnitude, 14.4);
  const tabletPresets = {
    ipadMiniPortrait: [4.64, 7.10], ipadMiniLandscape: [7.10, 4.64],
    ipad11Portrait: [6.21, 8.94], ipad11Landscape: [8.94, 6.21],
    ipadPro11Portrait: [6.32, 9.17], ipadPro11Landscape: [9.17, 6.32],
    ipadAir13Portrait: [7.76, 10.35], ipadAir13Landscape: [10.35, 7.76],
    ipadPro13Portrait: [7.82, 10.42], ipadPro13Landscape: [10.42, 7.82],
    tablet97Portrait: [5.82, 7.76], tablet97Landscape: [7.76, 5.82],
    tablet101Portrait: [5.33, 8.52], tablet101Landscape: [8.52, 5.33],
    tablet102Portrait: [6.14, 8.18], tablet102Landscape: [8.18, 6.14],
    tablet105Portrait: [6.32, 8.42], tablet105Landscape: [8.42, 6.32],
    tablet11Portrait: [6.30, 9.01], tablet11Landscape: [9.01, 6.30]
  };
  Object.keys(tabletPresets).forEach(key => {
    activeDocsApiRequests = [];
    context.vtSetPagePreset_(key);
    const style = activeDocsApiRequests[0].request.requests[0].updateDocumentStyle.documentStyle;
    assert.equal(style.pageSize.width.magnitude, tabletPresets[key][0] * 72, key + " width");
    assert.equal(style.pageSize.height.magnitude, tabletPresets[key][1] * 72, key + " height");
    assert.equal(style.marginTop.magnitude, 14.4, key + " margin");
  });
  assert.throws(() => context.vtSetPagePreset_("unknown"), /Unknown page preset/);
  activeDocsApiResource.tabs[0].documentTab.documentStyle.documentFormat.documentMode = "PAGELESS";
  activeDocsApiRequests = [];
  assert.throws(() => context.vtSetPagePreset_("letter1"), /Pages mode/);
  assert.equal(activeDocsApiRequests.length, 0);
});


run("Docs API creates a default header and inserts text into the returned segment", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-hf" },
    documentTab: {
      body: { content: [{ startIndex: 0, endIndex: 1, paragraph: {} }] },
      headers: {}, footers: {}
    }
  }] };
  activeDocsApiRequests = [];
  assert.equal(context.vtAppendHeaderFooterText_("header", "VistaType — Large Print"), "text appended to the document header");
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests[0])), { createHeader: { type: "DEFAULT" } });
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[1].request.requests[0])), {
    insertText: { endOfSegmentLocation: { segmentId: "header-1", tabId: "tab-hf" }, text: "VistaType — Large Print\n" }
  });
});

run("Docs API appends footer text to an existing footer without creating a duplicate", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-hf" },
    documentTab: {
      body: { content: [{ startIndex: 0, endIndex: 1, paragraph: {} }] },
      headers: {}, footers: { "existing-footer": { content: [] } }, documentStyle: { defaultFooterId: "existing-footer" }
    }
  }] };
  activeDocsApiRequests = [];
  assert.equal(context.vtAppendHeaderFooterText_("footer", "Draft copy"), "text appended to the document footer");
  assert.equal(activeDocsApiRequests.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests[0])), {
    insertText: { endOfSegmentLocation: { segmentId: "existing-footer", tabId: "tab-hf" }, text: "Draft copy\n" }
  });
  assert.throws(() => context.vtAppendHeaderFooterText_("footer", "   "), /Enter the text/);
  assert.throws(() => context.vtAppendHeaderFooterText_("firstPageHeader", "Title"), /Choose header or footer/);
});


run("Docs API keeps title and heading paragraphs with next and lines together", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-heading-pagination" },
    documentTab: { body: { content: [
      { startIndex: 1, endIndex: 8, paragraph: { paragraphStyle: { namedStyleType: "HEADING_1" } } },
      { startIndex: 8, endIndex: 22, paragraph: { paragraphStyle: { namedStyleType: "NORMAL_TEXT" } } },
      { startIndex: 22, endIndex: 40, table: { tableRows: [{ tableCells: [{
        content: [{ startIndex: 23, endIndex: 31, paragraph: { paragraphStyle: { namedStyleType: "HEADING_2" } } }]
      }] }] } }
    ] } }
  }] };
  activeDocsApiRequests = [];
  assert.equal(context.vtProtectHeadingPagination_(), "2 title/heading paragraph(s) set to keep with next and keep lines together");
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests)), [
    { updateParagraphStyle: {
      range: { startIndex: 1, endIndex: 8, tabId: "tab-heading-pagination" },
      paragraphStyle: { keepWithNext: true, keepLinesTogether: true },
      fields: "keepWithNext,keepLinesTogether"
    } },
    { updateParagraphStyle: {
      range: { startIndex: 23, endIndex: 31, tabId: "tab-heading-pagination" },
      paragraphStyle: { keepWithNext: true, keepLinesTogether: true },
      fields: "keepWithNext,keepLinesTogether"
    } }
  ]);
  activeDocsApiResource.tabs[0].documentTab.body.content = [
    { startIndex: 1, endIndex: 10, paragraph: { paragraphStyle: { namedStyleType: "NORMAL_TEXT" } } }
  ];
  activeDocsApiRequests = [];
  assert.equal(context.vtProtectHeadingPagination_(), "no title or heading paragraphs found in the first document tab");
  assert.equal(activeDocsApiRequests.length, 0);
});

run("Docs API removes all document headers and footers in the first tab", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-remove-hf" },
    documentTab: {
      body: { content: [{ startIndex: 0, endIndex: 1, paragraph: {} }] },
      headers: { "header-a": { content: [] }, "header-b": { content: [] } },
      footers: { "footer-a": { content: [] } }
    }
  }] };
  activeDocsApiRequests = [];
  assert.equal(context.vtDeleteAllHeadersFooters_(), "removed 2 header(s) and 1 footer(s) from the first document tab");
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests)), [
    { deleteHeader: { headerId: "header-a" } },
    { deleteHeader: { headerId: "header-b" } },
    { deleteFooter: { footerId: "footer-a" } }
  ]);
  activeDocsApiResource.tabs[0].documentTab.headers = {};
  activeDocsApiResource.tabs[0].documentTab.footers = {};
  activeDocsApiRequests = [];
  assert.equal(context.vtDeleteAllHeadersFooters_(), "no headers or footers to remove");
  assert.equal(activeDocsApiRequests.length, 0);
});

run("Docs API creates a distinct header for the requested section", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-section-hf" },
    documentTab: {
      documentStyle: { defaultHeaderId: "document-header" },
      body: { content: [
        { startIndex: 0, endIndex: 1, sectionBreak: { sectionStyle: {} } },
        { startIndex: 1, endIndex: 10, paragraph: {} },
        { startIndex: 10, endIndex: 11, sectionBreak: { sectionStyle: {} } },
        { startIndex: 11, endIndex: 20, paragraph: {} }
      ] }
    }
  }] };
  activeDocsApiRequests = [];
  activeDocsApiSegmentCounter = 0;
  assert.equal(context.vtAppendSectionHeaderFooterText_("header", 2, "Section two"), "text appended to section 2 header");
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests[0])), {
    createHeader: { type: "DEFAULT", sectionBreakLocation: { index: 10, tabId: "tab-section-hf" } }
  });
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[1].request.requests[0])), {
    insertText: { endOfSegmentLocation: { segmentId: "header-1", tabId: "tab-section-hf" }, text: "Section two\n" }
  });
});

run("Docs API appends to an existing section footer without changing the document default", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-section-hf" },
    documentTab: {
      documentStyle: { defaultFooterId: "document-footer" },
      body: { content: [
        { startIndex: 0, endIndex: 1, sectionBreak: { sectionStyle: {} } },
        { startIndex: 1, endIndex: 10, paragraph: {} },
        { startIndex: 10, endIndex: 11, sectionBreak: { sectionStyle: { defaultFooterId: "section-footer" } } },
        { startIndex: 11, endIndex: 20, paragraph: {} }
      ] }
    }
  }] };
  activeDocsApiRequests = [];
  assert.equal(context.vtAppendSectionHeaderFooterText_("footer", 2, "Section footer"), "text appended to section 2 footer");
  assert.equal(activeDocsApiRequests.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests[0])), {
    insertText: { endOfSegmentLocation: { segmentId: "section-footer", tabId: "tab-section-hf" }, text: "Section footer\n" }
  });
});

run("Docs API validates section numbers and rejects pageless section headers before mutation", () => {
  activeDocsApiResource = { body: { content: [
    { startIndex: 0, endIndex: 1, sectionBreak: { sectionStyle: {} } },
    { startIndex: 1, endIndex: 20, paragraph: {} }
  ] } };
  activeDocsApiRequests = [];
  assert.throws(() => context.vtAppendSectionHeaderFooterText_("header", 2, "Too far"), /document has 1 section/);
  assert.throws(() => context.vtAppendSectionHeaderFooterText_("header", 0, "Invalid"), /whole section number/);
  assert.throws(() => context.vtAppendSectionHeaderFooterText_("header", 1, "   "), /Enter the text/);
  assert.equal(activeDocsApiRequests.length, 0);
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-pageless" },
    documentTab: {
      documentStyle: { documentFormat: { documentMode: "PAGELESS" } },
      body: { content: [{ startIndex: 0, endIndex: 1, sectionBreak: { sectionStyle: {} } }] }
    }
  }] };
  assert.throws(() => context.vtAppendSectionHeaderFooterText_("footer", 1, "No page footer"), /Pages mode/);
  assert.equal(activeDocsApiRequests.length, 0);
});

run("Docs API appends next-page and continuous section breaks to the first tab", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-sections" },
    documentTab: { body: { content: [{ startIndex: 0, endIndex: 1, paragraph: {} }] } }
  }] };
  activeDocsApiRequests = [];
  assert.match(context.vtInsertSectionBreak_("NEXT_PAGE"), /next-page/);
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests[0])), {
    insertSectionBreak: { endOfSegmentLocation: { tabId: "tab-sections" }, sectionType: "NEXT_PAGE" }
  });
  assert.match(context.vtInsertSectionBreak_("CONTINUOUS"), /continuous/);
  assert.equal(activeDocsApiRequests[1].request.requests[0].insertSectionBreak.sectionType, "CONTINUOUS");
  assert.throws(() => context.vtInsertSectionBreak_("ODD_PAGE"), /next-page or continuous/);
});

run("Docs API formats the first table header with cell styles and accessible text contrast", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-table" },
    documentTab: { body: { content: [{
      startIndex: 1, endIndex: 15, table: { tableRows: [{
        tableCells: [
          { content: [{ startIndex: 2, endIndex: 5 }] },
          { content: [{ startIndex: 6, endIndex: 10 }] }
        ]
      }, { tableCells: [{ content: [] }, { content: [] }] }] }
    }, { startIndex: 15, endIndex: 16, paragraph: {} }] } }
  }] };
  activeDocsApiRequests = [];
  assert.match(context.vtFormatFirstTableHeaderApi_(), /high-contrast/);
  const requests = activeDocsApiRequests[0].request.requests;
  assert.equal(requests.length, 3);
  assert.equal(requests[0].updateTableCellStyle.tableRange.rowSpan, 1);
  assert.equal(requests[0].updateTableCellStyle.tableRange.columnSpan, 2);
  assert.equal(requests[0].updateTableCellStyle.tableCellStyle.contentAlignment, "MIDDLE");
  assert.equal(requests[1].updateTextStyle.textStyle.bold, true);
  assert.equal(requests[1].updateTextStyle.range.tabId, "tab-table");
  assert.equal(requests[2].updateTextStyle.textStyle.foregroundColor.color.rgbColor.green, 1);
});

run("Docs API applies row banding to each first-table row with row-specific cell counts", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-table" },
    documentTab: { body: { content: [{
      startIndex: 1, endIndex: 25, table: { tableRows: [
        { tableCells: [{ content: [] }, { content: [] }] },
        { tableCells: [{ content: [] }, { content: [] }] },
        { tableCells: [{ tableCellStyle: { columnSpan: 2 }, content: [] }] }
      ] }
    }] } }
  }] };
  activeDocsApiRequests = [];
  assert.match(context.vtBandFirstTableRowsApi_(), /3 table row/);
  const requests = activeDocsApiRequests[0].request.requests;
  assert.equal(requests.length, 3);
  assert.equal(requests[0].updateTableCellStyle.tableRange.tableCellLocation.rowIndex, 0);
  assert.equal(requests[1].updateTableCellStyle.tableRange.tableCellLocation.rowIndex, 1);
  assert.equal(requests[2].updateTableCellStyle.tableRange.columnSpan, 2);
});


run("page-only Docs API actions reject pageless documents before issuing requests", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-pageless" },
    documentTab: {
      body: { content: [{ startIndex: 0, endIndex: 1, paragraph: {} }] },
      documentStyle: { documentFormat: { documentMode: "PAGELESS" } },
      headers: {}, footers: {}
    }
  }] };
  activeDocsApiRequests = [];
  assert.throws(() => context.vtSetPageColumns_(2), /Pages mode/);
  assert.throws(() => context.vtInsertSectionBreak_("NEXT_PAGE"), /Pages mode/);
  assert.throws(() => context.vtAppendHeaderFooterText_("header", "Title"), /Pages mode/);
  activeDocsApiResource.tabs[0].documentTab.body.content[0].table = { tableRows: [{ tableCells: [{ content: [] }] }] };
  assert.throws(() => context.vtSetFirstTableRowsPreventOverflow_(true), /Pages mode/);
  assert.equal(activeDocsApiRequests.length, 0);
});



run("Docs API applies a configurable solid border width to every first-table cell edge", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-borders" },
    documentTab: { body: { content: [{
      startIndex: 6, endIndex: 32, table: { columns: 2, tableRows: [
        { tableCells: [{ content: [] }, { content: [] }] },
        { tableCells: [{ content: [] }, { content: [] }] }
      ] }
    }] } }
  }] };
  activeDocsApiRequests = [];
  assert.equal(context.vtSetFirstTableBorderWidth_(1.5), "first table cell borders set to 1.5 pt solid black");
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests[0])), {
    updateTableCellStyle: {
      tableStartLocation: { index: 6, tabId: "tab-borders" },
      tableCellStyle: {
        borderRight: { color: { color: { rgbColor: { red: 0, green: 0, blue: 0 } } }, width: { magnitude: 1.5, unit: "PT" }, dashStyle: "SOLID" },
        borderLeft: { color: { color: { rgbColor: { red: 0, green: 0, blue: 0 } } }, width: { magnitude: 1.5, unit: "PT" }, dashStyle: "SOLID" },
        borderBottom: { color: { color: { rgbColor: { red: 0, green: 0, blue: 0 } } }, width: { magnitude: 1.5, unit: "PT" }, dashStyle: "SOLID" },
        borderTop: { color: { color: { rgbColor: { red: 0, green: 0, blue: 0 } } }, width: { magnitude: 1.5, unit: "PT" }, dashStyle: "SOLID" }
      },
      fields: "borderRight,borderLeft,borderBottom,borderTop"
    }
  });
});

run("Docs API rejects out-of-range table border widths without mutation", () => {
  activeDocsApiResource = { body: { content: [{ startIndex: 1, endIndex: 12, table: { columns: 1, tableRows: [{ tableCells: [{}] }] } }] } };
  activeDocsApiRequests = [];
  assert.throws(() => context.vtSetFirstTableBorderWidth_(0.25), /0.5 through 3 pt/);
  assert.throws(() => context.vtSetFirstTableBorderWidth_(3.5), /0.5 through 3 pt/);
  assert.equal(activeDocsApiRequests.length, 0);
  activeDocsApiResource = { body: { content: [{ startIndex: 0, endIndex: 1, paragraph: {} }] } };
  assert.equal(context.vtSetFirstTableBorderWidth_(1), "no top-level table found in the first document tab");
  assert.equal(activeDocsApiRequests.length, 0);
});

run("Docs API distributes first-table columns evenly", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-columns" },
    documentTab: { body: { content: [{
      startIndex: 4, endIndex: 30, table: { columns: 3, tableRows: [
        { tableCells: [{ content: [] }, { content: [] }, { content: [] }] }
      ] }
    }] } }
  }] };
  activeDocsApiRequests = [];
  assert.match(context.vtDistributeFirstTableColumnsEvenly_(), /3 first-table column/);
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests[0])), {
    updateTableColumnProperties: {
      tableStartLocation: { index: 4, tabId: "tab-columns" },
      columnIndices: [0, 1, 2],
      tableColumnProperties: { widthType: "EVENLY_DISTRIBUTED" },
      fields: "widthType"
    }
  });
});

run("Docs API sets border widths on every top-level table", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-all-borders" },
    documentTab: { body: { content: [
      { startIndex: 4, endIndex: 20, table: { tableRows: [] } },
      { startIndex: 20, endIndex: 25, paragraph: {} },
      { startIndex: 26, endIndex: 50, table: { tableRows: [] } }
    ] } }
  }] };
  activeDocsApiRequests = [];
  assert.equal(context.vtSetAllTableBorderWidths_(1.5), "2 top-level table(s) set to 1.5 pt solid black borders");
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests)), [
    { updateTableCellStyle: {
      tableStartLocation: { index: 4, tabId: "tab-all-borders" },
      tableCellStyle: {
        borderRight: { color: { color: { rgbColor: { red: 0, green: 0, blue: 0 } } }, width: { magnitude: 1.5, unit: "PT" }, dashStyle: "SOLID" },
        borderLeft: { color: { color: { rgbColor: { red: 0, green: 0, blue: 0 } } }, width: { magnitude: 1.5, unit: "PT" }, dashStyle: "SOLID" },
        borderBottom: { color: { color: { rgbColor: { red: 0, green: 0, blue: 0 } } }, width: { magnitude: 1.5, unit: "PT" }, dashStyle: "SOLID" },
        borderTop: { color: { color: { rgbColor: { red: 0, green: 0, blue: 0 } } }, width: { magnitude: 1.5, unit: "PT" }, dashStyle: "SOLID" }
      },
      fields: "borderRight,borderLeft,borderBottom,borderTop"
    } },
    { updateTableCellStyle: {
      tableStartLocation: { index: 26, tabId: "tab-all-borders" },
      tableCellStyle: {
        borderRight: { color: { color: { rgbColor: { red: 0, green: 0, blue: 0 } } }, width: { magnitude: 1.5, unit: "PT" }, dashStyle: "SOLID" },
        borderLeft: { color: { color: { rgbColor: { red: 0, green: 0, blue: 0 } } }, width: { magnitude: 1.5, unit: "PT" }, dashStyle: "SOLID" },
        borderBottom: { color: { color: { rgbColor: { red: 0, green: 0, blue: 0 } } }, width: { magnitude: 1.5, unit: "PT" }, dashStyle: "SOLID" },
        borderTop: { color: { color: { rgbColor: { red: 0, green: 0, blue: 0 } } }, width: { magnitude: 1.5, unit: "PT" }, dashStyle: "SOLID" }
      },
      fields: "borderRight,borderLeft,borderBottom,borderTop"
    } }
  ]);
  assert.throws(() => context.vtSetAllTableBorderWidths_(3.5), /0.5 through 3 pt/);
  activeDocsApiResource.tabs[0].documentTab.body.content = [{ startIndex: 0, endIndex: 1, paragraph: {} }];
  activeDocsApiRequests = [];
  assert.equal(context.vtSetAllTableBorderWidths_(1), "no top-level tables found in the first document tab");
  assert.equal(activeDocsApiRequests.length, 0);
});

run("Docs API can prevent first-table rows from splitting across pages", () => {
  activeDocsApiResource = { tabs: [{
    tabProperties: { tabId: "tab-rows" },
    documentTab: { body: { content: [{
      startIndex: 7, endIndex: 32, table: { columns: 2, tableRows: [
        { tableCells: [{ content: [] }, { content: [] }] },
        { tableCells: [{ content: [] }, { content: [] }] }
      ] }
    }] } }
  }] };
  activeDocsApiRequests = [];
  assert.match(context.vtSetFirstTableRowsPreventOverflow_(true), /will not split/);
  assert.deepEqual(JSON.parse(JSON.stringify(activeDocsApiRequests[0].request.requests[0])), {
    updateTableRowStyle: {
      tableStartLocation: { index: 7, tabId: "tab-rows" },
      rowIndices: [0, 1],
      tableRowStyle: { preventOverflow: true },
      fields: "preventOverflow"
    }
  });
  activeDocsApiRequests = [];
  assert.match(context.vtSetFirstTableRowsPreventOverflow_(false), /may split/);
  assert.equal(activeDocsApiRequests[0].request.requests[0].updateTableRowStyle.tableRowStyle.preventOverflow, false);
});
