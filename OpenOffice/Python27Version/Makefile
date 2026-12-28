# VistaType Large Print for Apache OpenOffice (Python 2.7 port). Run from this folder.
PYTHON  ?= python3
PYTHON2 ?= python2.7
UNOPKG  ?= /opt/openoffice4/program/unopkg
OXT      = built-extension/vistatype-lp.oxt

.PHONY: build install remove test parity icons template testdoc commands guide clean

build:            ## package the extension (PYTHON may be OpenOffice's own python)
	$(PYTHON) extension/build_extension.py

install: build    ## close OpenOffice and its Quickstarter first
	-$(UNOPKG) remove org.vistatype.largeprint
	$(UNOPKG) add $(OXT)

remove:
	$(UNOPKG) remove org.vistatype.largeprint

test: template    ## unit tests under Python 2.7 (refreshes the ODF 1.2 template first)
	$(PYTHON2) -B -m unittest discover -s tests -v
	$(PYTHON) -B -m unittest tests/test_docs.py

parity:           ## compare every command with the LibreOffice version (needs LibreOffice)
	PYTHON2=$(PYTHON2) $(PYTHON) tests/bridge/run_parity.py

icons:            ## needs Pillow
	$(PYTHON) extension/make_icons.py

template:         ## needs LibreOffice and its Python 3 uno module
	$(PYTHON) templates/build_template.py

testdoc:          ## needs LibreOffice and its Python 3 uno module
	$(PYTHON) tests/fixtures/make_test_document.py

commands:         ## refresh the command reference in the user guide
	$(PYTHON) docs/command_reference.py

guide: commands   ## needs pandoc and LibreOffice
	$(PYTHON) docs/build_user_guide.py

clean:
	rm -f $(OXT)
	find . -name "*.pyc" -delete
	find . -name __pycache__ -type d -exec rm -rf {} +
