# -*- coding: utf-8 -*-
"""Every command is in the user guide (needs Python 3, like the doc tools)."""
import io
import os
import sys
import unittest

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")


@unittest.skipIf(sys.version_info[0] == 2, "the documentation tools are Python 3")
class UserGuideTests(unittest.TestCase):
    def test_command_reference_is_complete_and_current(self):
        for folder in ("docs", os.path.join("extension", "Scripts", "python"), "python"):
            sys.path.insert(0, os.path.join(ROOT, folder))
        import command_reference
        macros = command_reference.toolbar.macros
        documented = [row[1] for _title, rows in command_reference.commands() for row in rows]
        self.assertEqual(sorted(documented), sorted(f.__name__ for f in macros.g_exportedScripts))
        with io.open(os.path.join(ROOT, "docs", "user-guide.md"), encoding="utf-8") as handle:
            self.assertEqual(handle.read(), command_reference.render()["user-guide.md"],
                             "run: make commands")


if __name__ == "__main__":
    unittest.main()
