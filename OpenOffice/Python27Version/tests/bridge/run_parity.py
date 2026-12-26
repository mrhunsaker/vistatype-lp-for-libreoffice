# -*- coding: utf-8 -*-
"""Run every command in the LibreOffice version and in this port, and compare the documents.

    PYTHON2=/path/to/python2.7 python3 tests/bridge/run_parity.py [first [last]]

Both run against LibreOffice (needs ``uno`` and ``soffice``). This checks the
Python 2.7 code, not Apache OpenOffice itself.
"""
import os
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import server  # noqa: E402
import uno  # noqa: E402

P, ROOT, LO = server.P, server.ROOT, server.LO
PORT = 2231


def fingerprint(doc):
    """What a reader could see: text, styles, sizes, fonts, colors, tables and pages."""
    out = []

    def walk(text):
        elements = text.createEnumeration()
        while elements.hasMoreElements():
            element = elements.nextElement()
            if element.supportsService("com.sun.star.text.TextTable"):
                for name in element.getCellNames():
                    cell = element.getCellByName(name)
                    out.append(("cell", name, cell.BackColor))
                    walk(cell)
                continue
            runs = []
            portions = element.createEnumeration()
            while portions.hasMoreElements():
                run = portions.nextElement()
                runs.append((run.getString(), run.CharHeight, run.CharFontName, run.CharColor,
                             run.CharWeight, run.CharUnderline, run.CharCaseMap))
            out.append((element.ParaStyleName, element.ParaBackColor, tuple(runs)))

    walk(doc.getText())
    pages = doc.getStyleFamilies().getByName("PageStyles")
    page = pages.getByName("Standard")
    out.append(("page", page.Width, page.Height, page.LeftMargin, page.TopMargin, page.GutterMargin,
                page.BackColor, page.HeaderIsOn))
    graphics = doc.getGraphicObjects()
    out.append(("pictures", tuple(graphics.getByName(n).Width for n in graphics.getElementNames())))
    return out


def main():
    python2 = os.environ.get("PYTHON2", "python2.7")
    process, profile = P.start_soffice(PORT)
    try:
        P.Ctx.desktop = P.connect(PORT)
        local = uno.getComponentContext()
        context = local.ServiceManager.createInstanceWithContext(
            "com.sun.star.bridge.UnoUrlResolver", local).resolve(
            "uno:socket,host=localhost,port=%d;urp;StarOffice.ComponentContext" % PORT)
        shutil.copytree(os.path.join(LO, "python", "vistatype_lp"),
                        os.path.join(profile, "user/Scripts/python/vistatype_lp"))
        factory = context.ServiceManager.createInstanceWithContext(
            "com.sun.star.script.provider.MasterScriptProviderFactory", context)
        url = uno.systemPathToFileUrl(os.path.join(ROOT, "tests", "fixtures", "macro-test.odt"))
        sys.path.insert(0, os.path.join(LO, "python"))
        from vistatype_lp import macros  # the LibreOffice version: the list of commands
        names = [f.__name__ for f in macros.g_exportedScripts]
        first = int(sys.argv[1]) if len(sys.argv) > 1 else 0
        last = int(sys.argv[2]) if len(sys.argv) > 2 else len(names)

        def open_document(name):
            doc = P.Ctx.desktop.loadComponentFromURL(url, "_blank", 0, ())
            doc.getCurrentController().getFrame().activate()
            if name.startswith("Table"):
                cell = doc.getTextTables().getByIndex(0).getCellByName("B2")
                doc.getCurrentController().getViewCursor().gotoRange(cell.getStart(), False)
            return doc

        different, failed = [], []
        if first == 0:
            doc = open_document("")
            error = server.serve(python2, os.path.join(ROOT, "python"), "--dialogs", doc, context)
            doc.close(True)
            if error:
                failed.append(("toolbar dialogs", error))
            print("toolbar dialogs:", error or "ok")
        for name in names[first:last]:
            doc = open_document(name)
            try:
                factory.createScriptProvider(doc).getScript(
                    "vnd.sun.star.script:vistatype_lp|macros.py$%s?language=Python&location=user" % name
                ).invoke((), (), ())
                expected_error = False
            except Exception:
                expected_error = True
            expected = fingerprint(doc)
            doc.close(True)
            doc = open_document(name)
            error = server.serve(python2, os.path.join(ROOT, "python"), name, doc, context)
            actual = fingerprint(doc)
            doc.close(True)
            if bool(error) != expected_error:
                failed.append((name, error))
                print("ERROR ", name, error)
            elif actual != expected:
                different.append(name)
                print("DIFFER", name, "\n   port only:", [x for x in actual if x not in expected][:2],
                      "\n   LibreOffice only:", [x for x in expected if x not in actual][:2])
        print("compared %d commands: %d behaved differently on error, %d left a different document"
              % (len(names[first:last]), len(failed), len(different)))
        return 1 if failed or different else 0
    finally:
        P.stop_soffice(process, profile)


if __name__ == "__main__":
    sys.exit(main())
