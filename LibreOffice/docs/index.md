# VistaType Large Print

## Choose your VistaType platform

Choose the overview for the application in which you create or edit documents. Each page explains the extension or add-on, its installation, its features, its workflow, and its current limitations.

| Platform | Documentation |
|---|---|
| **[VistaType for LibreOffice Writer](libreoffice.md)** | Native Writer extension · Python 3 and UNO · Most extensively validated implementation |
| **[VistaType for Apache OpenOffice Writer](openoffice.md)** | Separate Writer extension · Python 2.7-compatible port · Experimental |
| **[VistaType for Google Docs](google-docs.md)** | Native Google Workspace add-on · Apps Script · Test deployment and authorization required |

These are three separate products built around a shared purpose. Their packages are not interchangeable, their internal runtimes differ, and a feature in one edition should not be assumed to exist or behave identically in another.

**Contribute to VistaType:** [Contributing guide](community.md) · [Code of Conduct](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/CODE_OF_CONDUCT.md) · [Security policy](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/SECURITY.md) · [Support](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/SUPPORT.md).

## What is VistaType Large Print?

VistaType Large Print is a document-preparation toolset for creating readable large-print editions of existing documents. It helps authors, transcribers, publishers, educators, organizations, and individuals adapt text for readers with low vision.

VistaType is intended to make the conversion process more consistent and less dependent on manually changing font sizes one paragraph at a time. It combines typography, paragraph and heading hierarchy, page layout, text cleanup, table and image handling, and publisher page-reference tools into a coordinated workflow inside the document editor.

The project continues the work of the original VistaType LP for Microsoft Word. The [Word edition's current documentation](https://vistatypelp.org/) describes the original implementation; its VBA behavior is the historical reference for the ports; the LibreOffice, OpenOffice, and Google Docs editions are separate implementations adapted to the document model and automation capabilities of each platform.

## Why VistaType exists

Increasing the font size alone is not enough to produce a usable large-print document. Enlarged text changes line lengths and pagination. Tables can become difficult to scan, images can become detached from their descriptions, headings can lose their hierarchy, page references can become ambiguous, and imported documents often contain spacing, OCR, or formatting artifacts.

A practical large-print workflow therefore needs to address the document as a whole:

- **Readable typography:** appropriately sized body text, distinguishable headings, readable fonts, line spacing, and paragraph spacing.
- **Navigable structure:** consistent heading hierarchy, contents, lists, and predictable page breaks.
- **Page design:** margins and page dimensions appropriate to the intended print or reading device, including bound layouts where supported.
- **Tables and graphics:** readable contrast, visible cell boundaries, sensible image sizing, and meaningful image descriptions.
- **Text quality:** repair of common spacing, punctuation, OCR, and publishing artifacts without blindly removing intentional layout.
- **Print references:** tools for identifying and formatting publisher page references when the source document contains them.

VistaType brings many of these operations together while keeping individual commands available for cases where a full-document conversion would be inappropriate.

## What VistaType does

At a high level, VistaType takes an existing document, applies a selected large-print treatment, helps repair common structural and typographic problems, and provides tools to review the result before publication.

Typical work includes:

1. Preserve the source and create a working copy.
2. Choose the target body-text size and, where supported, page dimensions and margins.
3. Apply large-print typography and a clear heading hierarchy.
4. Clean selected text artifacts and normalize spacing.
5. Improve tables, graphics, captions, lists, and publisher page references using the tools available in the selected edition.
6. Review the complete document and its exported PDF at the intended reading size.

~~~mermaid
flowchart TD
    A[Start with an existing document] --> B[Make a working copy]
    B --> C[Choose platform and target reading format]
    C --> D[Apply large-print typography and structure]
    D --> E[Clean text and repair supported artifacts]
    E --> F[Review tables, lists, images and page references]
    F --> G[Inspect complete document and exported PDF]
    G --> H{Readable and structurally correct?}
    H -->|No| I[Use targeted tools and review again]
    I --> F
    H -->|Yes| J[Save and prepare for distribution]
~~~

## Who uses VistaType?

VistaType can support:

- **Transcribers and accessible-format producers** preparing books, instructional materials, handouts, forms, and other documents.
- **Publishers and production teams** applying repeatable large-print styling and checking layout.
- **Educators and organizations** adapting materials for readers who need larger text.
- **Individuals and caregivers** preparing personal documents for easier reading.
- **Developers and maintainers** extending the conversion routines or adapting them to other document platforms.

The software assists with document preparation; it does not determine whether a finished document meets every reader's individual accessibility needs. Final review by a person familiar with the intended audience remains necessary.

## Three implementations, one purpose

| Platform | How it works | Important distinction |
|---|---|---|
| LibreOffice Writer | Python extension integrated through the UNO component model | Broadest command set and strongest current live-runtime validation |
| Apache OpenOffice Writer | Separate OXT package with Python 2.7-compatible code | Experimental port; live OpenOffice validation remains limited |
| Google Docs | Apps Script Workspace add-on using Google Docs services | Native cloud add-on with its own action set, permissions, and API limitations |

The editions share design goals and selected behavior, not executable code. The Writer extensions can use UNO document and page-layout features that are not available through Google Docs' Apps Script DocumentApp interface. Google Docs therefore has different workflows and intentionally documented gaps.

## Choose the right edition

- Choose **[LibreOffice Writer](libreoffice.md)** if you use LibreOffice and need the most complete and extensively validated VistaType command set.
- Choose **[Apache OpenOffice Writer](openoffice.md)** if you use Apache OpenOffice 4.1. Install only the OpenOffice-specific package and treat it as experimental.
- Choose **[Google Docs](google-docs.md)** if you work in Google Docs and can install and authorize an Apps Script test deployment. It is not a Marketplace one-click installer.

## Safety and quality principles

- Always work on a copy. Full conversion and structural operations can make changes that cannot be reliably reversed with Undo.
- Inspect automatically detected page-number candidates. A line containing only a number may be a page number, but it may also be ordinary document content.
- Use destructive table, list, and cleanup operations only when their documented preconditions match the source.
- Do not infer parity from matching command names or toolbar icons.
- Export and inspect the final PDF. A document that looks correct while editing may paginate differently when exported or opened in another application.
- Check font availability, contrast, image descriptions, table structure, page breaks, headers, footers, and all publisher page references.

## Documentation map

Complete references, one for each add-on (buttons, every command, templates, functions, diagrams):
[LibreOffice](reference.md) · [Apache OpenOffice](openoffice-reference.md) · [Google Docs](google-docs-reference.md)

Each platform overview is a substantial product guide and links to the corresponding detailed user guide and technical references.

- [LibreOffice overview](libreoffice.md) · [complete user guide](user-guide.md) · [toolbar reference](toolbar.md) · [command reference](macros.md) · [build and installation](building.md) · [testing and validation](testing.md)
- [OpenOffice overview](openoffice.md) · [complete user guide](openoffice-user-guide.md) · [OpenOffice source and build instructions](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/tree/main/OpenOffice)
- [Google Docs overview](google-docs.md) · [complete user guide](google-docs-user-guide.md) · [feature and parity matrix](google-docs-porting-matrix.md) · [table-conversion boundaries](google-docs-table-boundaries.md)

## Project resources

- [Source repository](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice)
- [Release downloads](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/releases)
- [Original Microsoft Word edition — current product documentation](https://vistatypelp.org/)
- [Project website](https://vistatypelp.org/)

## License

VistaType is distributed under GPL-3.0-or-later. See the repository [LICENSE](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/LICENSE).
