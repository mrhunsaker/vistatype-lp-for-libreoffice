# -*- coding: utf-8 -*-
# VistaType Large Print for Apache OpenOffice
# Copyright (C) 2015-2026 Jerry Whittaker
# SPDX-License-Identifier: GPL-3.0-or-later
"""Build OpenOffice/OpenOffice-Users-Guide.odt from user-guide.md.

Needs pandoc and LibreOffice (Python 3 with ``uno``). Saved as ODF 1.2, which
Apache OpenOffice 4.1 reads.
"""
import os
import subprocess
import sys
import tempfile

import uno
from com.sun.star.beans import PropertyValue

DOCS = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(DOCS)
TARGET = os.path.join(os.path.dirname(ROOT), "OpenOffice-Users-Guide.odt")
sys.path[:0] = [os.path.join(ROOT, "python"), os.path.join(ROOT, "tests", "bridge")]

import office  # noqa: E402
from vistatype_lp.conversions import apply_large_print_font  # noqa: E402

SIZES = {"Title": 28, "Subtitle": 22, "Heading 1": 24, "Heading 2": 20}


def save_as_odf_12(context):
    provider = context.ServiceManager.createInstanceWithContext(
        "com.sun.star.configuration.ConfigurationProvider", context)
    access = provider.createInstanceWithArguments(
        "com.sun.star.configuration.ConfigurationUpdateAccess",
        (PropertyValue(Name="nodepath", Value="/org.openoffice.Office.Common/Save/ODF"),))
    access.DefaultVersion = 4  # ODF 1.2
    access.commitChanges()


def main():
    with tempfile.TemporaryDirectory() as folder:
        draft = os.path.join(folder, "draft.odt")
        version = os.environ.get("VISTATYPE_VERSION")  # set by the release workflow
        stamp = ["-M", "date=Release " + version] if version else []
        subprocess.run(["pandoc", "user-guide.md", "--toc", "--toc-depth=2", "-o", draft] + stamp,
                       cwd=DOCS, check=True)
        process, profile, context, desktop = office.start(2243)
        try:
            save_as_odf_12(context)
            doc = desktop.loadComponentFromURL(uno.systemPathToFileUrl(draft), "_blank", 0, ())
            apply_large_print_font(doc)
            styles = doc.getStyleFamilies().getByName("ParagraphStyles")
            styles.getByName("Standard").CharHeight = 16
            for name in styles.getElementNames():
                if name in SIZES:
                    styles.getByName(name).CharHeight = SIZES[name]
            page = doc.getStyleFamilies().getByName("PageStyles").getByName("Standard")
            page.Width, page.Height = 21590, 27940
            page.LeftMargin = page.RightMargin = page.TopMargin = page.BottomMargin = 1905
            for index in range(doc.getDocumentIndexes().getCount()):
                doc.getDocumentIndexes().getByIndex(index).update()
            doc.storeToURL(uno.systemPathToFileUrl(TARGET),
                           (PropertyValue(Name="FilterName", Value="writer8"),))
            doc.storeToURL(uno.systemPathToFileUrl(os.path.join(tempfile.gettempdir(), "oo-guide.pdf")),
                           (PropertyValue(Name="FilterName", Value="writer_pdf_Export"),))
            doc.close(True)
        finally:
            office.stop(process, profile)
    print(TARGET)


if __name__ == "__main__":
    main()
