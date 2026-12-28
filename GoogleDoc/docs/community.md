# Community and contribution

VistaType welcomes contributions, accessibility feedback, testing, and documentation improvements.

- [Project governance](../../GOVERNANCE.md)
- [Contributing guide](../../CONTRIBUTING.md)
- [Code of Conduct](../../CODE_OF_CONDUCT.md)
- [Security policy](../../SECURITY.md)
- [Support guide](../../SUPPORT.md)
- [Published community and policy overview](https://mrhunsaker.github.io/vistatype-lp-for-libreoffice/community/)

## Google Docs add-on contributions

The Google Docs edition is a native Apps Script add-on. Its source, manifest, and tests are separate from the LibreOffice and OpenOffice extensions. Before changing it:

1. Review the platform-specific user guide and porting matrix.
2. Keep document mutations conservative and document destructive behavior.
3. Add mocked runtime tests for API request shapes and failure handling.
4. Update the Google Docs README, user guide, changelog, and release packaging checks as appropriate.
5. Validate the result in a test Google Workspace project against copies of representative documents. Mocked tests do not replace live Workspace testing.

Use synthetic documents and never include private user content, account data, OAuth tokens, or other secrets in a contribution.
