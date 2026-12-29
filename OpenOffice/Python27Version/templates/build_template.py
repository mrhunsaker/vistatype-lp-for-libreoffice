# VistaType Large Print for Apache OpenOffice
# Copyright (C) 2015-2026 Jerry Whittaker
# SPDX-License-Identifier: GPL-3.0-or-later
"""Build the OpenOffice template in python/vistatype_lp/LargePrintTemplate_OO.ott.

Run from OpenOffice/Python27Version/ with LibreOffice and its Python 3 ``uno`` module.
The result is normalized to ODF 1.2 and checked for LibreOffice-only namespaces.
"""
import os
import re
import sys
import zipfile

import uno
from com.sun.star.beans import PropertyValue

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "python"))
sys.path.insert(0, os.path.join(ROOT, "tests", "bridge"))
import office  # noqa: E402

from vistatype_lp.conversions import run_large_print_conversion  # noqa: E402



TARGET = os.path.join(ROOT, "python", "vistatype_lp", "LargePrintTemplate_OO.ott")
FOREIGN = "loext|calcext|officeooo|drawooo|tableooo|css3t|field|formx"


def save_as_odf_12(context):
    provider = context.ServiceManager.createInstanceWithContext(
        "com.sun.star.configuration.ConfigurationProvider", context)
    access = provider.createInstanceWithArguments(
        "com.sun.star.configuration.ConfigurationUpdateAccess",
        (PropertyValue(Name="nodepath", Value="/org.openoffice.Office.Common/Save/ODF"),))
    access.DefaultVersion = 4  # ODF 1.2 without LibreOffice extensions
    access.commitChanges()


def strip_extensions(xml):
    """Remove elements and attributes in LibreOffice-specific namespaces."""
    name = r"(?:%s):[\w.-]+" % FOREIGN
    xml = re.sub(r"<(%s)(?:\s[^<>]*?)?/>" % name, "", xml)
    xml = re.sub(r"<(%s)(?:\s[^<>]*?)?>.*?</\1>" % name, "", xml, flags=re.S)
    return re.sub(r'\s%s="[^"]*"' % name, "", xml)


def clean(path):
    with zipfile.ZipFile(path) as source:
        parts = [(item, source.read(item.filename)) for item in source.infolist()]
    with zipfile.ZipFile(path, "w") as target:
        for item, data in parts:
            if item.filename in ("content.xml", "styles.xml", "meta.xml"):
                data = strip_extensions(data.decode("utf-8")).encode("utf-8")
            # ODF requires mimetype to be first and uncompressed.
            target.writestr(item, data, compress_type=(
                zipfile.ZIP_STORED if item.filename == "mimetype" else zipfile.ZIP_DEFLATED))


def problems(path):
    found = []
    with zipfile.ZipFile(path) as package:
        for part in ("content.xml", "styles.xml", "meta.xml"):
            xml = package.read(part).decode("utf-8")
            found += sorted(set(re.findall(
                r"<(?:%s):[\w.-]+|\s(?:%s):[\w.-]+=" % (FOREIGN, FOREIGN), xml)))
            version = re.search(r'office:version="([\d.]+)"', xml)
            if not version or version.group(1) != "1.2":
                found.append("%s is not ODF 1.2" % part)
    return found


def main():
    process, profile, context, desktop = office.start(2241)
    try:
        save_as_odf_12(context)
        doc = office.new_document(desktop)
        run_large_print_conversion(doc, base_font_size=18)
        doc.storeToURL(uno.systemPathToFileUrl(TARGET),
                       (PropertyValue(Name="FilterName", Value="writer8_template"),))
        doc.close(True)
    finally:
        office.stop(process, profile)
    clean(TARGET)
    errors = problems(TARGET)
    if errors:
        sys.exit("template is not OpenOffice-compatible: %s" % errors)
    print(TARGET)


if __name__ == "__main__":
    main()
