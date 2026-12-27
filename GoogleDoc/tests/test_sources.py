import json
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]

class SourceIntegrityTests(unittest.TestCase):
    def test_manifest_has_docs_homepage(self):
        manifest = json.loads((ROOT / "appsscript.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest["addOns"]["docs"]["homepageTrigger"]["runFunction"], "onHomepage")

    def test_every_card_action_has_a_handler(self):
        source = (ROOT / "Code.gs").read_text(encoding="utf-8")
        modules = "\n".join(p.read_text(encoding="utf-8") for p in (ROOT / "modules").glob("*.gs"))
        actions = re.findall(r'vtButton_\("[^"]+","([A-Za-z0-9_]+)"\)', source)
        handlers = set(re.findall(r'function\s+([A-Za-z0-9_]+)\s*\(', source))
        missing = sorted(set(actions) - handlers)
        self.assertEqual(missing, [], "Missing CardService handlers: " + ", ".join(missing))
        for required in ["vtApplyLargePrint_", "vtCleanupAll_", "vtBandTables_", "vtCompatibilityReport_"]:
            self.assertIn(required, modules + source)

    def test_local_docs_and_matrix_exist(self):
        self.assertTrue((ROOT / "README.md").is_file())
        self.assertTrue((ROOT / "docs" / "user-guide.md").is_file())
        self.assertTrue((ROOT / "docs" / "porting-matrix.md").is_file())

if __name__ == "__main__":
    unittest.main()
