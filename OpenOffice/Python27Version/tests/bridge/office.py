# -*- coding: utf-8 -*-
"""Start and drive a headless office for the developer tools (Python 3 with ``uno``).

These tools use LibreOffice, which has a Python 3 bridge; Apache OpenOffice does not.
"""
import os
import shutil
import subprocess
import tempfile
import time

import uno
from com.sun.star.beans import PropertyValue


def start(port):
    profile = tempfile.mkdtemp(prefix="vt_oo_")
    process = subprocess.Popen(
        ["soffice", "-env:UserInstallation=" + uno.systemPathToFileUrl(profile), "--headless",
         "--norestore", "--nologo", "--accept=socket,host=localhost,port=%d;urp;" % port],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    local = uno.getComponentContext()
    resolver = local.ServiceManager.createInstanceWithContext("com.sun.star.bridge.UnoUrlResolver", local)
    for _attempt in range(150):
        try:
            context = resolver.resolve(
                "uno:socket,host=localhost,port=%d;urp;StarOffice.ComponentContext" % port)
            desktop = context.ServiceManager.createInstanceWithContext(
                "com.sun.star.frame.Desktop", context)
            return process, profile, context, desktop
        except Exception:
            time.sleep(0.2)
    stop(process, profile)
    raise RuntimeError("the office did not start")


def new_document(desktop):
    hidden = PropertyValue(Name="Hidden", Value=True)
    return desktop.loadComponentFromURL("private:factory/swriter", "_blank", 0, (hidden,))


def stop(process, profile):
    process.kill()
    process.wait()
    subprocess.call(["pkill", "-9", "-f", os.path.basename(profile)])
    shutil.rmtree(profile, ignore_errors=True)
