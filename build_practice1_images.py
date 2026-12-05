"""Render the numbered questions from the supplied Practice Test 1 preview."""
from pathlib import Path
import re
import pymupdf

doc = pymupdf.open('test-pdfs/practice-test-1.pdf')
out = Path('test-images/practice1')
out.mkdir(parents=True, exist_ok=True)
found = []
for page in doc:
    headers = []
    for block in page.get_text('blocks'):
        match = re.match(r'^(\d+)\.\s', block[4])
        if match:
            headers.append((int(match.group(1)), block[1]))
    headers.sort(key=lambda item: item[1])
    for i, (number, top) in enumerate(headers):
        bottom = headers[i + 1][1] - 5 if i + 1 < len(headers) else min(719, top + 220)
        rect = pymupdf.Rect(36, max(0, top - 5), page.rect.width - 36, min(bottom, page.rect.height))
        page.get_pixmap(matrix=pymupdf.Matrix(1.7, 1.7), clip=rect, alpha=False).save(out / f'q{number:02}.png')
        found.append(number)
if sorted(found) != list(range(1, 31)):
    raise ValueError(f'Expected 30 questions; found {found}')
print(f'Rendered {len(found)} question images.')
