"""Render individual questions from the locally supplied Grade 4 practice PDF."""
from pathlib import Path
import re
import pymupdf

source = Path('test-pdfs/grade4-math-practice.pdf')
output = Path('test-images/grade4')
output.mkdir(parents=True, exist_ok=True)
doc = pymupdf.open(source)
found = []
for page_number, page in enumerate(doc):
    blocks = page.get_text('blocks')
    headers = []
    for block in blocks:
        for match in re.finditer(r'(?m)^Question\s+(\d+)\s*$', block[4]):
            headers.append((int(match.group(1)), block[1]))
    headers.sort(key=lambda item: item[1])
    for offset, (number, top) in enumerate(headers):
        bottom = headers[offset + 1][1] - 4 if offset + 1 < len(headers) else page.rect.height - 45
        rect = pymupdf.Rect(45, max(0, top - 6), page.rect.width - 45, bottom)
        page.get_pixmap(matrix=pymupdf.Matrix(1.7, 1.7), clip=rect, alpha=False).save(output / f'q{number:02}.png')
        found.append(number)
if sorted(found) != list(range(1, 33)):
    raise ValueError(f'Expected 32 distinct questions; found {found}')
print(f'Rendered {len(found)} question images.')
