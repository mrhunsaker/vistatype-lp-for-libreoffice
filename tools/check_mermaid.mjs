// Parse every Mermaid diagram in the repository's Markdown.
// npm install mermaid@11 jsdom@24 dompurify, then: node tools/check_mermaid.mjs
import { JSDOM } from "jsdom";
import fs from "fs";
import { execSync } from "child_process";

const dom = new JSDOM("<!doctype html><body></body>");
globalThis.window = dom.window;
globalThis.document = dom.window.document;
const createDOMPurify = (await import("dompurify")).default;
Object.assign(createDOMPurify, createDOMPurify(dom.window));
const mermaid = (await import("mermaid")).default;

const files = execSync("git ls-files '*.md'").toString().trim().split("\n");
let total = 0;
let bad = 0;
for (const file of files) {
  for (const match of fs.readFileSync(file, "utf8").matchAll(/(```|~~~)mermaid\n([\s\S]*?)\1/g)) {
    total += 1;
    try {
      await mermaid.parse(match[2]);
    } catch (error) {
      bad += 1;
      console.log(file, String(error.message).slice(0, 200));
    }
  }
}
console.log(`diagrams: ${total}, invalid: ${bad}`);
process.exit(bad ? 1 : 0);
