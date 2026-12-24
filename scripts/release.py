"""Run from repo root. Compare exact bytes, fail closed on partial releases."""
from pathlib import Path
import hashlib,json,os,shutil,sys
from urllib.request import urlopen
files=['DOM-oferty.json','DOM-wybory.json','DOM-komentarze.json']
def digest(b):return hashlib.sha256(b).hexdigest()
def hashes(root):return {n:digest((Path(root)/n).read_bytes()) for n in files}
p=Path('portal/stan.json')
state=json.loads(p.read_text())
actual=hashes('data')
if '--library' in sys.argv:
    if hashes(sys.argv[sys.argv.index('--library')+1])!=actual:raise SystemExit('Library differs from data/')
    state['files']=actual
    p.write_text(json.dumps(state,ensure_ascii=False,indent=2)+'\n')
if actual!=state['files']:raise SystemExit('Reconcile Library and GitHub before publishing')
if '--www' in sys.argv:
    base=sys.argv[sys.argv.index('--www')+1].rstrip('/')+'/'
    for name in files+['index.html','app.js','criteria.js','portal-config.json','stan.json','offers-v1.schema.json','import.html','architektura.html','audyty.html','oferty-import.json','validator.json','import.schema.json','researcher.md']:
        if urlopen(base+name+'?v='+os.getenv('GITHUB_SHA','check'),timeout=20).read()!=Path('site',name).read_bytes():raise SystemExit('Mismatch '+name)
    print('WWW verified')
    sys.exit()
out=Path('site')
out.mkdir(exist_ok=False)
for f in [*Path('portal').glob('*.html'),Path('portal/app.js'),Path('podsumowanie-rozmow.md'),Path('scripts/criteria.js'),Path('tests/testowe-dane.json'),Path('AGENTS.md'),Path('config/portal-config.json'),*Path('contracts').glob('*.json'),*(Path('data')/n for n in files)]:
    shutil.copy(f,out/f.name)
(out/'docs').mkdir()
for n in ['ARCHITECTURE','OPERATIONS','USE-CASES','CHANGELOG','PRODUCT']:
    shutil.copy(Path('docs',n+'.md'),out/'docs')
version=json.loads(Path('config/portal-config.json').read_text())['version']
state['publication']='DOM '+version+' · '+os.getenv('GITHUB_SHA','lokalnie')[:8]+' · kontrola plików 3/3 przy budowie'
(out/'stan.json').write_text(json.dumps(state,ensure_ascii=False))

# Public AI kit derived from the same release as the portal.
criteria=json.loads((out/'portal-config.json').read_text())['criteria']
rules=dict(criteria, instructions=[
    'Wyłącznie mieszkania. Pomiń domy i segmenty. Wymagaj potwierdzenia dzielnicy, metrażu, ceny i liczby pokoi.',
    'Cena lokalu w pełnych PLN powyżej zera. Limity są włączne. Dopłaty opisz w summary.',
    'Gdy elevator_or_ground jest włączone, wymagaj windy lub parteru.',
    'Wyjątek przy minimum 4 pokojach: 3 pokoje tylko do weryfikacji. W summary podaj URL rzutu i uzasadnij wydzielenie pokoju z oknem. Zachowaj rooms=3.'
])
(out/'validator.json').write_text(json.dumps(rules,ensure_ascii=False,indent=2)+'\n')
shutil.copy(out/'offers-v1.schema.json',out/'import.schema.json')
prompt=Path('contracts/researcher.md').read_text()
for title,name in [('Reguły','validator.json'),('Schemat','import.schema.json'),('Przykład fikcyjny','oferty-import.json')]:
    prompt+='\n## '+title+'\n\n```json\n'+(out/name).read_text().strip()+'\n```\n'
(out/'researcher.md').write_text(prompt)
