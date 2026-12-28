VistaType Large Print for Apache OpenOffice
================================================

EXPERIMENTAL: not yet thoroughly tried in Apache OpenOffice. Work on copies.

In this zip
  vistatype-lp.oxt            the extension (keep this exact file name)
  LargePrintTemplate_OO.ott  the large-print template
  OpenOffice-Users-Guide.odt  the user's guide
  LICENSE                     GNU General Public License v3

1. Install the fonts
  Two are needed: "Atkinson Hyperlegible Next" (text) and "Atkinson
  Hyperlegible Mono" (preformatted and code text). Use the copies with the
  grave accent repaired, in the fonts folder of the source code:
    github.com/mrhunsaker/vistatype-lp-for-libreoffice/tree/main/fonts
  Unzip each and install the .otf files, then restart the office.

2. Install the extension
  In Writer: Tools > Extension Manager > Add, then choose vistatype-lp.oxt.
  Remove an older VistaType first if one is listed.
  Do not use the LibreOffice extension: it has the same name but will not work.
  Close OpenOffice and its Quickstarter, then open it again.

3. Put the template in place
  Copy LargePrintTemplate_OO.ott, keeping its name, into your template folder:

    Linux    ~/.openoffice/4/user/template/
    Windows  %APPDATA%\OpenOffice\4\user\template\
    macOS    ~/Library/Application Support/OpenOffice/4/user/template/

  If your folder is somewhere else, look it up in Tools > Options > OpenOffice > Paths > Templates
  (use the folder in your own user profile). Create the folder if it is missing.

  The command "Attach the large-print template" (Tools dialog) then uses it.
  Without this step the extension uses the copy built into it, so copy the
  file only if you want to open or change the template yourself.

4. Start
  Work on a copy of your document. Click a pink toolbar button; for a first
  run use Convert > "Do everything at" your size. See the user's guide.
