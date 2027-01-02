const assert=require('node:assert/strict');
const {matches,status,sorted}=require('../portal/app.js');
const {criteria}=require('../config/portal-config.json');
const {offers,test_only}=require('./testowe-dane.json');
assert.equal(test_only,true);
assert.equal(offers.length,5);
assert.deepEqual(sorted(offers).map(o=>o.id),['TEST-001','TEST-002','TEST-005','TEST-004','TEST-003']);
assert.deepEqual(offers.filter(o=>matches(o,criteria)).map(o=>o.id),['TEST-001','TEST-003']);
assert.deepEqual(offers.map(o=>status(o)),['active','unverified','active','call','hidden']);
assert.equal(matches({...offers[0],floor:1,elevator:null},criteria),false);
assert.equal(matches({...offers[0],district:'Praga-Północ'},criteria),false);
assert.equal(matches({...offers[0],area_m2:99,price_pln:1700000,rooms:3},criteria),false);
assert.equal(matches({...offers[0],price_pln:2200001},criteria),false);
assert.equal(matches({...offers[0],area_m2:89.99},criteria),false);
assert.equal(matches(offers[0],criteria,{}, {'TEST-001':{hidden:true}}),false);
console.log('OK: 5 fixtures, sortowanie, statusy, granice kryteriów, brak windy i ukrycie.');

assert.equal(status(offers[0],{call_offer_ids:['TEST-001']}),'call');
assert.equal(status(offers[0],{call_offer_ids:['TEST-001']},{'TEST-001':{call:false}}),'active');
assert.equal(matches(offers[0],criteria,{call_offer_ids:['TEST-001']}),true);

const {selectedRows,isSelected,manualSelection}=require('../portal/app.js');
const {choices}=require('./testowe-dane.json');
assert.deepEqual(selectedRows(offers,choices).map(o=>o.id),['TEST-002','TEST-003']);
assert.deepEqual(selectedRows(offers,choices,{},'preferred').map(o=>o.id),['TEST-003']);
assert.deepEqual(selectedRows(offers,choices,{},'undecided').map(o=>o.id),['TEST-002']);
assert.equal(matches(offers[0],criteria,choices),false);
assert.equal(matches(offers[0],criteria,{...choices,selections:[]}),true);
assert.equal(status(offers[0],choices),'active');
assert.equal(isSelected(offers[0],choices,{'TEST-001':{fav:true}}),false);
assert.equal(isSelected(offers[2],choices,{'TEST-003':{fav:false}}),false);
assert.equal(isSelected(offers[2],choices),true);
assert.equal(isSelected(offers[3],choices,{'TEST-004':{fav:true}}),true);
assert.equal(selectedRows(offers,choices,{'TEST-004':{fav:true}},'all').length,3);
assert.equal(manualSelection(offers[0],{selections:[{offer_id:'TEST-001',source:'analyzer',category:'preferred'},...choices.selections]}).category,'rejected');
console.log('OK: selections, radio filters, manual veto, undo and legacy stars.');

const {knowledgeHtml}=require('../portal/app.js');
const md=require('node:fs').readFileSync(require('node:path').join(__dirname,'../podsumowanie-rozmow.md'),'utf8');
const html=knowledgeHtml(md);
assert.match(html,/<table class="knowledge-table">/);
assert.match(html,/<th scope="col">Pytania i odpowiedzi<\/th>/);
assert.match(html,/Dni 15–30/);
assert.match(html,/https:\/\/pmc\.ncbi\.nlm\.nih\.gov/);
assert.match(html,/<strong>Odpowiedzi:<\/strong> do uzupełnienia/);
assert.equal((html.match(/<tbody>/g)||[]).length,1);
assert.ok((html.match(/<tr>/g)||[]).length>=5);
assert.doesNotMatch(knowledgeHtml('<script>alert(1)</script> [x](javascript:alert(1))'),/<script>|href="javascript:/i);
assert.match(knowledgeHtml('| A | B | C |\n|---|---|---|\n| a \\| b | k | z |'),/<td>a \| b<\/td>/);
assert.throws(()=>knowledgeHtml('| A | B | C |\n|---|---|---|\n| a | b |'),/kolumn/);
console.log('OK: Wiedza, tabela Markdown, linki, pełna treść i bezpieczny rendering.');

const {sortHeader}=require('../portal/app.js');
const sample=[{id:'B',area_m2:100,price_pln:1000000,rooms:4,district:'Żoliborz',floor:0,elevator:false},{id:'A',area_m2:90,price_pln:200000,rooms:5,district:'Bemowo',floor:2,elevator:true},{id:'C',area_m2:null,price_pln:null}];
assert.deepEqual(sorted(sample).map(o=>o.id),['B','A','C']);
assert.deepEqual(sorted(sample,'price_pln','asc').map(o=>o.id),['A','B','C']);
assert.deepEqual(sorted(sample,'price_pln','desc').map(o=>o.id),['B','A','C']);
assert.deepEqual(sorted(sample,'floor','asc').map(o=>o.id),['B','A','C']);
assert.deepEqual(sorted(sample,'district','asc').map(o=>o.id),['A','B','C']);
assert.deepEqual(sorted(sample,'price_per_m2','asc').map(o=>o.id),['A','B','C']);
assert.match(sortHeader('price_pln','asc'),/aria-sort="ascending"><button[^>]*data-sort="price_pln"/);
assert.equal((sortHeader('area_m2','desc').match(/data-sort=/g)||[]).length,11);
console.log('OK: sortowanie kolumn, kierunki, braki i nagłówki.');

for(const [file,token] of [['app.js','porownanie-01.html'],['porownanie-01.html','?widok=wybrane']])assert.ok(require('node:fs').readFileSync(require('node:path').join(__dirname,'..','portal',file),'utf8').includes(token));

const fileText=name=>require('node:fs').readFileSync(require('node:path').join(__dirname,'..',name==='oferty-import.json'?'contracts':'portal',name),'utf8');
assert.ok(fileText('app.js').includes('href="import.html"'));
assert.ok(!fileText('import.html').includes('<script') && fileText('import.html').includes('Import i kryteria'));
assert.equal(JSON.parse(fileText('oferty-import.json')).format,'DOM-2027/offers-v1');

assert.ok(fileText('app.js').includes('href="architektura.html"'));
for(const label of ['1A','1B','1C','2A','2B','3A','3B','Tylko projekt'])assert.ok(fileText('architektura.html').includes(label));
const demo={id:'TEST-MVP',status:'active',district:criteria.districts[0],area_m2:criteria.min_area_m2,price_pln:1800000,rooms:criteria.min_rooms,floor:1,elevator:false};
assert.equal(matches(demo,criteria),false);
assert.equal(matches(demo,{...criteria,elevator_or_ground:false}),true);

// UC-013: static audit pilot is linked in production and has the agreed sections.
const auditHtml=fileText('audyty.html');
assert.ok(fileText('app.js').includes('<a href="audyty.html">Audyty</a>'));
assert.equal((auditHtml.match(/<article class="audit" id=/g)||[]).length,4);
for(const id of ['o-raporcie','technicznie','literacka','zelazna','klimczaka','jerozolimskie','wnioski'])assert.ok(auditHtml.includes('id="'+id+'"'));
for(const section of ['A. Audyt standardowy','B. Porównanie z Flisa','C. SWOT'])assert.equal((auditHtml.split(section).length-1),4);
assert.ok(auditHtml.includes('?widok=wybrane'));
assert.ok(auditHtml.includes('porownanie-01.html'));
console.log('OK: UC-013, audyty i dwie metasekcje.');
for(const [area_m2,price_pln,rooms,ok] of [
 [90,1800000,4,true],[90,1800001,4,false],[99.99,1700000,3,false],
 [100,2000000,3,true],[110,2200000,3,true],[120,2200001,4,false],[110,1800000,2,false]
])assert.equal(matches({...offers[0],area_m2,price_pln,rooms},criteria),ok);

const {review}=require('../portal/app.js');
function checkPrice(price,states='-----'){
 return review({id:'x',area_m2:1,price_pln:price},{reviews:{x:{price,area:1,layout:[],states}}}).rating;
}
assert.deepEqual([15000,15001,17500,17501].map(x=>checkPrice(x)),[5,2.5,2.5,0]);
assert.equal(checkPrice(18000,'2----'),2.5);
assert.equal(checkPrice(18000,'20---'),1.5);
assert.match(sortHeader('rating','desc',true),/data-sort="rating"/);
assert.doesNotMatch(sortHeader('area_m2','desc'),/data-sort="rating"/);

// UC-005 / TC-02: browser-facing behavior with deterministic legacy storage and data.
(async()=>{
 const {start}=require('../portal/app.js');
 const cfg=require('../config/portal-config.json');
 const demo={offers:offers,updated_at:'test'};
 const calls=[],els=new Map(),storage=new Map([
   ['domV2',JSON.stringify({flags:{},notes:{'TEST-001':'archiwalna notatka'}})]
 ]);
 const elem=id=>{
   if(!els.has(id))els.set(id,{querySelectorAll:()=>[],querySelector:()=>null,
     addEventListener(type,fn){this[type]=fn},showModal(){this.open=true},close(){this.open=false}});
   return els.get(id);
 };
 const doc={getElementById:elem,createElement:()=>({click(){}})};
 const loc={pathname:'/wszystkie.html',search:'',hash:''};
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
   getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)
 }});
 global.fetch=async p=>{
   calls.push(p);
   const payload={'portal-config.json':cfg,'DOM-oferty.json':demo,'DOM-wybory.json':choices,'stan.json':{}}[p];
   assert.ok(payload,'Unexpected resource '+p);
   return {ok:true,json:async()=>payload};
 };
 start(doc,loc);
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(calls,['portal-config.json','DOM-oferty.json','DOM-wybory.json','stan.json']);
 assert.match(elem('body').innerHTML,/data-id="TEST-001"/);
 const click=dataset=>elem('body').click({target:{closest:()=>({dataset})}});
 click({detail:'TEST-003'});
 assert.equal(elem('dialog').open,true);
 assert.match(elem('dialog').innerHTML,/id="hide"/);
 assert.match(elem('dialog').innerHTML,/id="call"/);
 assert.doesNotMatch(elem('dialog').innerHTML,/komentarz|notatka|textarea|saveNote/i);
 elem('hide').onclick();
 assert.equal(JSON.parse(storage.get('domV2')).flags['TEST-003'].hidden,true);
 click({detail:'TEST-003'});elem('hide').onclick();
 click({detail:'TEST-003'});elem('call').onclick();
 assert.equal(JSON.parse(storage.get('domV2')).flags['TEST-003'].call,true);
 click({fav:'TEST-003'});
 const saved=JSON.parse(storage.get('domV2'));
 assert.equal(saved.flags['TEST-003'].fav,false);
 assert.equal(saved.notes['TEST-001'],'archiwalna notatka');
 let exported;
 URL.createObjectURL=blob=>{exported=blob;return 'blob:test'};
 URL.revokeObjectURL=()=>{};
 elem('export').onclick();
 assert.deepEqual(JSON.parse(await exported.text()),{test_only:false,flags:saved.flags});
 console.log('OK: TC-02, brak żądania komentarzy, szczegóły, flagi, eksport, zachowana dawna pamięć.');
})().catch(err=>{console.error(err);process.exitCode=1});
const calibration=require('../config/portal-config.json');
for(const [id,rating,coverage] of [['DOM-0106',2.5,85],['EXT-0f93e92760',2.5,80],['DOM-0005',3.5,67]]){
 const row=calibration.reviews[id];
 if(!row)continue;
 const result=review({id,price_pln:row.price,area_m2:row.area},calibration);
 assert.equal(result.coverage,coverage);
 assert.equal(result.rating,rating);
 assert.equal(row.layout[0],id==='DOM-0005'?null:8);
}

const reportAI=calibration.selectionReports['wybrane-ai-20270101'];
const reportOffers=require('../data/DOM-oferty.json').offers;
const reportChoices=require('../data/DOM-wybory.json');
const reportRules=require('../scripts/criteria.js');
assert.match(calibration.views['wybrane-ai-20270101'].title,/bez Woli i Śródmieścia/);
assert.equal(Object.keys(reportAI.reviews).length,10);
for(const [id,r] of Object.entries(reportAI.reviews)){
 const o=reportOffers.find(o=>o.id===id);
 assert.ok(o && !['Wola','Śródmieście'].includes(o.district),id);
 assert.ok(reportRules.matches(o,calibration.criteria,reportChoices),id);
 assert.ok(!reportRules.isSelected(o,reportChoices),id);
 assert.ok(review(o,reportAI)?.rating>0,id);
}
for(const [id,rating] of [['DOM-0003',3],['DOM-0165',2.5],['DOM-0078',2.5]]){
 const result=review(reportOffers.find(o=>o.id===id),reportAI);
 assert.equal(result.coverage,77.5);
 assert.equal(result.rating,rating);
}
console.log('OK: UC-017, 10 ocen spoza ręcznych Wybranych, bez Woli i Śródmieścia.');

const areaReport=calibration.selectionReports['wybrane-ai-metraz'];
const {rankArea}=require('../scripts/area-report');
const ranked=rankArea(reportOffers,calibration.criteria,reportChoices,areaReport.all);
assert.deepEqual(ranked.map(x=>x.id),areaReport.audit.map(x=>x[0]));
assert.deepEqual(ranked.filter(x=>x.eligible).slice(0,10).map(x=>x.id),Object.keys(areaReport.reviews));
for(const [area,score] of [[90,0],[95,3.5],[100,7],[110,14],[115,17],[120,20],[133,20]]){
 const v=review({id:'x',area_m2:area,price_pln:area*18000},{areaModel:true,reviews:{x:{price:area*18000,area,layout:[],states:'-----'}}});
 assert.equal(v.coverage,35);
 assert.equal(v.raw,score/35);
}

// UC-021: manual report uses existing IDs and explicit source links, not AI scores.
const {renderTopArtur}=require('../scripts/top-artura.js');
const arturHtml=renderTopArtur({offers:reportOffers},calibration.topArtur);
assert.equal((arturHtml.match(/data-offer-id=/g)||[]).length,8);
assert.match(arturHtml,/victoriadom.pl\/warszawa\/neo-nova-ochota-5\/3\//);
assert.match(arturHtml,/2,25 mln zł/);
assert.match(arturHtml,/Zdjęcia w ogłoszeniu/);
assert.equal(require('../portal/navigation.js').identify('top-10-artura',calibration).parent,'raporty');
assert.match(fileText('app.js'),/href="top-10-artura\.html"/);
assert.throws(()=>renderTopArtur({offers:[]},calibration.topArtur),/Unknown report offer/);
console.log('OK: UC-021, 8 ofert, linki, rozbieżności, nawigacja i fallback zdjęć.');
