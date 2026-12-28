# Project governance

## Project structure

VistaType is maintained as three distinct integrations:

- LibreOffice Writer: Python/UNO extension.
- Apache OpenOffice Writer: separate Python 2.7-compatible extension port.
- Google Docs: Apps Script add-on using DocumentApp and the Advanced Google Docs API.

The integrations share product goals and documentation principles, but each has its own runtime, test strategy, packaging, and compatibility boundaries. The current Microsoft Word product documentation is maintained at https://vistatypelp.org/.

## Decision making

Project changes are discussed in GitHub issues and pull requests. For substantial behavior changes, contributors should first describe the user problem, affected platform(s), proposed behavior, risks, and validation plan. Maintainers review changes for correctness, safety, accessibility, maintainability, and consistency with documented platform constraints.

Maintainers decide whether a contribution is ready to merge and whether it is suitable for release. A pull request being open or CI passing does not imply approval or production readiness. Platform-specific live tests may be required in addition to automated checks.

## Releases

Releases are prepared from reviewed changes and published through the repository's release workflow. Release notes and platform-specific packages should accurately identify supported features, limitations, and validation evidence. Do not infer feature parity across the three integrations from a shared version number.

## Community standards and reporting

All participants are expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md). See [CONTRIBUTING.md](CONTRIBUTING.md) for development and review expectations, [SECURITY.md](SECURITY.md) for private vulnerability reporting, and [SUPPORT.md](SUPPORT.md) for user assistance.
