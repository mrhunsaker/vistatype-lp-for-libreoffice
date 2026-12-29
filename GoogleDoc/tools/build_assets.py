#!/usr/bin/env python3
"""Generate Google Docs add-on user-guide and VistaType starter-template DOCX assets."""
import argparse
import os

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

FONT = "Atkinson Hyperlegible Next"
BODY_SIZE = 18
COLORS = {
    "h1": "7F6000",
    "h2": "38761D",
    "h3": "674EA7",
    "h4": "3D85C6",
    "yellow": "FFFF5B",
    "white": "FFFFFF",
    "black": "000000",
    "gray": "D9D9D9",
    "caption": "555555",
}


def set_run_font(run, size=None, color=None, bold=None, italic=None):
    run.font.name = FONT
    rpr = run._element.get_or_add_rPr()
    rfonts = rpr.rFonts
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.insert(0, rfonts)
    for key in ("ascii", "hAnsi", "eastAsia", "cs"):
        rfonts.set(qn("w:" + key), FONT)
    if size is not None:
        run.font.size = Pt(size)
    if color is not None:
        run.font.color.rgb = RGBColor.from_string(color)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def set_cell_shading(cell, fill):
    tcpr = cell._tc.get_or_add_tcPr()
    shading = tcpr.find(qn("w:shd"))
    if shading is None:
        shading = OxmlElement("w:shd")
        tcpr.append(shading)
    shading.set(qn("w:fill"), fill)
    shading.set(qn("w:val"), "clear")


def set_cell_borders(cell, color=COLORS["black"], size="6"):
    tcpr = cell._tc.get_or_add_tcPr()
    borders = tcpr.first_child_found_in("w:tcBorders")
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tcpr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = "w:" + edge
        element = borders.find(qn(tag))
        if element is None:
            element = OxmlElement(tag)
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), size)
        element.set(qn("w:space"), "0")
        element.set(qn("w:color"), color)


def set_cell_margins(cell, top=100, start=120, bottom=100, end=120):
    tc = cell._tc
    tcpr = tc.get_or_add_tcPr()
    margins = tcpr.first_child_found_in("w:tcMar")
    if margins is None:
        margins = OxmlElement("w:tcMar")
        tcpr.append(margins)
    for edge, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = margins.find(qn("w:" + edge))
        if node is None:
            node = OxmlElement("w:" + edge)
            margins.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def repeat_table_header(row):
    trpr = row._tr.get_or_add_trPr()
    marker = OxmlElement("w:tblHeader")
    marker.set(qn("w:val"), "true")
    trpr.append(marker)


def configure(doc):
    """Apply the Google Docs add-on's 18 pt large-print baseline and page geometry."""
    for section in doc.sections:
        section.page_width = Inches(8.5)
        section.page_height = Inches(11)
        section.top_margin = section.bottom_margin = Inches(0.75)
        section.left_margin = section.right_margin = Inches(0.75)
        section.header_distance = Inches(0.35)
        section.footer_distance = Inches(0.35)

    normal = doc.styles["Normal"]
    normal.font.name = FONT
    normal.font.size = Pt(BODY_SIZE)
    normal.paragraph_format.line_spacing = 1.2
    normal.paragraph_format.space_after = Pt(8)
    normal.paragraph_format.widow_control = True

    # These sizes mirror vtApplyLargePrint_ at its default 18 pt body size:
    # Title +14, H1 +10, H2 +7, H3 +5, H4/H5 +3.
    heading_specs = [
        ("Title", 32, COLORS["h3"], 0, 12),
        ("Subtitle", 24, COLORS["h3"], 0, 12),
        ("Heading 1", 28, COLORS["h1"], 18, 8),
        ("Heading 2", 25, COLORS["h2"], 12, 8),
        ("Heading 3", 23, COLORS["h3"], 12, 8),
        ("Heading 4", 21, COLORS["h4"], 12, 8),
        ("Heading 5", 21, COLORS["h4"], 12, 8),
        ("Heading 6", 20, COLORS["h4"], 12, 8),
    ]
    for name, size, color, before, after in heading_specs:
        style = doc.styles[name]
        style.font.name = FONT
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor.from_string(color)
        style.paragraph_format.line_spacing = 1.2
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True
        style.paragraph_format.keep_together = True

    for name in ("List Bullet", "List Number"):
        style = doc.styles[name]
        style.font.name = FONT
        style.font.size = Pt(BODY_SIZE)
        style.paragraph_format.line_spacing = 1.2
        style.paragraph_format.space_after = Pt(6)
        style.paragraph_format.left_indent = Inches(0.35)
        style.paragraph_format.first_line_indent = Inches(-0.2)

    caption = doc.styles["Caption"]
    caption.font.name = FONT
    caption.font.size = Pt(14)
    caption.font.italic = True
    caption.font.color.rgb = RGBColor.from_string(COLORS["caption"])
    caption.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    caption.paragraph_format.space_before = Pt(6)
    caption.paragraph_format.space_after = Pt(10)
    caption.paragraph_format.line_spacing = 1.2

    header = doc.sections[0].header.paragraphs[0]
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    header.paragraph_format.space_after = Pt(0)
    run = header.add_run("VISTATYPE  |  LARGE PRINT")
    set_run_font(run, 10, COLORS["h3"], bold=True)

    footer = doc.sections[0].footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    footer.paragraph_format.space_before = Pt(0)
    run = footer.add_run("Atkinson Hyperlegible Next  •  18 pt body template")
    set_run_font(run, 10, COLORS["caption"])


def plain(value):
    return value.replace("*", "").replace("_", "")


def build_guide(path):
    doc = Document()
    configure(doc)
    source = os.path.join(os.path.dirname(__file__), "..", "docs", "user-guide.md")
    with open(source, encoding="utf-8") as stream:
        lines = stream.read().splitlines()
    for line in lines:
        if line.startswith("# "):
            p = doc.add_paragraph(style="Title")
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.add_run(plain(line[2:]))
        elif line.startswith("## "):
            doc.add_heading(plain(line[3:]), level=1)
        elif line.startswith("### "):
            doc.add_heading(plain(line[4:]), level=2)
        elif line.startswith("- "):
            doc.add_paragraph(plain(line[2:]), style="List Bullet")
        elif line.strip() == "---":
            doc.add_page_break()
        elif line.strip():
            doc.add_paragraph(plain(line.strip()))
    doc.save(path)


def add_styled_table(doc):
    table = doc.add_table(rows=4, cols=2)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True
    table.style = "Table Grid"
    values = [
        ("Topic", "Large-print treatment"),
        ("Body text", "18 pt Atkinson Hyperlegible Next"),
        ("Line spacing", "1.2; 8 pt after paragraphs"),
        ("Page margins", "0.75 inch on all sides"),
    ]
    for row_index, values_row in enumerate(values):
        row = table.rows[row_index]
        if row_index == 0:
            repeat_table_header(row)
        for cell, value in zip(row.cells, values_row):
            cell.text = value
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_shading(cell, COLORS["yellow"] if row_index % 2 == 0 else COLORS["white"])
            set_cell_borders(cell)
            set_cell_margins(cell)
            for paragraph in cell.paragraphs:
                paragraph.paragraph_format.space_after = Pt(2)
                paragraph.paragraph_format.line_spacing = 1.15
                for run in paragraph.runs:
                    set_run_font(run, 16 if row_index == 0 else BODY_SIZE, bold=(row_index == 0))
    return table


def build_template(path):
    doc = Document()
    configure(doc)

    p = doc.add_paragraph(style="Title")
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(96)
    p.add_run("Document Title")

    p = doc.add_paragraph(style="Subtitle")
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("Prepared with VistaType Large Print")
    set_run_font(run, 24, COLORS["h3"], bold=True)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(24)
    run = p.add_run("Author or organization  •  Publication date")
    set_run_font(run, BODY_SIZE, COLORS["black"])

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(72)
    run = p.add_run("Replace this page with your title-page information.")
    set_run_font(run, 14, COLORS["caption"], italic=True)
    doc.add_page_break()

    doc.add_heading("How to use this template", level=1)
    doc.add_paragraph(
        "Use the built-in heading styles, replace all placeholder text, and keep "
        "the document's reading order logical. The default body style is 18 pt "
        "Atkinson Hyperlegible Next with 1.2 line spacing and 8 pt after paragraphs."
    )
    doc.add_paragraph(
        "The page is US Letter with 0.75-inch margins. Google Docs may repaginate "
        "after conversion or font substitution; inspect the complete document before printing."
    )

    doc.add_heading("Main section", level=1)
    doc.add_paragraph(
        "Replace this paragraph with your content. Body text uses an 18 pt large-print "
        "baseline. Keep paragraphs focused and use descriptive headings to make the "
        "document easier to navigate."
    )

    doc.add_heading("Subsection", level=2)
    doc.add_paragraph("Add supporting information here. Use Heading 2 for a subsection.")

    doc.add_heading("Lists", level=2)
    doc.add_paragraph("Keep each item focused on one idea.", style="List Bullet")
    doc.add_paragraph("Use short, clearly separated list items.", style="List Bullet")
    doc.add_paragraph("Use numbered lists when sequence or priority matters.", style="List Number")

    doc.add_heading("Table", level=2)
    add_styled_table(doc)

    doc.add_heading("Image and caption", level=2)
    placeholder = doc.add_table(rows=1, cols=1)
    placeholder.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = placeholder.cell(0, 0)
    cell.text = "Insert an inline image here"
    set_cell_shading(cell, "F2F2F2")
    set_cell_borders(cell, color="808080", size="8")
    set_cell_margins(cell, top=360, start=180, bottom=360, end=180)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for run in p.runs:
        set_run_font(run, BODY_SIZE, COLORS["caption"], italic=True)
    caption = doc.add_paragraph(style="Caption")
    caption.add_run("Figure 1. Replace with a concise description of the image.")

    doc.add_heading("Before distribution", level=1)
    doc.add_paragraph(
        "Inspect headings, tables, lists, images, captions, headers, footers, and pagination. "
        "Confirm the font is available in the target Google Docs environment. Add dynamic "
        "page numbers in Google Docs after conversion if they are required."
    )
    doc.save(path)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", required=True)
    args = parser.parse_args()
    os.makedirs(args.output_dir, exist_ok=True)
    guide = os.path.join(args.output_dir, "VistaType-Google-Docs-User-Guide.docx")
    template = os.path.join(args.output_dir, "VistaType-Google-Docs-Template.docx")
    build_guide(guide)
    build_template(template)
    print(guide)
    print(template)


if __name__ == "__main__":
    main()
