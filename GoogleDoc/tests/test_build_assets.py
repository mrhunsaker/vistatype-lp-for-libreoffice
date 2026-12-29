import os
import tempfile
import unittest

from docx import Document
from docx.oxml.ns import qn

from tools.build_assets import build_guide, build_template


def cell_fill(cell):
    shading = cell._tc.tcPr.find(qn("w:shd"))
    return shading.get(qn("w:fill")) if shading is not None else None


class AssetTests(unittest.TestCase):
    def test_guide_has_feature_and_limitations_sections(self):
        with tempfile.TemporaryDirectory() as directory:
            path = os.path.join(directory, "guide.docx")
            build_guide(path)
            text = "\n".join(paragraph.text for paragraph in Document(path).paragraphs)
            self.assertIn("Known limitations", text)
            self.assertIn("Compatibility report", text)
            self.assertIn("Install from source", text)

    def test_template_matches_large_print_formatting_contract(self):
        with tempfile.TemporaryDirectory() as directory:
            path = os.path.join(directory, "template.docx")
            build_template(path)
            doc = Document(path)

            normal = doc.styles["Normal"]
            self.assertEqual(normal.font.name, "Atkinson Hyperlegible Next")
            self.assertEqual(normal.font.size.pt, 18)
            self.assertAlmostEqual(normal.paragraph_format.line_spacing, 1.2)
            self.assertEqual(normal.paragraph_format.space_after.pt, 8)

            section = doc.sections[0]
            self.assertAlmostEqual(section.page_width.inches, 8.5)
            self.assertAlmostEqual(section.page_height.inches, 11)
            for margin in (section.top_margin, section.bottom_margin,
                           section.left_margin, section.right_margin):
                self.assertAlmostEqual(margin.inches, 0.75)

            expected = {
                "Title": (32, "674EA7"),
                "Heading 1": (28, "7F6000"),
                "Heading 2": (25, "38761D"),
                "Heading 3": (23, "674EA7"),
                "Heading 4": (21, "3D85C6"),
                "Heading 5": (21, "3D85C6"),
            }
            for name, (size, color) in expected.items():
                style = doc.styles[name]
                self.assertEqual(style.font.size.pt, size, name)
                self.assertEqual(style.font.color.rgb.__str__(), color, name)
                self.assertTrue(style.paragraph_format.keep_with_next, name)

            self.assertGreaterEqual(len(doc.tables), 2)
            table = doc.tables[0]
            self.assertEqual(cell_fill(table.rows[0].cells[0]), "FFFF5B")
            self.assertEqual(cell_fill(table.rows[1].cells[0]), "FFFFFF")
            self.assertEqual(cell_fill(table.rows[2].cells[0]), "FFFF5B")
            self.assertEqual(table.rows[0].cells[0].paragraphs[0].runs[0].font.size.pt, 16)
            self.assertEqual(table.rows[1].cells[0].paragraphs[0].runs[0].font.size.pt, 18)
            self.assertIsNotNone(
                table.rows[0]._tr.get_or_add_trPr().find(qn("w:tblHeader"))
            )
            self.assertIn("VISTATYPE", doc.sections[0].header.paragraphs[0].text)
            self.assertIn("18 pt body template", doc.sections[0].footer.paragraphs[0].text)
            self.assertEqual(doc.styles["List Bullet"].font.size.pt, 18)
            self.assertEqual(doc.styles["Caption"].font.size.pt, 14)

            paragraphs = "\n".join(p.text for p in doc.paragraphs)
            self.assertIn("Main section", paragraphs)
            self.assertIn("Figure 1.", paragraphs)
            self.assertIn("Before distribution", paragraphs)


if __name__ == "__main__":
    unittest.main()
