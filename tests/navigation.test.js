'use strict';
// Run after scripts/release.py. Assert the complete static navigation graph,
// including standalone reports. No browser or extra package is required.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const cfg=require('../config/portal-config.json');
const {groups,renderMenu,context}=require('../portal/navigation.js');
const {start}=require('../portal/app.js');
const site=path.join(__dirname,'../site');
const filenames=fs.readdirSync(site).filter(f=>f.endsWith('.html')).sort();
const docs=Object.fromEntries(filenames.map(f=>[f,fs.readFileSync(path.join(site,f),'utf8')]));
const hrefs=html=>[...html.matchAll(/\bhref="([^"]+)"/g)].map(m=>m[1]);
const target=h=>h.split(/[?#]/)[0];
const navs={};
const root=groups.flatMap(([,items])=>items.map(x=>x[3]));
assert.equal(root.length,11);
assert.ok(root.includes('dziennik-ogledzin.html'));
assert.ok(root.includes('plan-ogladania.html'));
for(const [file,html] of Object.entries(docs)){
  assert.equal((html.match(/<nav class="dom-nav" id="nav"/g)||[]).length,1,file);
  assert.match(html,/<link rel="stylesheet" href="navigation.css\?v=2.11">/);
  assert.match(html,/type="checkbox" class="dom-menu-toggle"/);
  assert.match(html,/for="dom-menu-toggle"/);
  assert.match(html,/id="dom-context"|id="nav-context"/);
  const menu=html.match(/<nav class="dom-nav" id="nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
  navs[file]=hrefs(menu);
  assert.equal((menu.match(/aria-current="page"/g)||[]).length,1,file);
  assert.deepEqual([...menu.matchAll(/class="dom-nav-link[^"]*"[^>]*href="([^"]+)"/g)].map(m=>m[1]),root,file);
  assert.doesNotMatch(menu,/\?widok=/);
  for(const href of navs[file]){
    const f=target(href);
    assert.ok(Object.hasOwn(docs,f),file+' → '+href);
    if(href.includes('#'))assert.ok(docs[f].includes('id="'+href.split('#')[1]+'"'),href);
  }
  assert.ok(html.includes('data-dom-page="'+(file==='index.html'?'wybrane':file.slice(0,-5))+'"'));
}
// Every page is reachable from any open menu in at most two link activations.
const reachable=new Set(root.map(target));
for(const file of [...reachable])
  for(const href of hrefs(docs[file])){
    const f=target(href);
    if(Object.hasOwn(docs,f))reachable.add(f);
  }
assert.deepEqual([...reachable].sort(),filenames);
for(const key of Object.keys(cfg.selectionReports||{})){
  assert.ok(docs['raporty.html'].includes('href="'+key+'.html"'));
  assert.ok(renderMenu(key,cfg).includes('aria-current="page"'));
}
const journal=docs['dziennik-ogledzin.html'];
assert.match(journal,/<table class="journal-table"/);
assert.match(journal,/<tr data-visit-id="[^"]+">/);
assert.match(journal,/<time datetime="\d{4}-\d{2}-\d{2}">/);
assert.match(journal,/<span class="journal-status (?:rejected|undecided|interested)">/);
assert.doesNotMatch(journal,/<script\b|<form\b/);
assert.ok(!fs.existsSync(path.join(site,'DOM-komentarze.json')));
const snapshot={cfg,db:require('../tests/testowe-dane.json'),choices:{},report:{},md:'dummy'};
function render(pathname,search='',hash=''){
  const elements=new Map(),document={getElementById(id){if(!elements.has(id))elements.set(id,{querySelectorAll:()=>[]});return elements.get(id)}};
  start(document,{pathname,search,hash},snapshot);
  return elements;
}
for(const [file,query,hash,href] of [
  ['index.html','?widok=wszystkie','','wszystkie.html'],
  ['index.html','','#criteria','kryteria.html'],
  ['raporty.html','','#porownania','raporty.html'],
  ['index.html','?test=1','','index.html?test=1'],
  ['wybrane-ai-metraz.html','','','wybrane-ai-metraz.html']
]){
  const el=render(file,query,hash);
  assert.ok(el.get('nav').innerHTML.includes('aria-current="page" href="'+href+'"'),file+query+hash);
}
console.log('OK: '+filenames.length+' HTML, 11 common links, all pages ≤2 clicks, current page, static links, legacy URLs, test mode.');
