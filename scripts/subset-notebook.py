"""Subset Xiaolai v3.126 for the screening room. Run from repository root."""
from pathlib import Path
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
sources = [root / "index.html", root / "studio.html", root / "public/paper/cover.js"]
sources.extend((root / "src").rglob("*.ts"))
text = "".join(path.read_text(encoding="utf-8") for path in sources)
font = TTFont(sys.argv[1])
options = subset.Options()
options.flavor = "woff2"
options.hinting = False
options.name_IDs = ["*"]
options.name_languages = ["*"]
subsetter = subset.Subsetter(options=options)
subsetter.populate(text=text, unicodes=range(32, 256))
subsetter.subset(font)
names = {1: "Peekaboo Notebook", 2: "Regular", 3: "Peekaboo Notebook 1.0",
         4: "Peekaboo Notebook Regular", 6: "PeekabooNotebook-Regular",
         16: "Peekaboo Notebook", 17: "Regular"}
for record in font["name"].names:
    if record.nameID in names:
        record.string = names[record.nameID].encode(record.getEncoding())
font.flavor = "woff2"
font.save(root / "public/paper/notebook.woff2")
print("Subset saved,", len(font.getBestCmap()), "characters")
