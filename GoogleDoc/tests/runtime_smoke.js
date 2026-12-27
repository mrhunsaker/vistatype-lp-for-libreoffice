"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const types = { BODY: "BODY", PARAGRAPH: "PARAGRAPH", TEXT: "TEXT" };

class Text {
  constructor(value) { this.value = value; }
  getType() { return types.TEXT; }
  asText() { return this; }
  getText() { return this.value; }
  replaceText(pattern, replacement) {
    this.value = this.value.replace(new RegExp(pattern, "g"), replacement);
    return this;
  }
}
class Paragraph {
  constructor(value) { this.text = new Text(value); }
  getType() { return types.PARAGRAPH; }
  getText() { return this.text.getText(); }
  getNumChildren() { return 1; }
  getChild() { return this.text; }
  asParagraph() { return this; }
}
class Body {
  constructor(lines) { this.children = lines.map(line => new Paragraph(line)); }
  getType() { return types.BODY; }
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
}
let activeBody;
const context = {
  DocumentApp: {
    ElementType: types,
    getActiveDocument: () => ({ getBody: () => activeBody })
  },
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

run("spacing cleanup collapses tabs, repeated spaces, and nonbreaking spaces", () => {
  activeBody = new Body(["  Alpha\t\tBeta   ", "Gamma\u00a0Delta"]);
  context.vtCleanupSpacing_();
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["Alpha Beta", "Gamma Delta"]);
});
run("typography cleanup converts common fractions, ellipses, and double hyphens", () => {
  activeBody = new Body(["1/2, 1/4, 3/4 ... -- done"]);
  context.vtCleanupTypography_();
  assert.equal(activeBody.getText(), "½, ¼, ¾ … — done");
});
run("empty paragraph cleanup preserves nonempty content and one remaining paragraph", () => {
  activeBody = new Body(["Keep", "   ", "Also keep"]);
  assert.equal(context.vtRemoveEmptyParagraphs_(), 1);
  assert.deepEqual(activeBody.children.map(p => p.getText()), ["Keep", "Also keep"]);
  activeBody = new Body(["   "]);
  assert.equal(context.vtRemoveEmptyParagraphs_(), 0);
});
run("page marker validation counts markers and flags missing numeric values", () => {
  activeBody = new Body(["Reference $pg 12", "Missing $pg", "Another $pg 3"]);
  assert.equal(context.vtValidatePageTags_(), "3 markers; 1 missing numeric values");
});
