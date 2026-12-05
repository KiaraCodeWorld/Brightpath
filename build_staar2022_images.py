"""Render the 34 question regions of the supplied 2022 STAAR math test."""
from pathlib import Path
import pypdfium2 as pdfium

doc = pdfium.PdfDocument('test-pdfs/staar-2022-grade4.pdf')
out = Path('test-images/staar2022')
out.mkdir(parents=True, exist_ok=True)
# Zero-based PDF pages and vertical bounds in points.
regions = [(7,165,402),(7,402,725),(8,38,277),(8,277,725),(9,38,725),
 (10,38,512),(10,512,725),(11,38,463),(11,463,725),(12,38,311),
 (12,311,725),(13,38,725),(14,38,725),(15,38,412),(15,412,725),
 (16,38,725),(17,38,725),(18,38,725),(19,38,725),(20,38,725),
 (21,38,725),(22,38,725),(23,38,291),(23,291,725),(24,38,326),
 (24,326,725),(25,38,725),(26,38,379),(26,379,725),(27,38,291),
 (27,291,725),(28,38,296),(28,296,725),(29,38,725)]
if len(regions) != 34:
    raise ValueError('Expected 34 questions')
for number, (page, top, bottom) in enumerate(regions, 1):
    image = doc[page].render(scale=1.5).to_pil()
    image.crop((38, round(top*1.5), image.width-38, round(bottom*1.5))).save(out/f'q{number:02}.png')
print(f'Rendered {len(regions)} question images.')
