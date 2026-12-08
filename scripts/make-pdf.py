"""Render every Civic Paper to PDF from its built page, using the print stylesheet.
Run: npm run pdf            (all papers in scripts/papers.json)
     npm run pdf -- warmth  (one paper)
Needs Python Playwright and Chromium; fonts: Gelasio and Liberation Sans stand in for Georgia and Arial.
"""
import http.server, socketserver, threading, functools, pathlib, sys, json, re
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent / "public"
PAPERS = json.loads((pathlib.Path(__file__).resolve().parent / "papers.json").read_text())
if len(sys.argv) > 1:
    PAPERS = [p for p in PAPERS if p["subject"] in sys.argv[1:]]

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
handler.log_message = lambda *a: None
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
PORT = httpd.server_address[1]
threading.Thread(target=httpd.serve_forever, daemon=True).start()


def footer(p):
    model = (ROOT / "assets" / p["subject"] / "model.js").read_text()
    version = re.search(r"VERSION = '([^']+)'", model).group(1)
    checked = re.search(r"CHECKED = '([^']+)'", model).group(1)
    return ('<div style="width:100%;font:7.5pt Arial,Liberation Sans,sans-serif;color:#56615c;padding:0 19mm;display:flex;justify-content:space-between">'
            f'<span>Leeds Intelligence Society &nbsp;·&nbsp; Civic Paper No. {p["no"]} &nbsp;·&nbsp; {p["title"]} &nbsp;·&nbsp; Draft v{version} &nbsp;·&nbsp; Facts checked {checked}</span>'
            '<span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>')

try:
    with sync_playwright() as pw:
        kwargs = {}
        for exe in ("/usr/bin/google-chrome", "/usr/bin/chromium"):
            if pathlib.Path(exe).exists(): kwargs["executable_path"] = exe; break
        b = pw.chromium.launch(**kwargs)
        for p in PAPERS:
            out = ROOT / p["subject"] / p["pdf"]
            pg = b.new_page()
            pg.goto(f"http://127.0.0.1:{PORT}/{p['subject']}/", wait_until="networkidle")
            pg.emulate_media(media="print")
            pg.pdf(path=str(out), format="A4", print_background=True, prefer_css_page_size=True,
                   display_header_footer=True, header_template="<span></span>", footer_template=footer(p),
                   margin={"top": "20mm", "bottom": "22mm", "left": "19mm", "right": "19mm"})
            pg.close()
            print("Wrote", out.relative_to(ROOT.parent), f"({out.stat().st_size // 1024} KB)")
        b.close()
finally:
    httpd.shutdown()
    httpd.server_close()
