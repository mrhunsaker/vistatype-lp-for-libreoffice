# Security Policy

## Supported versions
Security fixes are prioritized for the latest code on the repository's default branch and the latest published release. Older releases may not receive security fixes; update to a supported release when practical.

## Reporting a vulnerability
**Do not report security vulnerabilities in public issues, discussions, or pull requests.**

Use GitHub's private vulnerability reporting feature for this repository when enabled (repository Security tab → Report a vulnerability). If that option is unavailable, contact repository maintainers privately through GitHub and request a private security advisory.

Include, when safe:
- A concise description and potential impact.
- Affected platform, version, commit, and environment.
- Reproduction steps using synthetic data.
- Any suggested mitigation.

Do not attach real user documents, personal data, access tokens, passwords, OAuth credentials, or other secrets. If a secret was exposed, revoke or rotate it immediately and report the exposure privately.

## Response process
Maintainers will acknowledge a report when reasonably possible, assess severity and affected integrations, coordinate a fix, and decide on disclosure timing. Please allow time to investigate and prepare a fix before public disclosure. Do not probe or access another person's documents or accounts to validate a suspected issue.

## Scope and limitations
VistaType processes user documents and, for Google Docs, requests document-scoped access through Apps Script and the Google Docs API. A vulnerability may affect one or more integrations; specify the platform and avoid assuming the three implementations share the same attack surface.
