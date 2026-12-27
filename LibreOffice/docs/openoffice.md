# Apache OpenOffice

A separate, experimental build. The other pages of this site describe LibreOffice; Apache OpenOffice has its own
guide and files, and the two `.oxt` files are not interchangeable even though both are named `vistatype-lp.oxt`.

- [OpenOffice User's Guide (ODT)](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/OpenOffice-Users-Guide.odt)
- [User guide, text version](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/Python27Version/docs/user-guide.md)
- [Start here](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/README.md)
- [Developer README](https://github.com/mrhunsaker/vistatype-lp-for-libreoffice/blob/main/OpenOffice/Python27Version/README.md)

## Build

```bash
cd OpenOffice/Python27Version
python3 extension/build_extension.py
```

## Install

Add `built-extension/vistatype-lp.oxt` with Tools > Extension Manager and restart OpenOffice, including the
Quickstarter.
