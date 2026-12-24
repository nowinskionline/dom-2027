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
        ids=['prompt','validator','import-notes','schema','sample','full-prompt-1','full-prompt-2','full-prompt-3']
        self.assertEqual(sorted(ids,key=lambda i: html.index(f'id="{i}"')),ids)

    def test_three_complete_prompts(self):
        doc=StaticDocument()
        doc.feed((SITE/'import.html').read_text())
        common=(SITE/'researcher.md').read_text()
        source=(ROOT/'contracts/researcher.md').read_text().strip()
        self.assertTrue(common.startswith(source))
        self.assertEqual(doc.blocks['prompt'],source.split('\n\n',1)[1])
        channels=json.loads((ROOT/'config/research-channels.json').read_text())
        self.assertEqual(len(channels['channels']),3)
        districts=json.loads((ROOT/'config/portal-config.json').read_text())['criteria']['districts']
        group_lines=[line for line in doc.blocks['full-prompt-1'].splitlines() if line.startswith(('Grupa A:', 'Grupa B:', 'Grupa C:'))]
        self.assertEqual(len(group_lines),3)
        covered=[d for line in group_lines for d in line.split(': ',1)[1].removesuffix('.').split(', ') if d!='brak dzielnic']
        self.assertCountEqual(covered,districts)
        for i,channel in enumerate(channels['channels'],1):
            full=doc.blocks[f'full-prompt-{i}']
            self.assertTrue(full.endswith(common),f'Channel {i}: incomplete common prompt')
            scope=full[:-len(common)]
            self.assertIn(f'## Zakres kanału {i} · {channel["title"]}',scope)
            for line in channel['instructions']:
                self.assertIn('- '+line,scope)
            for part in ('validator','schema','sample'):
                self.assertIn(doc.blocks[part],full)
        notes=common.split('## Uwagi dotyczące importu\n\n',1)[1].split('\n## JSON Schema',1)[0].strip()
        for note in notes.splitlines():
            self.assertTrue(note.startswith('- '))
            self.assertIn(note[2:],doc.blocks['import-notes'])
        self.assertEqual(sorted(k for k in doc.blocks if k.startswith('full-prompt-')),['full-prompt-1','full-prompt-2','full-prompt-3'])

if __name__ == '__main__':
    unittest.main()
