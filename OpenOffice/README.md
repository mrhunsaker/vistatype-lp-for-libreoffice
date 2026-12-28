# VistaType Large Print for Apache OpenOffice

Large-print tools for Apache OpenOffice Writer. **Experimental:** work on copies of your documents.

## I want to use it

**Read the [OpenOffice User's Guide](OpenOffice-Users-Guide.odt)** (opens in Writer;
[text version](Python27Version/docs/user-guide.md)). It covers installing, the toolbar, every command and
problems.

Every button, command, the template and each function: [complete reference](Python27Version/docs/reference.md).

In short: get `vistatype-lp.oxt` for OpenOffice, add it with **Tools > Extension Manager**, restart OpenOffice
completely, and use the pink toolbar. The LibreOffice extension has the same file name but does not work here.

## I want to build it

```bash
cd OpenOffice/Python27Version
python3 extension/build_extension.py
# or, with only OpenOffice installed:
/opt/openoffice4/program/python extension/build_extension.py
```

The result is `Python27Version/built-extension/vistatype-lp.oxt`. Everything needed is in this folder; see its
[developer README](Python27Version/README.md).

| Folder | Approach |
|---|---|
| [`Python27Version/`](Python27Version/) | The LibreOffice Python code ported to Python 2.7, which Apache OpenOffice 4.1 runs |
