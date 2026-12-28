# Contributing to VistaType Large Print

Thank you for considering a contribution. VistaType contains three distinct integrations—LibreOffice Writer, Apache OpenOffice Writer, and Google Docs—plus the current Microsoft Word product documentation at https://vistatypelp.org/. Each integration has different APIs, packaging, and validation requirements. Keep platform-specific code and instructions in their respective directories.

## Before starting
1. Read CODE_OF_CONDUCT.md and SECURITY.md.
2. Search existing issues and pull requests to avoid duplicate work.
3. For substantial changes, open an issue or discussion first to agree on intended behavior and platform scope.
4. Do not include real user documents, personal information, API keys, OAuth tokens, or other secrets in issues, tests, fixtures, commits, or screenshots. Use synthetic fixtures.

## Development principles
- Preserve user content. Prefer explicit, opt-in actions for destructive transformations.
- Do not claim parity when an implementation is only an approximation. Document platform/API boundaries and known data-loss risks.
- Keep the three platform integrations separate. Share concepts and documentation where useful, but do not assume code or packages are interchangeable.
- Add regression tests for behavior changes, especially table transformations, text replacement, pagination, and formatting.
- Keep accessibility in scope: contrast, readable typography, semantic structure, keyboard use, and useful descriptions.
- Update the relevant platform guide, porting matrix, changelog, and release/build checks when behavior or packaging changes.
- Use Mermaid diagrams for pipelines and decision flows when a diagram materially improves understanding.
- Link users seeking current documentation for the original Word product to https://vistatypelp.org/ rather than the repository's implementation-source folder.

## Suggested workflow
1. Fork the repository and create a focused branch from the current default branch.
2. Make one coherent change per pull request where practical.
3. Add or update tests and documentation with the implementation.
4. Run the checks for the affected platform (see below) and report any checks you could not run.
5. Review the diff for accidental generated files, credentials, private content, and unrelated changes.
6. Open a pull request using the repository template. Explain the problem, behavior change, compatibility implications, tests, and remaining limitations.

Do not merge your own pull request unless you have repository authorization and the project's maintainers have approved it.

## Platform test guidance
Run commands from the repository root unless stated otherwise.

### Google Docs add-on
- Run the repository GitHub Actions CI workflow, which validates Apps Script syntax and the manifest, executes mocked runtime smoke tests, runs Python source/documentation checks, and generates documentation/template assets.
- Core test entry points are GoogleDoc/tests/runtime_smoke.js, GoogleDoc/tests/test_sources.py, and the build-asset tests under GoogleDoc/tests/.
- Run the Google Docs checks locally from the repository root:
  ```bash
  python -m pip install python-docx
  cd GoogleDoc
  for source in Code.gs modules/*.gs; do node --check < "$source"; done
  python -m json.tool appsscript.json >/dev/null
  node tests/runtime_smoke.js
  python -m unittest discover -s tests -v
  python tools/build_assets.py --output-dir /tmp/vistatype-google-docs
  ```
- Mocked tests do not replace a live Google Workspace test deployment. Enable the Advanced Google Docs service and Google Docs API in a test Cloud project, use a duplicate document, and test representative content before release.

### LibreOffice Writer
- Follow build and test instructions in LibreOffice/docs/index.md and the LibreOffice developer guide.
- Run the Python test suite and extension/package validation used by the LibreOffice CI workflow.
- Test the built extension in a disposable LibreOffice profile and a copy of representative documents.

### Apache OpenOffice Writer
- Follow OpenOffice-specific build and test instructions under OpenOffice/.
- Preserve Python 2.7 compatibility requirements where the OpenOffice implementation requires them.
- Test the built OXT in a disposable OpenOffice profile and a copy of representative documents.

If a platform's local test process is not documented or cannot be run in your environment, state that explicitly rather than reporting the change as tested.

## Documentation and release assets
Update the documentation belonging to the affected platform. If a command is unsupported because of an API boundary, describe what is unavailable, whether an alternative exists, and any manual workflow or data-loss risk. Keep generated user guides, templates, source archives, and release verification in sync with their source documentation.

## Pull request review checklist
- [ ] Scope and affected platform(s) are identified.
- [ ] Behavior is tested, or unavailable tests are explicitly identified.
- [ ] Destructive operations have preflight checks or clear warnings.
- [ ] Documentation, Mermaid diagrams, and changelog are updated where appropriate.
- [ ] No secrets, personal data, or private source documents are included.
