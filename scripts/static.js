'use strict';
const fs=require('node:fs');
const {start}=require('../portal/app.js');
const read=name=>fs.readFileSync('site/'+name,'utf8');
const json=name=>JSON.parse(read(name+'.json'));
const template=read('index.html').replace('</head>','<noscript><style>button,#filters fieldset,footer{display:none}th button{display:inline;color:inherit;background:none;border:none}</style></noscript></head>');
const snapshot={cfg:json('portal-config'),db:json('DOM-oferty'),choices:json('DOM-wybory'),
  report:json('stan'),md:read('podsumowanie-rozmow.md')};
if(snapshot.db.test_only) throw Error('Fixture in production');
for(const view of Object.keys(snapshot.cfg.views)){
  const file=(view==='wybrane'?'index':view)+'.html';
  // Collect the same text and markup slots as the interactive renderer.
  const slots=new Map();
  const document={getElementById(id){
    if(!slots.has(id))slots.set(id,{querySelectorAll:()=>[]});
    return slots.get(id);
  }};
  start(document,{pathname:file,search:'',hash:''},snapshot);
  const html=template.replace(/(<([a-z0-9]+) id="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g,
    (match,open,tag,id,initial,close)=>{
      if(!slots.has(id))return match;
      const slot=slots.get(id);
      const content=slot.textContent===undefined?slot.innerHTML:String(slot.textContent)
        .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
      slots.delete(id);
      return open+content+close;
    });
  if(slots.size)throw Error('Missing slots '+[...slots.keys()]);
  fs.writeFileSync('site/'+file,html);
}

// Build the public viewing plan from the shared offer IDs, not copied prices.
const {renderPlan}=require('./viewing-plan.js');
const plan=read('plan-ogladania.html');
if(!plan.includes('<!-- PLAN_SECTIONS -->'))throw Error('Missing viewing plan section marker');
fs.writeFileSync('site/plan-ogladania.html',plan.replace('<!-- PLAN_SECTIONS -->',renderPlan(snapshot.db,snapshot.choices)));

// Build the manual report from the same offer data.
const {renderTopArtur}=require('./top-artura.js');
const artur=read('top-10-artura.html');
if(!artur.includes('<!-- ARTUR_ROWS -->'))throw Error('Missing manual report marker');
fs.writeFileSync('site/top-10-artura.html',artur.replace('<!-- ARTUR_ROWS -->',renderTopArtur(snapshot.db,snapshot.cfg.topArtur)));

// Apply the same chrome to generated views and standalone historical reports.
// Canonical HTML links are emitted at build time; old query URLs remain supported
// by app.js. We never modify the original standalone report content on disk.
const navigation=require('../portal/navigation.js');
for(const name of fs.readdirSync('site').filter(x=>x.endsWith('.html')).sort()){
  const page=name==='index.html'?'wybrane':name.slice(0,-5);
  const cfg=snapshot.cfg;
  let doc=read(name);
  if(!/<body\b/i.test(doc)){
    // Two older documents used implicit HTML head and body tags.
    doc=doc.replace(/(<html\b[^>]*>)/i,'$1<head>')
      .replace(/<\/style>/i,'</style></head><body>')
      .replace(/<\/html>/i,'</body></html>');
  }
  doc=doc.replace(/<\/head>/i,'<link rel="stylesheet" href="navigation.css?v=2.11"></head>');
  const mainNav=doc.match(/<nav id="nav"[^>]*>[\s\S]*?<\/nav>/);
  if(mainNav)doc=doc.replace(mainNav[0],'');
  else {
    // Preserve local section anchors and Markdown links, not competing global menus.
    doc=doc.replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/i,old=>{
      const local=[...old.matchAll(/<a\b[^>]*href="(?:#[^"]+|docs\/[^"]+)"[^>]*>[\s\S]*?<\/a>/g)].map(x=>x[0]);
      return local.length?'<nav class="dom-local-nav" aria-label="Na tej stronie">'+local.join(' ')+'</nav>':'';
    });
  }
  doc=doc.replace(/<div id="nav-context"[^>]*>[\s\S]*?<\/div>/,'');
  // Fix older intra-portal links only; do not mutate external offer URLs.
  doc=doc.replace(/href="(?:\.\/|index\.html)?\?widok=([a-z0-9-]+)"/g,(m,id)=>Object.hasOwn(cfg.views,id)?'href="'+(id==='wybrane'?'index':id)+'.html"':m)
    .replace(/href="\.\/"/g,'href="index.html"');
  const menu='<nav class="dom-nav" id="nav" aria-label="Nawigacja główna">'+navigation.renderMenu(page,cfg)+'</nav>';
  const shell='<a class="dom-skip" href="#dom-content">Przejdź do treści</a><div class="dom-shell"><div class="dom-side">'+
    '<input type="checkbox" class="dom-menu-toggle" id="dom-menu-toggle" aria-label="Przełącz menu nawigacji">'+
    '<div class="dom-brand-row"><a class="dom-brand" href="index.html">DOM 2027</a><label class="dom-menu-label" for="dom-menu-toggle" title="Przełącz menu"><span aria-hidden="true">☰</span><span class="dom-menu-text">Menu</span></label></div>'+
    menu+'</div><div class="dom-content" id="dom-content"><div class="dom-context" id="nav-context" aria-label="Bieżąca strona">'+navigation.context(page,cfg)+'</div>';
  if(!/<body\b[^>]*>/i.test(doc)||!/<\/body>/i.test(doc))throw Error('No body for '+name);
  doc=doc.replace(/<body\b[^>]*>/i,'<body class="dom-layout" data-dom-page="'+page+'">'+shell)
    .replace(/<\/body>/i,'</div></div></body>');
  fs.writeFileSync('site/'+name,doc);
}
