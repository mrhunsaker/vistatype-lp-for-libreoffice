VistaType Large Print for LibreOffice
==========================================

In this zip
  vistatype-lp.oxt           the extension (keep this exact file name)
  LargePrintTemplate_LO.ott  the large-print template
  VistaType-Users-Guide.odt  the user's guide
  LICENSE                    GNU General Public License v3

1. Install the fonts
  Two are needed: "Atkinson Hyperlegible Next" (text) and "Atkinson
  Hyperlegible Mono" (preformatted and code text). Use the copies with the
  grave accent repaired, in the fonts folder of the source code:
    github.com/mrhunsaker/vistatype-lp-for-libreoffice/tree/main/fonts
  Unzip each and install the .otf files, then restart the office.

2. Install the extension
  In Writer: Tools > Extension Manager > Add, then choose vistatype-lp.oxt.
  Remove an older VistaType first if one is listed.
  Or, with LibreOffice closed: unopkg add --force vistatype-lp.oxt
  Close LibreOffice completely and open it again.

3. Put the template in place
  Copy LargePrintTemplate_LO.ott, keeping its name, into your template folder:

    Linux    ~/.config/libreoffice/4/user/template/
    Windows  %APPDATA%\LibreOffice\4\user\template\
    macOS    ~/Library/Application Support/LibreOffice/4/user/template/

  If your folder is somewhere else, look it up in Tools > Options > LibreOffice > Paths > Templates
  (use the folder in your own user profile). Create the folder if it is missing.

  The command "Attach the large-print template" (Tools dialog) then uses it.
  Without this step the extension uses the copy built into it, so copy the
  file only if you want to open or change the template yourself.

4. Start
  Work on a copy of your document. Click a pink toolbar button; for a first
  run use Convert > "Do everything at" your size. See the user's guide.
