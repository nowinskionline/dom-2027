"""Run from repo root. Compare exact bytes, fail closed on partial releases."""
from pathlib import Path
from html import escape
import hashlib,json,os,shutil,sys
from urllib.request import urlopen
from urllib.error import HTTPError
files=['DOM-oferty.json','DOM-wybory.json']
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
    for name in sorted(set(files+[f.name for f in Path('site').glob('*.html')]+['docs/BUSINESS-RULES.md','index.html','app.js','navigation.js','navigation.css','criteria.js','portal-config.json','stan.json','offers-v1.schema.json','import.html','architektura.html','audyty.html','porownanie-ai.html','oferty-import.json','validator.json','import.schema.json','researcher.md'])):
        if urlopen(base+name+'?v='+os.getenv('GITHUB_SHA','check'),timeout=20).read()!=Path('site',name).read_bytes():raise SystemExit('Mismatch '+name)
    try:
        with urlopen(base+'DOM-komentarze.json?v='+os.getenv('GITHUB_SHA','check'),timeout=20):
            raise SystemExit('Retired comments file still published')
    except HTTPError as exc:
        if exc.code!=404:raise
    print('WWW verified')
    sys.exit()
out=Path('site')
out.mkdir(exist_ok=False)
for f in [*Path('portal').glob('*.html'),Path('portal/app.js'),Path('portal/navigation.js'),Path('portal/navigation.css'),Path('podsumowanie-rozmow.md'),Path('scripts/criteria.js'),Path('tests/testowe-dane.json'),Path('AGENTS.md'),Path('config/portal-config.json'),*Path('contracts').glob('*.json'),*(Path('data')/n for n in files)]:
    shutil.copy(f,out/f.name)
(out/'docs').mkdir()
for n in ['ARCHITECTURE','OPERATIONS','USE-CASES','CHANGELOG','PRODUCT']:
    shutil.copy(Path('docs',n+'.md'),out/'docs')
version=json.loads(Path('config/portal-config.json').read_text())['version']
state['publication']='DOM '+version+' · '+os.getenv('GITHUB_SHA','lokalnie')[:8]+f' · kontrola plików {len(files)}/{len(files)} przy budowie'
(out/'stan.json').write_text(json.dumps(state,ensure_ascii=False))

# Public AI kit derived from the same release as the portal.
criteria=json.loads((out/'portal-config.json').read_text())['criteria']
from business_rules import render as render_business_rules
render_business_rules(out, criteria)
room_rule=f"Minimum {criteria['min_rooms']} pokoje. Od {criteria['three_rooms_from_m2']} m² wystarczą 3 pokoje bez weryfikacji przebudowy. Cena ogłoszenia do {criteria['max_price_per_m2']} zł/m² bez dodatkowych opłat."
rules=dict(criteria, instructions=[
    'Wyłącznie mieszkania. Pomiń domy i segmenty. Wymagaj potwierdzenia dzielnicy, metrażu, ceny i liczby pokoi.',
    'Cena lokalu w pełnych PLN powyżej zera. Limity są włączne. Dopłaty opisz w summary.',
    'Gdy elevator_or_ground jest włączone, wymagaj windy lub parteru.',
    room_rule
])
(out/'validator.json').write_text(json.dumps(rules,ensure_ascii=False,indent=2)+'\n')
shutil.copy(out/'offers-v1.schema.json',out/'import.schema.json')
base_prompt=Path('contracts/researcher.md').read_text().strip()
import_notes=[
    room_rule,
    'Znany URL oraz powtórzenie URL w paczce są pomijane. Inny URL oznacza osobne ogłoszenie. Parametry reklamowe są pomijane przy porównaniu.',
    'Sam import nie gwarantuje obecności w widoku „Spełniające kryteria”. Oferta wymaga potwierdzonej aktualności i spełnienia warunków filtra.',
    'Cena dotyczy lokalu. Dopłaty za garaż i komórkę wpisz do opisu, jeśli są podane. Liczba łazienek, parking i odległość do tramwaju nie są warunkami tego filtra.'
]
if criteria.get('elevator_or_ground'):
    import_notes.insert(1,'Winda lub parter. Brak windy na piętrze wyklucza z widoku „Spełniające kryteria”. Brak informacji o windzie kieruje ofertę do weryfikacji, także na parterze.')
prompt=base_prompt+'\n\n## Aktualne kryteria Walidatora\n\n```json\n'+(out/'validator.json').read_text().strip()+'\n```\n'
prompt+='\n## Uwagi dotyczące importu\n\n'+'\n'.join('- '+note for note in import_notes)+'\n'
for title,name in [('JSON Schema','import.schema.json'),('Przykład fikcyjny','oferty-import.json')]:
    prompt+='\n## '+title+'\n\n```json\n'+(out/name).read_text().strip()+'\n```\n'
(out/'researcher.md').write_text(prompt)

# One shared prompt, three channel scopes. Resolve district groups from current criteria.
search_config=json.loads(Path('config/research-channels.json').read_text())
districts=criteria['districts']
preferred=search_config['preferred_district_groups']
if len(preferred)!=2 or len(search_config['channels'])!=3:raise SystemExit('Expected three search channels and two preferred district groups')
groups=[[d for d in g if d in districts] for g in preferred]
if len(set(groups[0]+groups[1]))!=len(groups[0]+groups[1]):raise SystemExit('Overlapping preferred district groups')
groups.append([d for d in districts if d not in groups[0]+groups[1]])
group_text='\n'.join('Grupa '+letter+': '+(', '.join(group) or 'brak dzielnic')+'.' for letter,group in zip('ABC',groups))
full_sections=[]
for i,channel in enumerate(search_config['channels'],1):
    title=channel['title']
    scope='## Zakres kanału '+str(i)+' · '+title+'\n\n'+'\n'.join('- '+line for line in channel['instructions'])
    if i==1:scope+='\n\n'+group_text
    full=scope+'\n\n'+prompt
    full_sections.append(f'<section aria-labelledby="channel-{i}-heading">\n<h2 id="channel-{i}-heading">Pełny prompt {i} · {escape(title)}</h2>\n<pre id="full-prompt-{i}" class="full-prompt">{escape(full,quote=False)}</pre>\n</section>')

# Render the complete import document at build time. Readers need no JS or extra requests.
template=(out/'import.html').read_text()
price=f"{criteria['max_price_pln']:,}".replace(',', ' ')
threshold=(f"Mieszkania na sprzedaż w Warszawie. Minimum {criteria['min_area_m2']} m², "
           f"{room_rule} Cena lokalu powyżej 0 zł "
           f"i do {price} zł włącznie.")
parts={
    'VERSION': escape(version,quote=False),
    'PROMPT': escape(base_prompt.strip().split('\n\n',1)[1],quote=False),
    'THRESHOLD': escape(threshold,quote=False),
    'DISTRICTS': escape('Dzielnice: '+', '.join(criteria['districts'])+'.',quote=False),
    'VALIDATOR': escape((out/'validator.json').read_text().strip(),quote=False),
    'SCHEMA': escape((out/'import.schema.json').read_text().strip(),quote=False),
    'SAMPLE': escape((out/'oferty-import.json').read_text().strip(),quote=False),
    'IMPORT_NOTES': ''.join('<li>'+escape(note,quote=False)+'</li>' for note in import_notes),
    'FULL_PROMPTS': '\n'.join(full_sections)
}
for key,value in parts.items():
    marker='@@'+key+'@@'
    if template.count(marker)!=1:raise SystemExit('Invalid import template marker '+marker)
    template=template.replace(marker,value)
if '@@' in template:raise SystemExit('Unresolved import template marker')
(out/'import.html').write_text(template)

import subprocess
subprocess.run(['node','scripts/static.js'],check=True)
