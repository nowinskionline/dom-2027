"""Run after release.py from repository root with Playwright and Chromium."""
import json, threading, shutil
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='site'))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
offers=json.loads(Path('data/DOM-oferty.json').read_text())['offers']
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('google-chrome'),args=['--no-sandbox'])
    p=browser.new_page(java_script_enabled=False)
    for name in ['index','wszystkie','raporty','portal','wiedza','kryteria','statusdom','dokumentacja','wizja','wersje']:
        p.goto(base+name+'.html')
        assert p.locator('nav a').all_text_contents()==['Wybrane','Wszystkie','Raporty','Wiedza','Portal']
        assert p.locator('#body').inner_text().strip()
        print(name,p.locator('tr[data-id]').count())
        if name=='wszystkie':
            rows=p.locator('tr[data-id]').evaluate_all('(rs)=>rs.map(r=>[r.dataset.id,r.querySelector(".name")?.textContent,r.querySelector(".name")?.getAttribute("href")])')
            assert len(rows)==len(offers)
            by_id={i:(t,u) for i,t,u in rows}
            for o in offers:
                assert o['id'] in by_id
                if (o.get('url') or '').startswith('http'):
                    assert by_id[o['id']][0]==(o.get('title') or o['id']) and by_id[o['id']][1]
    p=browser.new_page()
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(base+'wszystkie.html?test=1')
    p.wait_for_selector('[data-id="TEST-001"]')
    p.click('[data-sort="area_m2"]')
    assert p.locator('tr[data-id]').first.get_attribute('data-id')=='TEST-003'
    p.click('a[href*="status=active"]')
    p.wait_for_selector('[data-id="TEST-001"]')
    assert p.locator('tr[data-id]').count()==2
    p.click('[data-detail="TEST-001"]')
    assert p.locator('dialog').is_visible()
    assert p.locator('#note,#saveNote').count()==0
    assert p.locator('#hide,#call').count()==2
    p.click('#close')
    with p.expect_download() as downloaded:
        p.click('#export')
    payload=json.loads(Path(downloaded.value.path()).read_text())
    assert set(payload)=={'test_only','flags'} and payload['test_only']
    assert not errors,errors
    browser.close()
