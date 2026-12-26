# -*- coding: utf-8 -*-
"""Rules specific to this Python 2.7 port."""
from __future__ import absolute_import, division, print_function, unicode_literals

import glob
import io
import os
import re
import unittest

import py2support  # noqa: F401
from vistatype_lp.compat import compat_round
from vistatype_lp.compat import re as unicode_re

PACKAGE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "python", "vistatype_lp")


class PortRuleTests(unittest.TestCase):
    def test_uno_type_names_are_wrapped_in_str(self):
        for path in glob.glob(os.path.join(str(PACKAGE), str("*.py"))):
            with io.open(path, encoding="utf-8") as handle:
                source = handle.read()
            if path.endswith(str("compat.py")):
                continue
            for call in re.finditer(r"uno\.(Enum|createUnoStruct)\((?!str\()", source):
                line = source[:call.start()].count("\n") + 1
                if "``" not in source.split("\n")[line - 1]:
                    self.fail("%s line %d: wrap the UNO type name in str()" % (path, line))

    def test_regular_expressions_match_unicode_and_whole_strings(self):
        self.assertTrue(unicode_re.match(r"a\sb", "a\u00a0b"))
        self.assertTrue(unicode_re.compile(r"\w+").fullmatch("\u00e9t\u00e9"))
        self.assertIsNone(unicode_re.fullmatch(r"a|ab", "abc"))

    def test_rounding_gives_whole_numbers(self):
        self.assertIsInstance(compat_round(2.6), int)
        self.assertEqual(compat_round(2.6), 3)


if __name__ == "__main__":
    unittest.main()
