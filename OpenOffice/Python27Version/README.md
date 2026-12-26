# VistaType Large Print for Apache OpenOffice (Python 2.7)

A port of the [LibreOffice version](../../LibreOffice/), which is based closely on the original Word/VBA
[VistaType LP](../../word/). These are ordinary source files to read and edit; nothing is generated when
building.

**Not yet verified in Apache OpenOffice itself.** See “What has been checked”.

## Build and install

```bash
cd OpenOffice/Python27Version
python3 extension/build_extension.py        # Python 3 only packages the files
```

Close OpenOffice completely, including the Quickstarter, then:

```bash
/opt/openoffice4/program/unopkg remove org.vistatype.largeprint   # if an earlier build is installed
/opt/openoffice4/program/unopkg add built-extension/vistatype-lp.oxt
```

Keep the file name `vistatype-lp.oxt`; the toolbar buttons depend on it. Install the Atkinson Hyperlegible Next
font too. If the toolbar is not shown, look under View > Toolbars > VistaType Large Print.

## Layout

| Path | Contents |
|---|---|
| `python/vistatype_lp/` | The package, module for module like the LibreOffice one, plus `compat.py` |
| `extension/` | Toolbar, dialogs, icons, OpenOffice's `Addons.xcu`, build script |
| `tests/` | Unit tests for Python 2.7; `bridge/` compares every command with the LibreOffice version |

Commands are described in the [command reference](../../LibreOffice/docs/macros.md) and
[user guide](../../LibreOffice/docs/user-guide.md).

## Editing rules

1. Every module starts with `unicode_literals`, so document text is always `unicode`.
2. UNO type names must be plain `str`: `uno.Enum(str("..."), str("..."))`, `uno.createUnoStruct(str("..."))`.
3. Import `re` from `vistatype_lp.compat`, and use `compat_round` for whole-number properties.
4. No f-strings, type annotations, keyword-only arguments, `nonlocal` or `yield from`.
5. A change made in `LibreOffice/` does not arrive here by itself. Port it, then run both checks below.

## Tests

```bash
python2.7 -m unittest discover -s tests -v
PYTHON2=/path/to/python2.7 python3 tests/bridge/run_parity.py          # needs LibreOffice
```

The parity run can take several minutes. `run_parity.py FIRST LAST` runs a slice.

## Differences from LibreOffice

- `extension/Addons.xcu` nests the toolbar buttons under `Title` and `ToolBarItems`, as OpenOffice reads them.
- OpenOffice has no binding-margin property: bound layouts add it to the inside margin of mirrored pages.
- Borders fall back to the older border type, which has no line style.

## What has been checked

- 87 unit tests pass under Python 2.7.15.
- All 191 commands, run by Python 2.7 against **LibreOffice** 24.2 through the test bridge, give the same errors
  and the same resulting text, styles, character formatting, table colors and page setup as the LibreOffice
  version on the test document. Table borders, tab stops, frames and picture anchoring are not compared.
- The toolbar dialogs and message boxes build and run under the same bridge.
- The bridge refuses `unicode` UNO type names as OpenOffice's own bridge does. It cannot reproduce other
  differences of Apache OpenOffice. The toolbar definition was written from OpenOffice's source code and has not
  been seen on screen.
