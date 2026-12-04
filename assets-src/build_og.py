"""Render assets-src/og.html to the Open Graph / Twitter share images (1200x630)."""
import pathlib, shutil
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
    pg.goto((root / 'assets-src/og.html').as_uri()); pg.wait_for_timeout(800)
    pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
    out = root / 'src/app/opengraph-image.png'
    pg.screenshot(path=str(out)); b.close()
shutil.copy(out, root / 'src/app/twitter-image.png')
print('written', out)
