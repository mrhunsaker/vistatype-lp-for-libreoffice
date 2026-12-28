# VistaType Large Print for Apache OpenOffice
# Copyright (C) 2015-2026 Jerry Whittaker
# SPDX-License-Identifier: GPL-3.0-or-later
"""Monospace text and unknown styles in imported documents.

Runs before the rest of a conversion, while the imported fonts are still there:
anything set in a fixed-width font moves to Atkinson Hyperlegible Mono, and
paragraphs in styles Writer and VistaType do not know become normal text, so
they follow the large-print size.
"""
from vistatype_lp.compat import re  # noqa: F401
from .writer_util import has_property

# Not a macro file: an empty tuple keeps these functions out of Tools > Macros. Run macros.py.
g_exportedScripts = ()

MONO_FONT = "Atkinson Hyperlegible Mono"

_MONO_HINTS = ("mono", "courier", "consolas", "typewriter", "lucida console", "menlo", "monaco",
               "inconsolata", "source code", "fira code", "cascadia", "terminal", "andale",
               "letter gothic", "prestige elite", "ocr a", "ocr-a", "fixedsys", "cousine")
BODY_STYLES = ("Text body", "Text body indent", "First line indent")


def is_monospace(font_name):
    """True for fixed-width font names ("Monotype" is a maker, not a kind of font)."""
    name = (font_name or "").lower().replace("monotype", "")
    return any(hint in name for hint in _MONO_HINTS)


def _texts(doc):
    """Body, table cells, footnotes, endnotes, frames, headers and footers."""
    texts = [doc.getText()]
    for notes in (doc.getFootnotes(), doc.getEndnotes()):
        texts += [notes.getByIndex(index) for index in range(notes.getCount())]
    frames = doc.getTextFrames()
    texts += [frames.getByName(name) for name in frames.getElementNames()]
    pages = doc.getStyleFamilies().getByName("PageStyles")
    for name in pages.getElementNames():
        page = pages.getByName(name)
        for part in ("Header", "Footer"):
            if (name == "Standard" or page.isInUse()) and page.getPropertyValue(part + "IsOn"):
                texts.append(page.getPropertyValue(part + "Text"))
    return texts


def _paragraphs(text):
    elements = text.createEnumeration()
    while elements.hasMoreElements():
        element = elements.nextElement()
        if element.supportsService("com.sun.star.text.TextTable"):
            for cell_name in element.getCellNames():
                for paragraph in _paragraphs(element.getCellByName(cell_name)):
                    yield paragraph
        else:
            yield element


def _monospace_ranges(paragraphs):
    """A cursor over every run that is currently shown in a fixed-width font."""
    ranges = []
    for paragraph in paragraphs:
        portions = paragraph.createEnumeration()
        while portions.hasMoreElements():
            run = portions.nextElement()
            if (run.getPropertyValue("TextPortionType") == "Text"
                    and is_monospace(run.getPropertyValue("CharFontName"))):
                ranges.append(paragraph.getText().createTextCursorByRange(run))
    return ranges


def _replacement_style(name, style, known):
    """What an unknown or body-text style becomes, or None to keep it."""
    if name in known or (not style.isUserDefined() and name not in BODY_STYLES):
        return None
    heading = re.match(r"heading\s*#?\s*([1-9])", name.lower())
    level = 0
    if has_property(style, "OutlineLevel"):
        level = style.getPropertyValue("OutlineLevel") or 0
    if heading or level:
        return "Heading %d" % (int(heading.group(1)) if heading else level)
    if is_monospace(style.getPropertyValue("CharFontName")):
        return "Preformatted Text"
    return "Standard"


def normalize_imported_styles(doc, known=()):
    """Move monospace text to the Mono font and unknown styles to normal text.

    ``known`` lists the VistaType style names to keep. Unknown styles that are
    headings stay headings, and unknown monospace styles become preformatted
    text. List numbering is kept.
    """
    styles = doc.getStyleFamilies().getByName("ParagraphStyles")
    remapped = 0
    mono = []
    for text in _texts(doc):
        paragraphs = list(_paragraphs(text))
        mono += _monospace_ranges(paragraphs)
        for paragraph in paragraphs:
            name = paragraph.getPropertyValue("ParaStyleName")
            if not styles.hasByName(name):
                continue
            target = _replacement_style(name, styles.getByName(name), known)
            if target is None or target == name:
                continue
            numbering = paragraph.getPropertyValue("NumberingStyleName")
            paragraph.setPropertyValue("ParaStyleName", target)
            if numbering and paragraph.getPropertyValue("NumberingStyleName") != numbering:
                paragraph.setPropertyValue("NumberingStyleName", numbering)
            remapped += 1
    for cursor in mono:
        cursor.setPropertyValue("CharFontName", MONO_FONT)
    return {"styles_made_normal": remapped, "monospace_runs": len(mono)}


def monospace_style_names(styles):
    """Paragraph styles that are preformatted or set in a fixed-width font now."""
    names = set()
    for name in styles.getElementNames():
        style = styles.getByName(name)
        if name.startswith("Preformatted") or (
                has_property(style, "CharFontName")
                and is_monospace(style.getPropertyValue("CharFontName"))):
            names.add(name)
    return names


def set_monospace_character_styles(doc):
    """Character styles that carry their own fixed-width font (Source Text and so on)."""
    styles = doc.getStyleFamilies().getByName("CharacterStyles")
    for name in styles.getElementNames():
        style = styles.getByName(name)
        if (style.getPropertyState("CharFontName").value == "DIRECT_VALUE"
                and is_monospace(style.getPropertyValue("CharFontName"))):
            style.setPropertyValue("CharFontName", MONO_FONT)


def raise_small_character_styles(doc, size):
    """Character styles with their own size below the minimum follow the paragraph instead."""
    styles = doc.getStyleFamilies().getByName("CharacterStyles")
    for name in styles.getElementNames():
        style = styles.getByName(name)
        if (style.getPropertyState("CharHeight").value == "DIRECT_VALUE"
                and style.getPropertyValue("CharHeight") < size):
            style.setPropertyToDefault("CharHeight")
