# Changelog: Apache OpenOffice (Python 2.7)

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
