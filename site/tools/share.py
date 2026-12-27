import asyncio
import struct
import sys
from pathlib import Path

from patchright.async_api import async_playwright

address = sys.argv[1]
site = Path(__file__).resolve().parent.parent
icon = (site / "src/assets/icon.svg").read_text()

CARD = """
.bar, .hero .button { display: none }
.hero p { margin-bottom: 0 }
"""
TOUCH = f"""
<style>
body {{
  margin: 0;
  height: 100vh;
  display: grid;
  place-items: center;
  background: #09090b;
}}
svg {{ width: 124px; height: 124px }}
</style>
{icon}
"""
TAB = f"""
<style>
body {{ margin: 0 }}
svg {{ display: block; width: 100vw }}
</style>
{icon}
"""


def ico(pictures):
    offset = 6 + 16 * len(pictures)
    head = struct.pack("<3H", 0, 1, len(pictures))
    for size, data in pictures.items():
        head += struct.pack("<4B2H2I", size, size, 0, 0, 1, 32, len(data), offset)
        offset += len(data)
    return head + b"".join(pictures.values())


async def main():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(channel="chrome")

        card = await browser.new_page(
            viewport={"width": 1200, "height": 630}, reduced_motion="reduce"
        )
        await card.goto(address, wait_until="networkidle")
        await card.add_style_tag(content=CARD)
        await card.screenshot(
            path=site / "src/assets/social.jpg", type="jpeg", quality=92
        )

        touch = await browser.new_page(viewport={"width": 180, "height": 180})
        await touch.set_content(TOUCH)
        await touch.screenshot(path=site / "public/apple-touch-icon.png")

        pictures = {}
        for size in (16, 32, 48, 64):
            tab = await browser.new_page(viewport={"width": size, "height": size})
            await tab.set_content(TAB)
            pictures[size] = await tab.screenshot(omit_background=True)
        (site / "public/favicon.ico").write_bytes(ico(pictures))

        await browser.close()


asyncio.run(main())
