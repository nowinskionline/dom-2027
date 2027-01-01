"""TC-02: verify the built static site and archived comments without JavaScript."""
from pathlib import Path
import json
import re
import unittest

ROOT=Path(__file__).resolve().parents[1]
SITE=ROOT/'site'

class CommentsRetired(unittest.TestCase):
    def test_archive_and_release(self):
        self.assertFalse((ROOT/'data/DOM-komentarze.json').exists())
        self.assertFalse((SITE/'DOM-komentarze.json').exists())
        self.assertFalse((SITE/'DOM-komentarze-archiwum.json').exists())
        self.assertIn('user_comments', json.loads((ROOT/'archive/DOM-komentarze-archiwum.json').read_text()))
        state=json.loads((SITE/'stan.json').read_text())
        self.assertEqual(set(state['files']), {'DOM-oferty.json','DOM-wybory.json'})
        self.assertIn('2/2',state['publication'])
        for name in state['files']:
            self.assertEqual((SITE/name).read_bytes(),(ROOT/'data'/name).read_bytes())

    def test_static_views(self):
        for name in ('index','wszystkie','kryteria','statusdom','portal'):
            html=(SITE/(name+'.html')).read_text()
            self.assertNotRegex(html,r'Wspólne komentarze|Notatka lokalna|Zapisz notatkę|Komentarze:')
            self.assertNotIn('Wczytywanie danych…',html)
        html=(SITE/'wszystkie.html').read_text()
        ids=re.findall(r'<tr data-id="([^"]+)"',html)
        offers=json.loads((ROOT/'data/DOM-oferty.json').read_text())['offers']
        self.assertCountEqual(ids,[o['id'] for o in offers])
        self.assertIn('https://github.com/nowinskionline/dom-2027/issues',(SITE/'portal.html').read_text())
        self.assertIn('data-sort="rating"',(SITE/'index.html').read_text())
        self.assertNotIn('DOM-komentarze.json',(SITE/'app.js').read_text())

if __name__=='__main__':
    unittest.main()
