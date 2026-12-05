"""Crop the seven questions from the scanned Sunshine Math Week 1 PDF."""
from pathlib import Path
import pymupdf

out = Path('test-images/week1')
out.mkdir(parents=True, exist_ok=True)
doc = pymupdf.open('test-pdfs/week-1.pdf')
clips = [(0, 120, 486), (0, 486, 637), (0, 637, 700),
         (1, 65, 245), (1, 255, 320), (1, 330, 575), (1, 585, 700)]
for number, (page, top, bottom) in enumerate(clips, 1):
    rect = pymupdf.Rect(35, top, doc[page].rect.width - 35, bottom)
    doc[page].get_pixmap(matrix=pymupdf.Matrix(1.7, 1.7), clip=rect, alpha=False).save(out / f'q{number:02}.png')
print('Rendered 7 Week 1 questions.')
