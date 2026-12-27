#!/usr/bin/env python3
"""Generate editable Google Docs user-guide and starter-template DOCX files."""
import argparse
import os
import re
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt, RGBColor

FONT = "Atkinson Hyperlegible Next"

def configure(doc):
    sec=doc.sections[0]
    sec.top_margin=sec.bottom_margin=sec.left_margin=sec.right_margin=Inches(.75)
    normal=doc.styles["Normal"]
    normal.font.name=FONT
    normal.font.size=Pt(16)
    normal.paragraph_format.line_spacing=1.2
    normal.paragraph_format.space_after=Pt(8)
    for name,size,color in [
        ("Title",30,RGBColor(103,78,167)),("Subtitle",20,RGBColor(127,96,0)),
        ("Heading 1",25,RGBColor(127,96,0)),("Heading 2",21,RGBColor(56,118,29)),
        ("Heading 3",19,RGBColor(103,78,167))]:
        style=doc.styles[name]
        style.font.name=FONT
        style.font.size=Pt(size)
        style.font.bold=name!="Subtitle"
        style.font.color.rgb=color

def bullet(doc,text):
    doc.add_paragraph(text,style="List Bullet")

def clean_inline(text):
    return re.sub(r"[*`]", "", text)

def build_guide(path):
    doc=Document()
    configure(doc)
    source=os.path.join(os.path.dirname(__file__),"..","docs","user-guide.md")
    with open(source,encoding="utf-8") as stream:
        lines=stream.read().splitlines()
    for line in lines:
        if line.startswith("# "):
            p=doc.add_paragraph(style="Title")
            p.alignment=WD_ALIGN_PARAGRAPH.CENTER
            p.add_run(clean_inline(line[2:]))
        elif line.startswith("## "):
            doc.add_heading(clean_inline(line[3:]),level=1)
        elif line.startswith("- "):
            bullet(doc,clean_inline(line[2:]))
        elif line.strip():
            doc.add_paragraph(clean_inline(line.strip()))
    doc.save(path)

def build_template(path):
    doc=Document()
    configure(doc)
    p=doc.add_paragraph(style="Title")
    p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    p.add_run("Document Title")
    p=doc.add_paragraph(style="Subtitle")
    p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    p.add_run("Prepared with VistaType Large Print")
    p=doc.add_paragraph()
    p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    p.add_run("Author or organization").italic=True
    doc.add_paragraph("Replace this page with your title-page information.")
    doc.add_page_break()
    doc.add_heading("How to use this template",level=1)
    doc.add_paragraph("Replace placeholder text with your content. Use built-in heading styles to preserve a clear structure. Review page layout after editing.")
    doc.add_heading("Main section",level=1)
    doc.add_paragraph("Replace this paragraph with body text. The template uses a large-print body size and increased line spacing.")
    doc.add_heading("Subsection",level=2)
    doc.add_paragraph("Add supporting information here.")
    doc.add_heading("Lists",level=2)
    bullet(doc,"Use short, clearly separated list items.")
    bullet(doc,"Keep each item focused on one idea.")
    doc.add_heading("Tables",level=2)
    table=doc.add_table(rows=2,cols=2)
    table.style="Table Grid"
    for cell,text in zip(table.rows[0].cells,("Heading","Details")):
        cell.text=text
    for cell,text in zip(table.rows[1].cells,("Example","Replace with your information")):
        cell.text=text
    for cell in table.rows[0].cells:
        for run in cell.paragraphs[0].runs:
            run.bold=True
            run.font.name=FONT
            run.font.size=Pt(16)
            run.font.color.rgb=RGBColor(103,78,167)
    doc.add_paragraph("Before distributing, review tables, images, headers, footers, page breaks, and page count.")
    doc.save(path)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--output-dir",required=True)
    args=parser.parse_args()
    os.makedirs(args.output_dir,exist_ok=True)
    guide=os.path.join(args.output_dir,"VistaType-Google-Docs-User-Guide.docx")
    template=os.path.join(args.output_dir,"VistaType-Google-Docs-Template.docx")
    build_guide(guide)
    build_template(template)
    print(guide)
    print(template)

if __name__=="__main__":
    main()
