# VistaType Large Print for Apache OpenOffice (Python 2.7)

A port of the [LibreOffice version](../../LibreOffice/), which is based closely on the original Word/VBA
[VistaType LP](https://vistatypelp.org/). These are ordinary source files to read and edit; nothing is generated when
building.

**Not yet verified in Apache OpenOffice itself.** See “What has been checked”.

Users want the [OpenOffice User's Guide](../OpenOffice-Users-Guide.odt). This page is for building and editing.

**[Complete reference](docs/reference.md):** every button, command, the template and each function, with diagrams.

## Build and install

From this folder. Refresh the bundled template first so the extension contains the OpenOffice-compatible ODF 1.2 version:

```bash
make template                               # needs LibreOffice and its Python 3 uno module
make build                                   # or: python3 extension/build_extension.py
make build PYTHON=/opt/openoffice4/program/python    # only OpenOffice installed
make install                                 # close OpenOffice and the Quickstarter first
```

The result is `built-extension/vistatype-lp.oxt`; keep that name. `make install` uses
`/opt/openoffice4/program/unopkg` (override with `UNOPKG=`). Without `make` (Windows), run the build script and
add the file with Tools > Extension Manager.

## All make targets

| Target | Does | Needs |
|---|---|---|
| `build` | package the extension | Python 3 or 2.7 |
| `install`, `remove` | manage it in OpenOffice | OpenOffice |
| `test` | regenerate the template, then run unit tests and guide check | Python 2.7, 3, LibreOffice with Python 3 `uno` |
| `parity` | compare every command with LibreOffice | LibreOffice, Python 2.7 and 3 |
| `icons` | redraw toolbar icons | Pillow |
| `template` | rebuild the bundled `.ott` | LibreOffice with Python 3 `uno` |
| `testdoc` | rebuild `tests/fixtures/macro-test.odt` | LibreOffice with Python 3 `uno` |
| `commands` | refresh the command reference | Python 3 |
| `guide` | rebuild the User's Guide | pandoc, LibreOffice |
| `clean` | remove build output | - |

The asset targets use LibreOffice because its Python 3 bridge can be scripted; only `parity` needs the
`LibreOffice/` folder of this repository.

## Layout

| Path | Contents |
|---|---|
| `python/vistatype_lp/` | The package, module for module like the LibreOffice one, plus `compat.py` |
| `extension/` | Toolbar, dialogs, icons, OpenOffice's `Addons.xcu`, build script |
| `templates/` | Builds the bundled template |
| `docs/` | User guide source and its build scripts |
| `tests/` | Unit tests; `bridge/` compares every command with the LibreOffice version |
| `Makefile` | All of the above tasks |

Commands are described in the [user guide](docs/user-guide.md).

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

- 88 unit tests (one, the guide check, needs Python 3) pass under Python 2.7.15.
- All 191 commands, run by Python 2.7 against **LibreOffice** 24.2 through the test bridge, give the same errors
  and the same resulting text, styles, character formatting, table colors and page setup as the LibreOffice
  version on the test document. Table borders, tab stops, frames and picture anchoring are not compared.
- The toolbar dialogs and message boxes build and run under the same bridge.
- The bridge refuses `unicode` UNO type names as OpenOffice's own bridge does. It cannot reproduce other
  differences of Apache OpenOffice. The toolbar definition was written from OpenOffice's source code and has not
  been seen on screen.
