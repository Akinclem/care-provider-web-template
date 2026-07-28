import asyncio
from playwright.async_api import async_playwright
import os

async def main():
    # Use absolute path just in case
    file_path = os.path.abspath('sharepoint-banner.html')
    file_url = f'file:///{file_path.replace("\\\\", "/")}'

    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 1920, "height": 600})
        await page.goto(file_url)
        # Wait for fonts and images
        await page.wait_for_load_state('networkidle')
        await page.wait_for_timeout(2000)
        banner = await page.query_selector('.banner')
        if banner:
            await banner.screenshot(path='sharepoint-banner.png')
        else:
            await page.screenshot(path='sharepoint-banner.png')
        await browser.close()

asyncio.run(main())
