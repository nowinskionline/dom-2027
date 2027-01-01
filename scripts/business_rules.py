"""Render public business rules from Markdown and the release configuration."""
from html import escape
from pathlib import Path
import re

def render(out, criteria):
    def fmt(n): return f"{n:,}".replace(",", " ")
    vals = {
        "MIN_AREA": fmt(criteria["min_area_m2"]),
        "MAX_PRICE": fmt(criteria["max_price_pln"]),
        "MAX_PER_M2": fmt(criteria["max_price_per_m2"]),
        "MIN_ROOMS": str(criteria["min_rooms"]),
        "THREE_FROM": fmt(criteria["three_rooms_from_m2"]),
        "DISTRICTS": ", ".join(criteria["districts"]),
        "ELEVATOR": "Wymaga windy true lub piętra 0" if criteria["elevator_or_ground"] else "Warunek wyłączony",
    }
    md = Path("docs/BUSINESS-RULES.md").read_text()
    for key, value in vals.items():
        md = md.replace("@@" + key + "@@", value)
    if "@@" in md:
        raise ValueError("Unresolved business-rules marker")
    (out / "docs/BUSINESS-RULES.md").write_text(md)
    blocks = []
    lines = iter(md.splitlines())
    for line in lines:
        if line.startswith("# "):
            blocks.append("<h1>" + escape(line[2:]) + "</h1>")
        elif line.startswith("## "):
            blocks.append("<h2>" + escape(line[3:]) + "</h2>")
        elif line.startswith("|"):
            cols = lambda s: [escape(c.strip()) for c in s.strip("|").split("|")]
            header = cols(line)
            separator = next(lines)
            if not all(re.fullmatch(r":?-+:?", s.strip()) for s in separator.strip("|").split("|")):
                raise ValueError("Invalid table separator")
            blocks.append('<div class="table-wrap"><table><thead><tr>' + "".join('<th scope="col">'+c+"</th>" for c in header) + "</tr></thead><tbody>")
            for row in lines:
                if not row.startswith("|"):
                    if row.strip(): raise ValueError("Missing blank line after table")
                    break
                cells = cols(row)
                if len(cells) != len(header): raise ValueError("Table column mismatch")
                blocks.append("<tr>"+"".join("<td>"+c+"</td>" for c in cells)+"</tr>")
            blocks.append("</tbody></table></div>")
        elif line.strip():
            blocks.append("<p>"+escape(line)+"</p>")
    html = """<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Reguły biznesowe · DOM 2027</title>
<style>*{box-sizing:border-box}body{max-width:1180px;margin:auto;padding:22px;background:#f6f7f4;color:#16382e;font:16px/1.55 system-ui}a{color:#176247}nav{display:flex;flex-wrap:wrap;gap:18px;font-size:14px}h1{font:normal clamp(30px,5vw,47px)/1.15 Georgia;margin:30px 0}h2{font:normal 28px/1.15 Georgia;margin:35px 0 10px}p{max-width:90ch}.table-wrap{overflow-x:auto;border:1px solid #dce4df;border-radius:12px;background:white}table{border-collapse:collapse;width:100%;min-width:650px;font-size:14px}td,th{padding:10px 12px;text-align:left;vertical-align:top;border-bottom:1px solid #dce4df}th{background:#e2eee8}tr:last-child td{border-bottom:0}footer{margin:28px 0}</style></head><body>
<nav><a href="portal.html">← Portal</a><a href="architektura.html">Architektura</a><a href="import.html">Import i kryteria</a><a href="docs/BUSINESS-RULES.md">Markdown dla AI</a></nav><main>
""" + "\n".join(blocks) + """</main><footer><a href="docs/USE-CASES.md">Use Cases</a> · <a href="docs/OPERATIONS.md">Operacje</a> · <a href="portal-config.json">Konfiguracja</a></footer></body></html>"""
    (out / "reguly-biznesowe.html").write_text(html)
