"""Extract the supporting illustration from the Week 2 worksheet."""
from pathlib import Path
import pymupdf

output = Path('test-images/week2')
output.mkdir(parents=True, exist_ok=True)
doc = pymupdf.open('test-pdfs/week-2.pdf')
doc[1].get_pixmap(matrix=pymupdf.Matrix(2, 2), clip=pymupdf.Rect(420, 625, 540, 700), alpha=False).save(output / 'balance.png')
