# -*- coding: utf-8 -*-
# VistaType Large Print for Apache OpenOffice (Python 2.7 port)
# Copyright (C) 2015-2026 Jerry Whittaker
# SPDX-License-Identifier: GPL-3.0-or-later
"""Build built-extension/vistatype-lp.oxt for Apache OpenOffice. Runs with Python 3 or Python 2.7,
including the Python shipped with Apache OpenOffice. Run from anywhere: python3 extension/build_extension.py"""
from __future__ import print_function

import glob
import os
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
TARGET = os.path.join(ROOT, "built-extension", "vistatype-lp.oxt")
PACKAGE_IN_OXT = "Scripts/python/pythonpath/vistatype_lp/"
FILES = ("description.xml", "META-INF/manifest.xml", "Addons.xcu", "WriterWindowState.xcu",
         "Scripts/python/toolbar.py")


def build(target=TARGET):
    folder = os.path.dirname(target)
    if folder and not os.path.isdir(folder):
        os.makedirs(folder)
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as package:
        for name in FILES:
            package.write(os.path.join(HERE, name), name)
        for icon in sorted(glob.glob(os.path.join(HERE, "icons", "*.png"))):
            package.write(icon, "icons/" + os.path.basename(icon))
        for source in sorted(glob.glob(os.path.join(ROOT, "python", "vistatype_lp", "*.py"))):
            package.write(source, PACKAGE_IN_OXT + os.path.basename(source))
        template = os.path.join(ROOT, "python", "vistatype_lp", "LargePrintTemplate_OO.ott")
        package.write(template, PACKAGE_IN_OXT + "LargePrintTemplate_OO.ott")
    return target


if __name__ == "__main__":
    print(build())
