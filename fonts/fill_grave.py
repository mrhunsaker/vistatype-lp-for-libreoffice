import argparse
import os
from collections import Counter
import fontforge

SRC_CODE = 0x0300  # gravecomb (768)
DST_CODE = 0x0060  # grave (96)


def is_empty(glyph):
    return len(glyph.foreground) == 0 and len(glyph.references) == 0


def detect_monospace_width(font):
    """Infer the monospace advance width programmatically from glyph metrics."""
    widths = Counter()
    for g in font.glyphs():
        # Skip combining marks (often 0 width) and unencoded/empty placeholders if needed
        if g.unicode == -1 and is_empty(g):
            continue
        if g.width > 0:
            widths[g.width] += 1

    if not widths:
        return None

    # Prefer the dominant width among spacing glyphs (excluding 0-width marks)
    non_combining = Counter()
    for g in font.glyphs():
        if g.width > 0 and not (0x0300 <= g.unicode <= 0x036F):
            non_combining[g.width] += 1

    pool = non_combining if non_combining else widths
    majority_width, majority_count = pool.most_common(1)[0]
    total = sum(pool.values())

    # If post.isFixedPitch is set, trust the majority width; otherwise confirm strong consensus
    if getattr(font, "isFixedPitch", False) or (majority_count / total) >= 0.5:
        return majority_width

    return majority_width


def center_glyph_horizontally(glyph, advance_width):
    """Translate glyph geometry so left side bearing == right side bearing inside advance_width."""
    glyph.width = advance_width
    if is_empty(glyph):
        return False

    xmin, _, xmax, _ = glyph.boundingBox()
    glyph_width = xmax - xmin
    target_lsb = (advance_width - glyph_width) / 2.0
    dx = target_lsb - xmin

    if abs(dx) < 0.5:
        return False

    # Transform foreground contours and any component references together
    matrix = (1.0, 0.0, 0.0, 1.0, dx, 0.0)
    glyph.transform(matrix)
    return True


def verify_monospace(font, expected_width):
    actual = font[DST_CODE].width
    xmin, _, xmax, _ = font[DST_CODE].boundingBox()
    lsb = xmin
    rsb = actual - xmax
    return actual == expected_width, actual, lsb, rsb


def patch_font(path, monospace=False, center=False):
    font = fontforge.open(path)
    try:
        if SRC_CODE not in font:
            print(f"[skip] {path}: no U+0300 (gravecomb)")
            return

        src_glyph = font[SRC_CODE]
        if is_empty(src_glyph):
            print(f"[skip] {path}: U+0300 is empty")
            return

        dst_glyph = font[DST_CODE] if DST_CODE in font else font.createChar(DST_CODE, "grave")
        changed = False

        if is_empty(dst_glyph):
            font.selection.none()
            font.selection.select(SRC_CODE)
            font.copy()

            font.selection.none()
            font.selection.select(DST_CODE)
            font.paste()
            changed = True

        target_width = None
        if monospace:
            target_width = detect_monospace_width(font)
            if target_width is not None:
                if dst_glyph.width != target_width:
                    dst_glyph.width = target_width
                    changed = True
                if center and center_glyph_horizontally(dst_glyph, target_width):
                    changed = True
        elif dst_glyph.width == 0 and src_glyph.width > 0:
            dst_glyph.width = src_glyph.width
            changed = True

        if not changed:
            print(f"[skip] {path}: U+0060 already matches target state")
            return

        out_dir = os.path.join(os.path.dirname(path), "patched")
        os.makedirs(out_dir, exist_ok=True)
        out_path = os.path.join(out_dir, os.path.basename(path))
        font.generate(out_path)

        # Verification pass on the generated font
        check_font = fontforge.open(out_path)
        try:
            if monospace and target_width is not None:
                ok, actual, lsb, rsb = verify_monospace(check_font, target_width)
                print(
                    f"[ok]   {path} -> {out_path} "
                    f"(width_ok={ok}, width={actual}/{target_width}, lsb={lsb:.1f}, rsb={rsb:.1f})"
                )
            else:
                print(f"[ok]   {path} -> {out_path} (width={check_font[DST_CODE].width})")
        finally:
            check_font.close()
    finally:
        font.close()


def parse_args():
    parser = argparse.ArgumentParser(
        description="Fill empty U+0060 (grave) from U+0300 (gravecomb) across font styles."
    )
    parser.add_argument(
        "paths",
        nargs="+",
        help="Font files or directories containing font styles (.ttf, .otf, .sfd).",
    )
    parser.add_argument(
        "--monospace",
        action="store_true",
        help="Detect monospace advance width programmatically and enforce it on U+0060.",
    )
    parser.add_argument(
        "--center",
        action="store_true",
        help="With --monospace, horizontally center U+0060 so LSB == RSB.",
    )
    return parser.parse_args()


def main():
    args = parse_args()
    for target in args.paths:
        if os.path.isdir(target):
            for name in sorted(os.listdir(target)):
                if name.lower().endswith((".ttf", ".otf", ".sfd")):
                    patch_font(
                        os.path.join(target, name),
                        monospace=args.monospace,
                        center=args.center,
                    )
        else:
            patch_font(target, monospace=args.monospace, center=args.center)


if __name__ == "__main__":
    main()