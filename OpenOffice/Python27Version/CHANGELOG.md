# Changelog: Apache OpenOffice (Python 2.7)

## Unreleased

### Changed
- The release workflow now regenerates the OpenOffice guide and template, includes the template and suite-specific installation README in the release zip, and checks the archive contents.
- Template generation saves ODF 1.2, removes LibreOffice-only namespaces, preserves the required uncompressed first `mimetype` entry, and rejects incompatible output.

### Verified / unverified
- Static source review only in this repair. Python 2.7 tests and the LibreOffice-backed template/guide generation run in CI; the extension has not yet been opened in Apache OpenOffice.

### Added
- `Makefile`; icon, template and test-document generators; the folder no longer borrows files from
  `LibreOffice/` except for the parity comparison.
- The build script runs under Python 2.7 as well as Python 3.
- A separate OpenOffice User's Guide (`../OpenOffice-Users-Guide.odt`) with every command, and its build.
- A GitHub workflow that tests under Python 2.7 and uploads the built extension.

### Verified / unverified
- Build run with Python 2.7 and 3; guide proofed as rendered pages, not opened in Apache OpenOffice. The
  workflow has not run yet.

## 0.9.0 (2026-12-26)

### Fixed
- Commands and error boxes failed with "attributes typeName and/or value of uno.Enum are not strings". The
  previous build passed `unicode` type names; enum and struct names are now plain `str`.
- The toolbar did not appear: OpenOffice expects `Title` and `ToolBarItems` in `Addons.xcu`.

### Changed
- Replaces the build-time translation from the LibreOffice sources with a maintained Python 2.7 port in this
  folder. The first pass was mechanical (type annotations removed, comments kept), followed by hand fixes.

### Verified / unverified
- See `README.md`. Not run inside Apache OpenOffice.
