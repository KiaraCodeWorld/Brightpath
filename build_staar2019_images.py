"""Render the 34 question regions of the supplied 2019 Grade 4 test."""
from pathlib import Path
import pypdfium2 as pdfium

doc = pdfium.PdfDocument('test-pdfs/staar-2019-grade4.pdf')
out = Path('test-images/staar2019')
out.mkdir(parents=True, exist_ok=True)
# Page numbers are zero-based. Bounds are in PDF points and include every diagram.
regions = [(0,165,725),(1,28,495),(1,500,725),(2,28,225),(2,225,725),
 (3,28,725),(4,28,725),(5,28,398),(5,398,725),(6,28,266),(6,266,515),
 (6,515,725),(7,28,239),(7,239,725),(8,28,725),(9,28,233),(9,233,725),
 (10,28,725),(11,28,385),(11,385,725),(12,28,725),(13,28,725),(14,28,725),
 (15,28,365),(15,365,725),(16,28,204),(16,204,725),(17,28,320),(17,320,725),
 (18,28,725),(19,28,725),(20,28,725),(21,28,725),(22,28,725)]
for number,(page,top,bottom) in enumerate(regions,1):
    image=doc[page].render(scale=1.5).to_pil()
    image.crop((round(25*1.5),round(top*1.5),image.width-round(25*1.5),round(bottom*1.5))).save(out/f'q{number:02}.png')
print(f'Rendered {len(regions)} question images.')
