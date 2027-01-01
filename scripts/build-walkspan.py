"""Rebuild the public cover diagram and standalone, keyless ZIP with Python 3 and Node.js 24."""
from pathlib import Path
from subprocess import check_output
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
app = Path("public/research/walkspan")
art = check_output(["node", "--input-type=module", "-e", """
import {drawMap} from './cartography.mjs';
import {solve,initial} from './city.mjs';
const selected={plan:initial,combo:solve(initial)[0]};
console.log('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 570" font-family="system-ui,sans-serif"><title>Walking access from The Exchange and East Gate in simulated Linden</title>'+drawMap(selected,null,false)+'</svg>');
"""], cwd=root/app)
(root / "public/work/Walkspan.svg").write_bytes(b"\n".join(line.rstrip() for line in art.splitlines() if line.strip()) + b"\n")
files = [app/name for name in ("index.html","style.css","mark.svg","city.mjs","cartography.mjs","studio.mjs")]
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
