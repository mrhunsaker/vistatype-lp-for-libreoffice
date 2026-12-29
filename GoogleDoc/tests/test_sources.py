import json
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
SOURCE_FILES = [ROOT / "Code.gs"] + sorted((ROOT / "modules").glob("*.gs"))

class SourceIntegrityTests(unittest.TestCase):
    def test_manifest_has_docs_homepage(self):
        manifest = json.loads((ROOT / "appsscript.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest["runtimeVersion"], "V8")
        self.assertEqual(manifest["addOns"]["docs"]["homepageTrigger"]["runFunction"], "onHomepage")
        self.assertIn("https://www.googleapis.com/auth/documents.currentonly", manifest["oauthScopes"])
        self.assertIn({"userSymbol": "Docs", "serviceId": "docs", "version": "v1"}, manifest["dependencies"]["enabledAdvancedServices"])

    def test_every_card_action_has_a_handler(self):
        source = (ROOT / "Code.gs").read_text(encoding="utf-8")
        modules = "\n".join(p.read_text(encoding="utf-8") for p in SOURCE_FILES[1:])
        actions = re.findall(r'vtButton_\("[^"]+","([A-Za-z0-9_]+)"\)', source)
        handlers = set(re.findall(r'function\s+([A-Za-z0-9_]+)\s*\(', source))
        self.assertTrue(actions, "No CardService actions discovered")
        self.assertEqual(len(actions), len(set(actions)), "Duplicate CardService actions found")
        self.assertEqual(sorted(set(actions) - handlers), [])
        self.assertIn("setSelectedTextSize", actions)
        self.assertIn("cleanupOrdinals", actions)
        self.assertIn("cleanupItalicsApprox", actions)
        self.assertIn("cleanupUnderlinedTabs", actions)
        self.assertIn("cleanupTabSpaceCombinations", actions)
        self.assertIn("cleanupBlankParagraphRuns", actions)
        self.assertIn("inspectLargePrintSettings", actions)
        self.assertIn("insertCountedFillInLine", actions)
        self.assertIn("insertFillInLineAtCursor", actions)
        self.assertIn("insertFillInToMarginFallback", actions)
        self.assertIn("normalizeListIndents", actions)
        self.assertIn("paragraphTitleCase", actions)
        self.assertIn("refPagesRemoveTag", actions)
        self.assertIn("refPagesColorTags", actions)
        self.assertIn("refPagesCount", actions)
        self.assertIn("linksShowAddressesClickable", actions)
        self.assertIn("tableCheckIntegrity", actions)
        self.assertIn("tableColorRemove", actions)
        self.assertIn("tableRemoveBlankLinesBefore", actions)
        self.assertIn("tableCleanText", actions)
        self.assertIn("tableToColumnText", actions)
        self.assertIn("tableRowsToText", actions)
        self.assertIn("tableHeaderRowsToText", actions)
        self.assertIn("tableReflowTwoColumns", actions)
        self.assertIn("tableReflowThreeColumns", actions)
        for action in ["docsAppendHeader", "docsAppendFooter", "docsRemoveHeadersFooters", "docsProtectHeadingPagination", "docsAppendNextPageSection", "docsAppendContinuousSection", "docsStyleTableHeader", "docsBandTableRows", "docsDistributeTableColumns", "docsSetAllTableBorderWidths", "docsKeepTableRowsTogether", "docsAllowTableRowsToSplit"]:
            self.assertIn(action, actions)
        self.assertIn("pageSetTabletPreset", actions)
        for required in ["vtApplyLargePrint_", "vtInspectLargePrintSettings_", "vtInsertCountedFillInLine_", "vtInsertFillInLineAtCursor_", "vtInsertFillInToMarginFallback_", "vtSetListParagraphIndents_", "vtApplyTitleCaseToSelection_", "vtRemoveSelectedPageTags_", "vtColorPageTagsRed_", "vtCountPageTagParagraphs_", "vtCleanupOrdinals_", "vtConvertItalicsToSolidUnderline_", "vtReplaceUnderlinedTabs_", "vtRemoveTabSpaceCombinations_", "vtCollapseBlankParagraphRuns_", "vtCleanupAll_", "vtBandTables_", "vtCompatibilityReport_", "vtTableIntegrityReport_", "vtTableRowsToText_", "vtTableHeaderRowsToText_", "vtSetSelectedTextSize_", "vtPinFirstTableHeaderRows_", "vtSetPageColumns_", "vtSetPagePreset_", "vtAppendHeaderFooterText_", "vtInsertSectionBreak_", "vtFormatFirstTableHeaderApi_", "vtBandFirstTableRowsApi_", "vtDistributeFirstTableColumnsEvenly_", "vtSetAllTableBorderWidths_", "vtSetFirstTableRowsPreventOverflow_", "vtDocsApiIsPageless_"]:
            self.assertIn(required, modules + source)

    def test_all_internal_helpers_are_defined(self):
        source = "\n".join(p.read_text(encoding="utf-8") for p in SOURCE_FILES)
        defined = set(re.findall(r'function\s+(vt[A-Za-z0-9]+_)\s*\(', source))
        referenced = set(re.findall(r'\b(vt[A-Za-z0-9]+_)\b', source))
        self.assertEqual(sorted(referenced - defined), [])

    def test_expected_modules_and_local_docs_exist(self):
        for name in ["cleanup.gs", "formatting.gs", "tables.gs", "graphics_lists.gs", "references.gs", "compatibility.gs", "docs_api.gs"]:
            self.assertTrue((ROOT / "modules" / name).is_file(), name)
        for path in ["README.md", "CHANGELOG.md", "docs/user-guide.md", "docs/porting-matrix.md", "docs/command-parity-audit.json", "docs/table-conversion-boundaries.md", "docs/community.md"]:
            self.assertTrue((ROOT / path).is_file(), path)

    def test_line_spacing_uses_documentapp_multiplier(self):
        formatting = (ROOT / "modules" / "formatting.gs").read_text(encoding="utf-8")
        self.assertIn("setLineSpacing(1.2)", formatting)
        cleanup = (ROOT / "modules" / "cleanup.gs").read_text(encoding="utf-8")
        self.assertNotIn("vtRemoveEmptyParagraphs_()", cleanup.split("function vtCleanupAll_()", 1)[1].split("}", 1)[0])
        self.assertNotIn("setLineSpacing(120)", formatting)

    def test_whitespace_and_page_marker_regexes_are_valid(self):
        cleanup = (ROOT / "modules" / "cleanup.gs").read_text(encoding="utf-8")
        tables = (ROOT / "modules" / "tables.gs").read_text(encoding="utf-8")
        references = (ROOT / "modules" / "references.gs").read_text(encoding="utf-8")
        self.assertIn(r"replace(/[\s\u200B\u00A0]/g", cleanup)
        self.assertIn(r"replace(/[\s\u00A0]/g", tables)
        self.assertIn(r"/\$pg(?:\s+", references)

    def test_release_workflow_keeps_all_three_product_assets(self):
        workflow = (ROOT.parent / ".github" / "workflows" / "release.yml").read_text(encoding="utf-8")
        self.assertIn("needs: [libreoffice, openoffice, google_docs]", workflow)
        self.assertIn("VistaType-LargePrint-Google-Docs-Addon-", workflow)
        self.assertIn("CHANGELOG.md", workflow)
        self.assertIn("VistaType-Google-Docs-User-Guide.pdf", workflow)
        self.assertIn("VistaType-Google-Docs-Template.docx", workflow)
        self.assertIn("sha256sum -- *.zip *.pdf *.docx", workflow)
        self.assertIn("Verify Google Docs release assets", workflow)
        self.assertIn("docs/porting-matrix.md docs/table-conversion-boundaries.md tools/build_assets.py", workflow)
        self.assertIn('grep -Fxq "docs/porting-matrix.md"', workflow)
        self.assertIn('grep -Fxq "docs/table-conversion-boundaries.md"', workflow)
        self.assertIn('test -s "VistaType-Google-Docs-User-Guide.pdf"', workflow)
        self.assertIn('test -s "VistaType-Google-Docs-Template.docx"', workflow)
        self.assertIn("LargePrintTemplate_LO.ott", workflow)
        self.assertIn("LargePrintTemplate_OO.ott", workflow)
        self.assertIn("OpenOffice/Python27Version/release/README.txt", workflow)

    def test_readme_describes_google_docs_status_and_deployment(self):
        readme = (ROOT.parent / "README.md").read_text(encoding="utf-8")
        self.assertIn("Google Docs integration is an **active native Apps Script add-on**", readme)
        self.assertIn("not a one-click installer", readme)
        self.assertIn("These checks do not substitute for a live Google Workspace test deployment", readme)

    def test_large_print_styling_does_not_change_page_geometry(self):
        formatting = (ROOT / "modules" / "formatting.gs").read_text(encoding="utf-8")
        code = (ROOT / "Code.gs").read_text(encoding="utf-8")
        apply_body = formatting.split("function vtApplyLargePrint_(size)", 1)[1].split("\nfunction ", 1)[0]
        prepare_body = code.split("function prepareDocument(e)", 1)[1].split("\nfunction ", 1)[0]
        self.assertNotIn("setMargin", apply_body)
        self.assertIn("vtSetMargins_(54)", prepare_body)

    def test_destructive_table_conversions_preflight_and_rollback(self):
        tables = (ROOT / "modules" / "tables.gs").read_text(encoding="utf-8")
        self.assertIn("vtTableTextMatrix_(table)", tables)
        self.assertIn("vtTableCellUnsupportedContent_(cell)", tables)
        self.assertIn("Preflight every eligible table before replacing any table", tables)
        self.assertIn("vtReplaceFirstTableWithParagraphs_(source,lines)", tables)
        self.assertIn("source.body.removeChild(replacement)", tables)


    def test_repository_community_policies_and_templates_exist(self):
        for path in [
            "CODE_OF_CONDUCT.md",
            "CONTRIBUTING.md",
            "GOVERNANCE.md",
            "SECURITY.md",
            "SUPPORT.md",
            ".github/PULL_REQUEST_TEMPLATE.md",
            ".github/ISSUE_TEMPLATE/bug_report.md",
            ".github/ISSUE_TEMPLATE/feature_request.md",
        ]:
            self.assertTrue((ROOT.parent / path).is_file(), path)
        mkdocs = (ROOT.parent / "LibreOffice" / "mkdocs.yml").read_text(encoding="utf-8")
        self.assertIn("Contributing and project policies: community.md", mkdocs)
        self.assertTrue((ROOT.parent / "LibreOffice" / "docs" / "community.md").is_file())
        index = (ROOT.parent / "LibreOffice" / "docs" / "index.md").read_text(encoding="utf-8")
        self.assertIn("Contributing guide", index)

if __name__ == "__main__":
    unittest.main()
