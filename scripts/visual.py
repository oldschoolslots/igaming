from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for site in ('game-hub', 'casino-intelligence'):
        for width in (360, 390, 768, 1024, 1440):
            page = browser.new_page(viewport={'width': width, 'height': 1000}, java_script_enabled=False)
            res = page.goto(f'http://localhost:3000/ru/{site}/', wait_until='networkidle')
            assert res.status == 200
            assert page.locator('h1').count() == 1
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (site,width)
            if width in (390,1440):
                page.screenshot(path=root / 'docs/screenshots' / f'{site}-{width}.png', full_page=True)
            page.keyboard.press('Tab')
            assert page.locator(':focus').inner_text() == 'К содержанию'
            page.keyboard.press('Tab')
            assert page.locator(':focus').get_attribute('class') == 'brand'
            page.close()
    page = browser.new_page(java_script_enabled=False)
    page.goto('http://localhost:3000/ru/game-hub/')
    assert page.locator('.game-hero img').evaluate('(img) => img.complete && img.naturalWidth > 0')
    page.get_by_role('link', name='Читать разбор').click()
    assert page.get_by_role('heading', name='Gates of Olympus').count() == 1
    page.get_by_role('link', name='Casino Intelligence').click()
    page.get_by_role('textbox', name='Оператор, домен или номер лицензии').count()
    page.locator('select').select_option('co')
    page.get_by_role('button', name='Найти').click()
    assert 'territory=co' in page.url
    assert page.get_by_role('status').is_visible()
    print('10 responsive renders, keyboard focus, hero image, tenant switch and filter navigation passed')
