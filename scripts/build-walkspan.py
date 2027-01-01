"""Rebuild the standalone, keyless ZIP with Python 3 and Node.js 24."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
app = Path("public/research/walkspan")
files = [app/name for name in (
    "index.html","map.css","access.mjs","map.mjs","model.mjs","vaxjo.mjs","streets.mjs",
    "vaxjo.bin","buildings.bin","relief.bin","linden.html","style.css","city.mjs","cartography.mjs","studio.mjs"
)]
files += [Path("scripts/vaxjo")/name for name in ("README.md","prepare.py","queries.json","models.py")]
files.append(Path("tests/vaxjo.test.mjs"))
files += [Path(name) for name in ("src/lib/research-ai.server.ts","tests/research-ai.test.mjs","tests/walkspan.test.mjs")]
entries = {str(f.as_posix()):f for f in files}
entries.update({"README.md":app/"README.md","scripts/walkspan-server.mjs":Path("scripts/walkspan-server.mjs")})
with ZipFile(root / "public/Walkspan.zip", "w") as archive:
    for dest, path in entries.items():
        info = ZipInfo("Walkspan/"+dest)
        info.external_attr = 0o100644 << 16
        info.create_system = 3
        archive.writestr(info, (root / path).read_bytes(), compress_type=ZIP_DEFLATED)
    archive.writestr(ZipInfo("Walkspan/.gitignore"), ".env\n.env.*\nnode_modules/\n")
    archive.writestr(ZipInfo("Walkspan/server.mjs"), "import \"./scripts/walkspan-server.mjs\";\n")
