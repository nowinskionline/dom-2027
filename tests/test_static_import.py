"""Check the already-built import page without a browser or JavaScript."""
from pathlib import Path
from html.parser import HTMLParser
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'site'

class StaticDocument(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.blocks = {}
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in {'script','iframe','object','embed','link','a','details','textarea'} or any(k in attrs for k in ('src','href','hidden')):
            raise AssertionError(f'Unexpected element or resource: {tag} {attrs}')
        if tag == 'meta':
            return
        identifier = attrs.get('id')
        self.stack.append((tag, identifier))
        if identifier:
            self.blocks[identifier] = ''
    def handle_endtag(self, tag):
        if not self.stack or self.stack.pop()[0] != tag:
            raise AssertionError(f'Malformed markup: {tag}')
    def handle_data(self, data):
        for _, identifier in self.stack:
            if identifier:
                self.blocks[identifier] += data

class StaticImport(unittest.TestCase):
    def test_self_contained_document(self):
        html = (SITE/'import.html').read_text()
        self.assertNotIn('@@', html)
        self.assertNotIn('Wczytuję', html)
        doc = StaticDocument()
        doc.feed(html)
        self.assertFalse(doc.stack)
        self.assertEqual(doc.blocks['prompt'], (ROOT/'contracts/researcher.md').read_text().strip().split('\n\n',1)[1])
        for element,filename in [('validator','validator.json'),('schema','import.schema.json'),('sample','oferty-import.json')]:
            self.assertEqual(json.loads(doc.blocks[element]),json.loads((SITE/filename).read_text()))
        for key,value in json.loads((ROOT/'config/portal-config.json').read_text())['criteria'].items():
            self.assertEqual(json.loads(doc.blocks['validator'])[key],value)
        ids=['prompt','validator','schema','sample']
        self.assertEqual(sorted(ids,key=lambda i: html.index(f'id="{i}"')),ids)

if __name__ == '__main__':
    unittest.main()
