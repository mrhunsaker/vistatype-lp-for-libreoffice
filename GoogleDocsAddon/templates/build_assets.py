#!/usr/bin/env python3
"""Generate editable Google Docs user-guide and starter-template DOCX files."""
import argparse
import os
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
        st=doc.styles[name];st.font.name=FONT;st.font.size=Pt(size)
        st.font.bold=name!="Subtitle";st.font.color.rgb=color

def title(doc,main,sub):
    p=doc.add_paragraph(style="Title");p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.add_run(main)
    p=doc.add_paragraph(style="Subtitle");p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.add_run(sub)

def bullet(doc,text):doc.add_paragraph(text,style="List Bullet")

def build_guide(path):
    d=Document();configure(d);title(d,"VistaType Large Print","Google Docs Add-on — User Guide")
    d.add_paragraph("VistaType prepares Google Docs documents for readers who benefit from larger, clearer text. This edition is a native Google Apps Script add-on.")
    d.add_heading("Before you begin",1)
    for x in ["Make a copy of the source document before changing formatting.","Use Google Docs in a desktop browser.","Install Atkinson Hyperlegible Next if it is available in your font picker.","Review the entire document before printing or sharing."]:bullet(d,x)
    d.add_heading("Open VistaType",1);d.add_paragraph("Open a Google Doc where the add-on is installed. Choose Extensions > VistaType Large Print. The add-on home card also provides quick actions.")
    d.add_heading("Prepare a document",1);d.add_paragraph("Choose Prepare document (18 pt) and confirm. The add-on sets 0.75-inch margins, applies 18 pt body text, enlarges headings, applies VistaType heading colors, sets 120% line spacing, runs basic cleanup, and applies alternating yellow/white table-row backgrounds.")
    d.add_paragraph("Choose Convert to large print to enter a body size from 14 through 42 points. Heading sizes increase relative to the body size.")
    d.add_heading("Individual tools",1)
    bullet(d,"Clean text: normalize repeated spaces/tabs, punctuation spacing, zero-width spaces, common fractions, ellipses, and double hyphens.")
    bullet(d,"Apply table bands: alternate pale-yellow and white table-row backgrounds.")
    bullet(d,"Insert print-page marker: append a centered pink $pg N marker; move it to the correct print-page location.")
    d.add_heading("Starter template",1);d.add_paragraph("Upload the large-print DOCX starter template to Drive, open it with Google Docs, then choose File > Save as Google Docs. Make a copy for each new document.")
    d.add_heading("Review and limitations",1);d.add_paragraph("This initial edition does not provide automatic page presets or page-number detection, image resizing/captions, advanced table/list transformations, or full command parity. Review headings, tables, lists, images, headers/footers, page breaks, and page count. Export and inspect a PDF when exact pagination matters.")
    d.add_heading("Install the add-on source",1);d.add_paragraph("Create an Apps Script project, copy Code.gs, enable the appsscript.json manifest, save, and use Deploy > Test deployments with Google Docs selected. The ZIP is source code, not a Marketplace package. Marketplace publication requires separate Cloud/OAuth configuration and publisher review.")
    d.add_heading("Troubleshooting",1);d.add_paragraph("If the menu is missing, reload the document and confirm the test deployment is installed for the same account. If the font is unavailable, choose another readable font. If pagination changes, adjust page setup and review page breaks manually.")
    d.save(path)

def build_template(path):
    d=Document();configure(d);title(d,"Document Title","Prepared with VistaType Large Print")
    p=d.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.add_run("Author or organization").italic=True
    d.add_paragraph("Replace this page with your title-page information.");d.add_page_break()
    d.add_heading("How to use this template",1);d.add_paragraph("Replace placeholder text with your content. Use built-in heading styles to preserve a clear structure. Review page layout after editing.")
    d.add_heading("Main section",1);d.add_paragraph("Replace this paragraph with body text. The template uses a large-print body size and increased line spacing.")
    d.add_heading("Subsection",2);d.add_paragraph("Add supporting information here.")
    d.add_heading("Lists",2);bullet(d,"Use short, clearly separated list items.");bullet(d,"Keep each item focused on one idea.")
    d.add_heading("Tables",2);t=d.add_table(rows=2,cols=2);t.style="Table Grid"
    for c,s in zip(t.rows[0].cells,("Heading","Details")):c.text=s
    for c,s in zip(t.rows[1].cells,("Example","Replace with your information")):c.text=s
    for c in t.rows[0].cells:
        for r in c.paragraphs[0].runs:r.bold=True;r.font.name=FONT;r.font.size=Pt(16);r.font.color.rgb=RGBColor(103,78,167)
    d.add_paragraph("Before distributing, review tables, images, headers, footers, page breaks, and page count.");d.save(path)

def main():
    p=argparse.ArgumentParser();p.add_argument("--output-dir",required=True);a=p.parse_args()
    os.makedirs(a.output_dir,exist_ok=True)
    g=os.path.join(a.output_dir,"VistaType-Google-Docs-User-Guide.docx")
    t=os.path.join(a.output_dir,"VistaType-Google-Docs-Template.docx")
    build_guide(g);build_template(t);print(g);print(t)
if __name__=="__main__":main()
