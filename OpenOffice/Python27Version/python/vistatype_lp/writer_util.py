# -*- coding: utf-8 -*-
# VistaType Large Print for LibreOffice
# Copyright (C) 2015-2026 Jerry Whittaker
# SPDX-License-Identifier: GPL-3.0-or-later

"""Small Writer/UNO helpers shared by the large-print modules.

These helpers encode facts about the Writer object model that the first
implementation got wrong (see ``bug_remediation.json``):

* points convert to 1/100 mm with ``2540 / 72`` (not 100);
* Word style names are not Writer style names;
* ``doc.getText().createEnumeration()`` yields only top-level paragraphs and
  tables, so table cells, headers/footers, frames and footnotes need their own walk;
* ``"\\n"`` in ``insertString`` is a soft line break, not a paragraph break;
* ``table.getAnchor()`` cannot locate a table; the neighbouring paragraph can.
"""

from __future__ import absolute_import, division, print_function, unicode_literals

from vistatype_lp.compat import re, compat_round  # noqa: F401

# Not a macro file: an empty tuple keeps these functions out of Tools > Macros. Run macros.py.
g_exportedScripts = ()

PARAGRAPH_BREAK = 0  # com.sun.star.text.ControlCharacter.PARAGRAPH_BREAK
LINE_BREAK = 1  # com.sun.star.text.ControlCharacter.LINE_BREAK

# Programmatic (API) name. "Default Paragraph Style" is only the name shown in the
# UI: LibreOffice 24.2 also accepts it in getByName, 26.8 does not.
DEFAULT_PARAGRAPH_STYLE = "Standard"
# Font applied by every large-print conversion. It must be installed on the computer.
LARGE_PRINT_FONT = "Atkinson Hyperlegible Next"


def pt_to_hmm(points):
    """Convert typographic points to Writer's 1/100 mm units."""
    return compat_round(float(points) * 2540 / 72)


def uno_constant(group_and_name):
    """Return a UNO constants-group member (these are not enums)."""
    import uno

    return uno.getConstantByName(group_and_name)


# ---------------------------------------------------------------- styles --
_TOC_RE = re.compile(r"^TOC\s*(\d+)$", re.IGNORECASE)


def resolve_paragraph_style(doc, name):
    """Map a Word/legacy paragraph-style name to the Writer style that exists.

    Returns ``None`` when the document has no equivalent, so callers can skip
    or fail loudly instead of writing an invalid ``ParaStyleName``.
    """
    styles = doc.getStyleFamilies().getByName("ParagraphStyles")
    candidates = [name]
    key = name.strip().lower()
    if key in ("normal", "default", "standard", "default paragraph style"):
        candidates = [DEFAULT_PARAGRAPH_STYLE, name, "Default Paragraph Style"]
    elif key in ("text body", "body text"):
        candidates += ["Text body", "Body Text"]
    else:
        match = _TOC_RE.match(name.strip())
        if match:
            candidates.append("Contents " + match.group(1))
    for candidate in candidates:
        if styles.hasByName(candidate):
            return candidate
    return None


def canonical_style_name(doc, name):
    """Return the programmatic name Writer reports in ``ParaStyleName``."""
    resolved = resolve_paragraph_style(doc, name)
    if resolved is None:
        return None
    styles = doc.getStyleFamilies().getByName("ParagraphStyles")
    try:
        return styles.getByName(resolved).getName()
    except Exception:  # pragma: no cover - defensive for exotic style objects
        return resolved


# ------------------------------------------------------------- traversal --
def _is_paragraph(element):
    try:
        return bool(element.supportsService("com.sun.star.text.Paragraph"))
    except Exception:
        return hasattr(element, "getString") and hasattr(element, "ParaStyleName")


def _is_table(element):
    try:
        return bool(element.supportsService("com.sun.star.text.TextTable"))
    except Exception:
        return False


def walk_text(text, tables=True):
    """Yield every paragraph in one text story, descending into table cells."""
    enumeration = text.createEnumeration()
    while enumeration.hasMoreElements():
        element = enumeration.nextElement()
        if _is_paragraph(element):
            yield element
        elif tables and _is_table(element):
            for cell_name in element.getCellNames():
                for item in walk_text(element.getCellByName(cell_name), tables):
                    yield item


def _page_style_texts(doc):
    try:
        page_styles = doc.getStyleFamilies().getByName("PageStyles")
        names = page_styles.getElementNames()
    except Exception:
        return
    for name in names:
        style = page_styles.getByName(name)
        for prop in (
            "HeaderText", "HeaderTextLeft", "HeaderTextFirst",
            "FooterText", "FooterTextLeft", "FooterTextFirst",
        ):
            try:
                text = style.getPropertyValue(prop)
            except Exception:
                continue
            if text is not None:
                yield text


def iter_paragraphs(
    doc,
    tables=True,
    headers_footers=True,
    frames=True,
    footnotes=True,
):
    """Yield every real paragraph in the document, in every text story.

    The result is materialised first so that edits made by the caller cannot
    invalidate the enumerations.
    """
    collected = list(walk_text(doc.getText(), tables))
    if headers_footers:
        for text in _page_style_texts(doc):
            collected.extend(walk_text(text, tables))
    if frames:
        try:
            frame_names = doc.getTextFrames().getElementNames()
            for name in frame_names:
                collected.extend(walk_text(doc.getTextFrames().getByName(name).getText(), tables))
        except Exception:
            pass
    if footnotes:
        try:
            for index in range(doc.getFootnotes().getCount()):
                collected.extend(walk_text(doc.getFootnotes().getByIndex(index).getText(), tables))
        except Exception:
            pass
    return iter(collected)


def body_paragraphs(doc):
    """Top-level body paragraphs only (no tables or other stories)."""
    return list(walk_text(doc.getText(), tables=False))


def selected_paragraphs(doc):
    """Paragraphs touched by the current selection (empty if nothing selected)."""
    found = []
    selection = doc.getCurrentController().getSelection()
    for index in range(selection.getCount()):
        item = selection.getByIndex(index)
        if not item.getString():
            continue
        enumeration = item.createEnumeration()
        while enumeration.hasMoreElements():
            element = enumeration.nextElement()
            if _is_paragraph(element):
                found.append(element)
    return found


# -------------------------------------------------------------- insertion --
def insert_paragraphs(text, cursor, lines, line_break=False):
    """Insert ``lines`` separated by real paragraph (or soft line) breaks.

    Returns the number of characters inserted (excluding the breaks).
    """
    inserted = 0
    for index, line in enumerate(lines):
        if index:
            text.insertControlCharacter(cursor, LINE_BREAK if line_break else PARAGRAPH_BREAK, False)
        if line:
            text.insertString(cursor, line, False)
            inserted += len(line)
    return inserted


def paragraph_after_table(doc, table):
    """Return the paragraph that follows a top-level body table.

    Writer always keeps a paragraph after a table. ``table.getAnchor()`` is
    unbound for tables, so the neighbour from the body enumeration is the only
    reliable insertion point.
    """
    enumeration = doc.getText().createEnumeration()
    name = table.getName()
    seen = False
    while enumeration.hasMoreElements():
        element = enumeration.nextElement()
        if seen:
            if _is_paragraph(element):
                return element
            continue
        if _is_table(element) and element.getName() == name:
            seen = True
    raise ValueError("Table %r is not a top-level body table with a following paragraph." % name)


def cursor_after_table(doc, table):
    """Cursor at the start of the paragraph following ``table``."""
    paragraph = paragraph_after_table(doc, table)
    return doc.getText().createTextCursorByRange(paragraph.getStart())


# --- Differences between LibreOffice and Apache OpenOffice -----------------

def border_line(color=0x000000, width=0, none=False):
    """A border line. OpenOffice lacks BorderLine2, so fall back to BorderLine."""
    import uno

    try:
        line = uno.createUnoStruct(str("com.sun.star.table.BorderLine2"))
        line.LineWidth = width
        line.LineStyle = 32767 if none else 0  # NONE or SOLID
    except Exception:
        line = uno.createUnoStruct(str("com.sun.star.table.BorderLine"))
    line.Color, line.OuterLineWidth, line.InnerLineWidth, line.LineDistance = color, width, 0, 0
    return line


def line_width(line):
    """The width of a UNO border line of either type."""
    return getattr(line, "LineWidth", line.OuterLineWidth)


def table_border_name(table):
    """The table border property this office offers (TableBorder2 or TableBorder)."""
    return "TableBorder2" if hasattr(table, "TableBorder2") else "TableBorder"


def has_property(target, name):
    """True when a UNO object has the named property."""
    return bool(target.getPropertySetInfo().hasPropertyByName(name))


def show_message_box(window, title, text):
    """An information box with an OK button."""
    import uno

    kind = uno.Enum(str("com.sun.star.awt.MessageBoxType"), str("INFOBOX"))
    window.getToolkit().createMessageBox(window, kind, 1, title, text[:3000]).execute()
