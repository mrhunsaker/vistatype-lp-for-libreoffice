import os, tempfile, unittest
from docx import Document
from templates.build_assets import build_guide, build_template
class BuildAssetsTests(unittest.TestCase):
    def test_guide_contains_install_and_limitations(self):
        with tempfile.TemporaryDirectory() as folder:
            path=os.path.join(folder,"guide.docx");build_guide(path)
            text="\n".join(p.text for p in Document(path).paragraphs)
            self.assertIn("VistaType Large Print",text);self.assertIn("Install the add-on source",text)
            self.assertIn("Review and limitations",text)
    def test_template_has_large_print_styles_and_table(self):
        with tempfile.TemporaryDirectory() as folder:
            path=os.path.join(folder,"template.docx");build_template(path)
            doc=Document(path);text="\n".join(p.text for p in doc.paragraphs)
            self.assertIn("Document Title",text);self.assertIn("Main section",text)
            self.assertGreaterEqual(len(doc.tables),1);self.assertEqual(doc.styles["Normal"].font.size.pt,16)
if __name__=="__main__":unittest.main()
