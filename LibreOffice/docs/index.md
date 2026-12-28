# VistaType Large Print

VistaType provides large-print document preparation for three document editors. Each integration is a separate extension or add-on with its own installation package, runtime, user guide, and feature boundaries.

Choose the version for the application in which you edit documents:

| Platform | Integration | Status | Start here |
|---|---|---|---|
| **LibreOffice Writer** | Native Writer extension using Python and UNO | Active; live-tested on Linux | [Overview](libreoffice.md) · [User guide](user-guide.md) |
| **Apache OpenOffice Writer** | Separate Writer extension using the Python 2.7 runtime bundled with OpenOffice | Experimental; in-application validation is limited | [Overview](openoffice.md) · [User guide](openoffice-user-guide.md) |
| **Google Docs** | Native Google Workspace add-on using Apps Script | Active development; test deployment required | [Overview](google-docs.md) · [User guide](google-docs-user-guide.md) |

<small>These packages are not interchangeable. In particular, the LibreOffice and OpenOffice packages may share the filename `vistatype-lp.oxt`, but each is built for a different runtime.</small>

## Select an integration

### [LibreOffice Writer](libreoffice.md)

A native Writer extension with seven toolbar dialogs, one-step large-print preparation, page-layout presets, table/list operations, cleanup tools, and Python/UNO automation.

- [Install and build](libreoffice.md#install-and-build)
- [Complete user guide](user-guide.md)
- [Toolbar and command reference](toolbar.md) · [Macro reference](macros.md)
- [Validation and known limitations](port-status.md)

### [Apache OpenOffice Writer](openoffice.md)

A separate, experimental extension ported to the Python 2.7 environment used by Apache OpenOffice 4.1. It has its own OXT package, template, test suite, and command guide.

- [Install and build](openoffice.md#install-and-build)
- [Complete user guide](openoffice-user-guide.md)
- [Current validation status](openoffice.md#status-and-limitations)

### [Google Docs](google-docs.md)

A Google Workspace add-on implemented with Apps Script and the Google Docs document model. It provides large-print styling, cleanup, links, tables, lists, images, contents, and publisher page-reference tools.

- [Deployment and setup](google-docs.md#deploy-a-test-version)
- [Complete user guide](google-docs-user-guide.md)
- [Feature coverage and boundaries](google-docs.md#feature-coverage-and-limitations)

## Shared purpose and design

All three integrations help prepare documents in large print for readers with low vision. They share VistaType's design vocabulary and selected conversion concepts, but they do not share executable code or identical capabilities:

- LibreOffice uses Python with the UNO component model.
- Apache OpenOffice uses its own Python 2.7-compatible extension port.
- Google Docs uses Apps Script and Google Docs-native services.

A feature is considered supported only within the boundaries documented for that platform. A similar button or command name does not imply identical behavior.

## Project and developer references

- [Repository README](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice)
- [Release downloads](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases)
- [Architecture and runtime model](architecture.md)
- [Testing and validation](testing.md)
- [Table conversion behavior](guides/table-conversions.md)
- [Google Docs table conversion boundaries](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/GoogleDoc/docs/table-conversion-boundaries.md)
- [Original Microsoft Word implementation](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/tree/main/word)

## License

GPL-3.0-or-later. See the repository-root [LICENSE](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/LICENSE).


## Choose your platform

```mermaid
flowchart TD
 A[Choose document editor] --> B{Where do you edit?}
 B -->|LibreOffice Writer| L[LibreOffice extension: Python 3 and UNO]
 B -->|Apache OpenOffice Writer| O[OpenOffice extension: Python 2.7-compatible port]
 B -->|Google Docs| G[Google Docs add-on: Apps Script]
 L --> LU[LibreOffice user guide]
 O --> OU[OpenOffice user guide]
 G --> GU[Google Docs user guide]
 O -. experimental; validate in app .-> OV[OpenOffice runtime check]
 G -. test deployment required .-> GV[Workspace authorization and test]
```
