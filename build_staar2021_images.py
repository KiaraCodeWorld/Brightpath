"""Render individual question regions from the supplied 2021 STAAR PDF."""
from pathlib import Path
import pypdfium2 as pdfium

doc = pdfium.PdfDocument('test-pdfs/staar-2021-grade4.pdf')
out = Path('test-images/staar2021')
out.mkdir(parents=True, exist_ok=True)
# Zero-based page numbers and vertical coordinates, checked against source pages.
regions = [(7,165,725),(8,28,360),(8,360,725),(9,28,354),(9,354,725),
 (10,28,725),(11,28,725),(12,28,284),(12,284,539),(12,539,725),
 (13,28,258),(13,258,725),(14,28,725),(15,28,355),(15,355,725),
 (16,28,362),(16,362,558),(16,558,725),(17,28,265),(17,265,725),
 (18,28,239),(18,239,725),(19,28,265),(19,265,725),(20,28,725),
 (21,28,430),(21,430,725),(22,28,445),(22,445,725),(23,28,725),
 (24,28,725),(25,28,725),(26,28,368),(26,368,725)]
if len(regions)!=34: raise ValueError('Expected 34 questions')
for number,(page,top,bottom) in enumerate(regions,1):
    image=doc[page].render(scale=1.5).to_pil()
    image.crop((38,round(top*1.5),image.width-38,round(bottom*1.5))).save(out/f'q{number:02}.png')
print('Rendered 34 question images.')
