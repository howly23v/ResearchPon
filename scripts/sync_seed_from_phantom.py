from pathlib import Path
import re
import subprocess

ROOT = Path(r"C:\Users\ring bang\Documents\ResearchPon")
PHANTOM = Path(r"C:\Users\ring bang\Documents\ResearchPhantom\index.html")
TARGET = ROOT / "src" / "data" / "seed-data.js"

text = PHANTOM.read_text(encoding="utf-8")
lines = text.splitlines(keepends=True)

start = next(
    i for i, line in enumerate(lines)
    if line.lstrip().startswith("const SEED_DATA")
)

end = next(
    i for i in range(start + 1, len(lines))
    if lines[i].strip() == "};"
)

block = "".join(lines[start:end + 1])

block = re.sub(
    r'(?m)^(\s*)["'']?dated["'']?(\s*:)',
    r'\1last_updated\2',
    block,
    count=1
)

header = """/* ResearchPon research data ONLY.
 * Jules / automated updaters: edit this file and nothing else.
 * Schema: DATA_CONTRACT.md at repo root.
 */
"""

previous = TARGET.read_text(encoding="utf-8")

try:
    TARGET.write_text(header + block + "\n", encoding="utf-8")
    subprocess.run(
        ["node", str(ROOT / "scripts" / "validate-seed.js")],
        cwd=ROOT,
        check=True
    )
except Exception:
    TARGET.write_text(previous, encoding="utf-8")
    raise

print("ResearchPon seed sync complete.")
print("UI/CSS/app.js were NOT modified.")
