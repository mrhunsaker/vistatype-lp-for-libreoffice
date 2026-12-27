#!/usr/bin/env python3
"""Generate Google Docs add-on user-guide and starter-template DOCX assets."""
import argparse, os, re
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt, RGBColor
FONT="Atkinson Hyperlegible Next"
def configure(doc):
    sec=doc.sections[0]
    sec.top_margin=sec.bottom_margin=sec.left_margin=sec.right_margin=Inches(.75)
    normal=doc.styles["Normal"];normal.font.name=FONT;normal.font.size=Pt(16)
    normal.paragraph_format.line_spacing=1.2;normal.paragraph_format.space_after=Pt(8)
    for name,size,color in [("Title",30,RGBColor(103,78,167)),("Heading 1",25,RGBColor(127,96,0)),("Heading 2",21,RGBColor(56,118,29))]:
        st=doc.styles[name];st.font.name=FONT;st.font.size=Pt(size);st.font.bold=True;st.font.color.rgb=color
def plain(s): return s.replace("*","").replace("_","")
def build_guide(path):
    doc=Document();configure(doc)
    source=os.path.join(os.path.dirname(__file__),"..","docs","user-guide.md")
    with open(source,encoding="utf-8") as f: lines=f.read().splitlines()
    for line in lines:
        if line.startswith("# "):
            p=doc.add_paragraph(style="Title");p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.add_run(plain(line[2:]))
        elif line.startswith("## "): doc.add_heading(plain(line[3:]),level=1)
        elif line.startswith("### "): doc.add_heading(plain(line[4:]),level=2)
        elif line.startswith("- "): doc.add_paragraph(plain(line[2:]),style="List Bullet")
        elif line.strip()=="---": doc.add_page_break()
        elif line.strip(): doc.add_paragraph(plain(line.strip()))
    doc.save(path)
def build_template(path):
    doc=Document();configure(doc)
    p=doc.add_paragraph(style="Title");p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.add_run("Document Title")
    p=doc.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    r=p.add_run("Prepared with VistaType Large Print");r.bold=True;r.font.size=Pt(20);r.font.color.rgb=RGBColor(103,78,167)
    p=doc.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.add_run("Author or organization")
    doc.add_paragraph("Replace this page with your title-page information.");doc.add_page_break()
    doc.add_heading("How to use this template",level=1)
    doc.add_paragraph("Use built-in heading styles and replace all placeholder text. Review page layout after editing.")
    doc.add_heading("Main section",level=1)
    doc.add_paragraph("Replace this paragraph with your content. Body text uses a 16 pt large-print baseline.")
    doc.add_heading("Subsection",level=2);doc.add_paragraph("Add supporting information here.")
    doc.add_heading("Lists",level=2)
    doc.add_paragraph("Keep each item focused on one idea.",style="List Bullet")
    doc.add_paragraph("Use short, clearly separated list items.",style="List Bullet")
    doc.add_heading("Table",level=2)
    table=doc.add_table(rows=2,cols=2);table.style="Table Grid"
    for cell,value in zip(table.rows[0].cells,("Heading","Details")):cell.text=value
    for cell,value in zip(table.rows[1].cells,("Example","Replace with your information")):cell.text=value
    for cell in table.rows[0].cells:
        for run in cell.paragraphs[0].runs:run.bold=True;run.font.color.rgb=RGBColor(103,78,167)
    doc.add_paragraph("Before distributing, inspect headings, tables, lists, images, headers, footers, and pagination.")
    doc.save(path)
def main():
    p=argparse.ArgumentParser();p.add_argument("--output-dir",required=True);a=p.parse_args()
    os.makedirs(a.output_dir,exist_ok=True)
    guide=os.path.join(a.output_dir,"VistaType-Google-Docs-User-Guide.docx")
    template=os.path.join(a.output_dir,"VistaType-Google-Docs-Template.docx")
    build_guide(guide);build_template(template);print(guide);print(template)
if __name__=="__main__":main()
