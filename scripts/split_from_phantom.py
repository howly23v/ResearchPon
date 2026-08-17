"""One-shot splitter: ResearchPhantom/index.html -> ResearchPon src/ tree.

This script is the bootstrap extractor. After the first split, data updates
must only touch src/data/seed-data.js (see DATA_CONTRACT.md).
"""
from __future__ import annotations

from pathlib import Path

PHANTOM = Path(r"C:\Users\ring bang\Documents\ResearchPhantom\index.html")
ROOT = Path(r"C:\Users\ring bang\Documents\ResearchPon")


def slice_inclusive(lines: list[str], start: int, end: int) -> str:
    """1-based inclusive line slice, preserve original newlines."""
    return "".join(lines[start - 1 : end])


def main() -> None:
    text = PHANTOM.read_text(encoding="utf-8")
    lines = text.splitlines(keepends=True)
    assert len(lines) >= 3900, f"unexpected line count: {len(lines)}"

    styles = ROOT / "src" / "styles"
    ui = ROOT / "src" / "ui"
    data = ROOT / "src" / "data"
    styles.mkdir(parents=True, exist_ok=True)
    ui.mkdir(parents=True, exist_ok=True)
    data.mkdir(parents=True, exist_ok=True)

    # CSS lives inside <style> at line 15. Extract by known section comments.
    (styles / "main.css").write_text(
        "/* ResearchPon — Persona 5 base UI. Do not mix research data here. */\n"
        + slice_inclusive(lines, 16, 861),
        encoding="utf-8",
    )
    (styles / "hologram.css").write_text(
        "/* ResearchPon — Hologram Enhancement engine (golden core 1). */\n"
        + slice_inclusive(lines, 862, 1181),
        encoding="utf-8",
    )
    (styles / "jarvis.css").write_text(
        "/* ResearchPon — JARVIS / Volumetric Modal (golden core 2). */\n"
        + slice_inclusive(lines, 1182, 1656),
        encoding="utf-8",
    )

    # SEED_DATA block: from `const SEED_DATA` through the closing `};`
    seed_start = next(i for i, ln in enumerate(lines) if ln.startswith("const SEED_DATA"))
    seed_end = None
    for i in range(seed_start + 1, len(lines)):
        if lines[i].rstrip("\r\n") == "};":
            seed_end = i
            break
    if seed_end is None:
        raise SystemExit("SEED_DATA terminator not found")

    seed_body = "".join(lines[seed_start : seed_end + 1])
    (data / "seed-data.js").write_text(
        "/* ResearchPon research data ONLY.\n"
        " * Jules / automated updaters: edit this file and nothing else.\n"
        " * Schema: ../DATA_CONTRACT.md  (also copied as DATA_CONTRACT.md at repo root)\n"
        " */\n"
        + seed_body
        + "\n",
        encoding="utf-8",
    )

    print(f"wrote styles + seed-data.js ({seed_end - seed_start + 1} lines of data)")
    print(f"source lines={len(lines)} seed={seed_start + 1}-{seed_end + 1}")


if __name__ == "__main__":
    main()
