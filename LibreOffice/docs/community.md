# Community, contributions, and project policies

VistaType welcomes contributions, testing, documentation improvements, accessibility feedback, and bug reports across all three platform integrations.

- [Project governance](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/GOVERNANCE.md) — project structure, review decisions, and releases.
- [Contributing guide](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/CONTRIBUTING.md) — development workflow, platform-specific tests, documentation expectations, and pull-request checklist.
- [Code of Conduct](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/CODE_OF_CONDUCT.md) — expectations for respectful and inclusive participation.
- [Security policy](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/SECURITY.md) — private vulnerability reporting and response process.
- [Support guide](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/SUPPORT.md) — platform documentation, release downloads, and help requests.

## Choose a platform before contributing

| Integration | Source and validation |
|---|---|
| LibreOffice Writer | Python/UNO extension, LibreOffice-specific tests and OXT packaging |
| Apache OpenOffice Writer | Separate Python 2.7-compatible port, OpenOffice-specific tests and OXT packaging |
| Google Docs | Apps Script add-on, Advanced Google Docs API, mocked tests plus live Workspace validation |

The three integrations share product goals, not runtimes or packages. Contributions should identify which integration is affected and update that platform's documentation and tests.

## Report a problem

Use the repository's GitHub issue templates for reproducible bugs and feature requests. Use synthetic documents and remove private data from all evidence. Never post security vulnerabilities publicly; follow the private reporting process in the security policy.
