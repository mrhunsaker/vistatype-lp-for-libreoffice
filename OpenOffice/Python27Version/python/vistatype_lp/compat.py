# -*- coding: utf-8 -*-
# Apache OpenOffice (Python 2.7) port.
"""The few things Python 2.7 needs that the rest of the port relies on.

Rules for editing this port:

* every module starts with ``unicode_literals``; document text is ``unicode``;
* a UNO type name must be a byte string: ``uno.Enum(str("..."), str("..."))`` and
  ``uno.createUnoStruct(str("..."))``. OpenOffice rejects ``unicode`` there;
* use ``re`` from this module, so ``\\s``, ``\\w`` and ``\\d`` match Unicode;
* use ``compat_round`` where a UNO property wants a whole number.
"""
from __future__ import absolute_import, division, print_function, unicode_literals

import re as _re
import sys

# Not a macro file: an empty tuple keeps these functions out of the macro list.
g_exportedScripts = ()

PY2 = sys.version_info[0] == 2

if not PY2:  # lets the port also be tested against LibreOffice under Python 3
    import builtins

    builtins.unicode = str
    builtins.basestring = str


def compat_round(number, digits=None):
    """Like Python 3: without ``digits`` the result is a whole number (int)."""
    if digits is None:
        return int(round(number))
    return round(number, digits)


class _Pattern(object):
    def __init__(self, pattern, flags):
        self._compiled = _re.compile(pattern, flags | _re.UNICODE)
        self._whole = _re.compile("(?:%s)\\Z" % pattern, flags | _re.UNICODE)

    def __getattr__(self, name):  # match, search, sub, split, findall, finditer
        return getattr(self._compiled, name)

    def fullmatch(self, string):
        return self._whole.match(string)


class _UnicodeRe(object):
    """The ``re`` module with Unicode matching on, plus ``fullmatch``."""

    def __getattr__(self, name):  # constants and escape()
        return getattr(_re, name)

    def compile(self, pattern, flags=0):
        if isinstance(pattern, _Pattern):
            return pattern
        return _Pattern(pattern, flags)

    def match(self, pattern, string, flags=0):
        return self.compile(pattern, flags).match(string)

    def search(self, pattern, string, flags=0):
        return self.compile(pattern, flags).search(string)

    def fullmatch(self, pattern, string, flags=0):
        return self.compile(pattern, flags).fullmatch(string)

    def sub(self, pattern, repl, string, count=0, flags=0):
        return self.compile(pattern, flags).sub(repl, string, count)

    def subn(self, pattern, repl, string, count=0, flags=0):
        return self.compile(pattern, flags).subn(repl, string, count)

    def split(self, pattern, string, maxsplit=0, flags=0):
        return self.compile(pattern, flags).split(string, maxsplit)

    def findall(self, pattern, string, flags=0):
        return self.compile(pattern, flags).findall(string)

    def finditer(self, pattern, string, flags=0):
        return self.compile(pattern, flags).finditer(string)


re = _UnicodeRe()


def repair_byte_sequences(uno_module):
    """Repair OpenOffice 4.1's byte sequence iterator for Python 2.7."""
    sequence = getattr(uno_module, str("ByteSequence"), None)
    if PY2 and sequence is not None:
        sequence.__iter__ = lambda self: iter(self.value)


try:
    import uno as _uno
except ImportError:  # unit tests run without an office
    pass
else:
    repair_byte_sequences(_uno)
