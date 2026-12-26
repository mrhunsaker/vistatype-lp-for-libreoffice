# -*- coding: utf-8 -*-
"""Python 3 unittest names that Python 2.7 lacks, and the import path."""
import contextlib
import os
import sys
import types
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", str("python")))

if sys.version_info[0] == 2:
    @contextlib.contextmanager
    def _sub_test(self, msg=None, **params):
        yield

    unittest.TestCase.subTest = _sub_test
    unittest.TestCase.assertRaisesRegex = unittest.TestCase.assertRaisesRegexp
    unittest.TestCase.assertCountEqual = unittest.TestCase.assertItemsEqual

    class _SimpleNamespace(object):
        def __init__(self, **values):
            self.__dict__.update(values)

    types.SimpleNamespace = _SimpleNamespace
