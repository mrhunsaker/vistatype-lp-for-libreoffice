# VistaType Large Print for Apache OpenOffice
# Copyright (C) 2015-2026 Jerry Whittaker
# SPDX-License-Identifier: GPL-3.0-or-later
"""Rebuild python/vistatype_lp/LargePrintTemplate.ott. Run from LibreOffice/ (needs soffice)."""
import os
import sys

import uno
from com.sun.star.beans import PropertyValue

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "python"))
sys.path.insert(0, os.path.join(ROOT, "tests", "bridge"))
import office  # noqa: E402

from vistatype_lp.conversions import run_large_print_conversion  # noqa: E402


def main():
    target = os.path.join(ROOT, "python", "vistatype_lp", "LargePrintTemplate.ott")
    process, profile, _context, desktop = office.start(2241)
    try:
        doc = office.new_document(desktop)
        run_large_print_conversion(doc, base_font_size=18)
        doc.storeToURL(uno.systemPathToFileUrl(target),
                       (PropertyValue(Name="FilterName", Value="writer8_template"),))
        doc.close(True)
    finally:
        office.stop(process, profile)
    print(target)


if __name__ == "__main__":
    main()
