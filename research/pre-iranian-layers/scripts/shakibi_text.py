"""Shakibi, A Concise Etymologic Dictionary of the Persian Language, vol. 1 (A-I): the text layer, column by column.
Writes raw/etymology/shakibi/text/pNNNN.txt (git-ignored: the book's text stays private; the site publishes forms in brief, cited)."""
import os, sys, pdfplumber
PDF, OUT = "raw/etymology/shakibi-v1.pdf", "raw/etymology/shakibi/text"
os.makedirs(OUT, exist_ok=True)
pdf = pdfplumber.open(PDF)
a, b = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) == 3 else (1, len(pdf.pages))
for n in range(a, b + 1):
    pg = pdf.pages[n - 1]; W, H = pg.width, pg.height
    cols = [pg.crop((0, 0, W / 2, H)).extract_text() or "", pg.crop((W / 2, 0, W, H)).extract_text() or ""]
    open(os.path.join(OUT, "p%04d.txt" % n), "w").write("\n".join(cols))
print("pages", a, "-", b)
