import os, tempfile, unittest
from docx import Document
from tools.build_assets import build_guide, build_template
class AssetTests(unittest.TestCase):
    def test_guide_has_feature_and_limitations_sections(self):
        with tempfile.TemporaryDirectory() as d:
            p=os.path.join(d,"guide.docx");build_guide(p)
            text="\n".join(x.text for x in Document(p).paragraphs)
            self.assertIn("Known limitations",text)
            self.assertIn("Compatibility report",text)
            self.assertIn("Install from source",text)
    def test_template_has_large_print_styles_and_table(self):
        with tempfile.TemporaryDirectory() as d:
            p=os.path.join(d,"template.docx");build_template(p)
            doc=Document(p)
            self.assertEqual(doc.styles["Normal"].font.size.pt,16)
            self.assertGreaterEqual(len(doc.tables),1)
            self.assertIn("Main section","\n".join(x.text for x in doc.paragraphs))
if __name__=="__main__":unittest.main()
