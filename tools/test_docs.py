#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# SPDX-License-Identifier: GPL-3.0-or-later
"""Documentation checks for the whole repository: python3 tools/test_docs.py"""
import os
import re
import subprocess
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import build_reference as build  # noqa: E402
import reference_text as text  # noqa: E402


def markdown_files():
    out = subprocess.check_output(["git", "ls-files", "--cached", "--others", "--exclude-standard", "*.md"],
                                  cwd=ROOT).decode("utf-8")
    return [f for f in out.split("\n") if f]


def read(path):
    with open(os.path.join(ROOT, path), encoding="utf-8", errors="replace") as handle:
        return handle.read()


def anchors(path):
    found = set()
    for line in read(path).split("\n"):
        match = re.match(r"#+\s+(.*)", line)
        if match:
            found.add(re.sub(r"[^\w\- ]", "", match[1].strip().lower()).replace(" ", "-"))
    return found


class DocumentationTests(unittest.TestCase):
    def test_references_are_current(self):
        for path, content in build.outputs().items():
            self.assertEqual(read(path), content, path + ": run python3 tools/build_reference.py")

    def test_every_google_button_is_defined(self):
        buttons = {name for _title, rows in build.google_sections() for _label, name in rows}
        self.assertEqual(buttons, set(text.GOOGLE_ACTIONS))

    def test_every_toolbar_button_and_command_is_defined(self):
        for key in build.WRITERS:
            groups = build.writer_commands(build.WRITERS[key]["folder"])
            self.assertEqual([g for g, _t, _r in groups], list(text.BUTTONS))
            page = read(build.WRITERS[key]["out"])
            for _group, _title, rows in groups:
                for _label, name, _description in rows:
                    self.assertIn("`%s`" % name, page)

    def test_links_and_anchors(self):
        broken = []
        for path in markdown_files():
            body = re.sub(r"```.*?```", "", read(path), flags=re.S)
            for target in re.findall(r"\]\(<?([^)\s>]+)>?\)", body):
                if re.match(r"(https?:|mailto:)", target):
                    continue
                name, _, anchor = target.partition("#")
                full = os.path.normpath(os.path.join(os.path.dirname(path), name)) if name else path
                if not os.path.exists(os.path.join(ROOT, full)):
                    broken.append((path, target))
                elif anchor and full.endswith(".md") and anchor not in anchors(full):
                    broken.append((path, target))
        self.assertEqual(broken, [])

    def test_code_fences_are_closed(self):
        for path in markdown_files():
            marks = re.findall(r"^\s*(?:```|~~~)", read(path), flags=re.M)
            self.assertEqual(len(marks) % 2, 0, path)


if __name__ == "__main__":
    unittest.main()
