"""Extract the route and watch illustrations from the Week 7 scan."""
from pathlib import Path
import pypdfium2 as pdfium

output = Path('test-images/week7')
output.mkdir(parents=True, exist_ok=True)
doc = pdfium.PdfDocument('test-pdfs/week-7.pdf')
page = doc[1].render(scale=2).to_pil()
page.crop((150, 450, 1080, 650)).save(output / 'route.png')
page.crop((820, 700, 1050, 990)).save(output / 'watch.png')
print('Extracted route and watch illustrations.')
