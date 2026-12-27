# Changelog: Apache OpenOffice (Python 2.7)

## Unreleased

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
