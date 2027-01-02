'use strict';
const navAPI=typeof module!=='undefined'?require('./navigation.js'):window.DOMNavigation;
const statusLabels={active:'Aktywne',unverified:'Do weryfikacji',hidden:'Ukryte',call:'Do zadzwonienia'};
const missing=v=>v===null||v===undefined||v==='';
const norm=v=>String(v??'').trim().toLocaleLowerCase('pl');
const number=v=>typeof v==='number'&&Number.isFinite(v);
const {status,manualSelection,isSelected,matches}=typeof module!=='undefined'?require('../scripts/criteria.js'):window.DOMRules;
function selectedRows(rows,choices={},flags={},filter='all'){
  return sorted(rows.filter(o=>isSelected(o,choices,flags)&&(filter==='all'||manualSelection(o,choices)?.category===filter)));
}
const columns=[
 ['title','ID / nazwa'],['district','Dzielnica / adres'],['area_m2','m²'],['price_pln','Cena PLN'],['price_per_m2','PLN/m²'],['rooms','Pokoje'],['floor','Piętro'],['elevator','Winda'],['market','Rynek'],['added_on','Dodano'],['status','Status']
];
const sortKeys=new Set(['coverage','rating',...columns.map(([key])=>key)]);
function review(o,cfg){
 const r=cfg.reviews?.[o.id];
 if(!r||o.price_pln!==r.price||o.area_m2!==r.area)return null;
 if(r.hold)return {...r,coverage:null,rating:null,gaps:[]};
 const unit=r.price/r.area;
 const [beds,living,baths,storage]=r.layout;
 const [school,rail,life,green,access]=[...r.states];
 const modern=cfg.areaModel===true;
 const weight=modern?15:20;
 const breakdown=[];
 let points=0,coverage=0;
 const gaps=[];
 function add(label,max,value){
   if(value==null||value==='-'){gaps.push(label);return}
   coverage+=max;
   const earned=typeof value==='string'?Number(value)*max/2:value;
   points+=earned;
   breakdown.push(label+' '+Number(earned.toFixed(2))+'/'+max);
 }
 add('3 niezależne sypialnie',8,beds);
 add('metraż salonu z kuchnią',6,living==null?null:living>=35?6:living>=30?4:living>=25?2:0);
 add('2 pełne łazienki',4,baths);
 add('przestrzeń gospodarcza',2,storage);
 if(modern)add('metraż',20,Math.max(0,Math.min(20,(r.area-90)*0.7,14+(r.area-110)*0.6)));
 add('szkoła',weight,school);
 add('szyny',weight,rail);
 add('cena',weight,unit<=15000?weight:unit<=17500?weight/2:0);
 add('życie po 16',modern?5:10,life);
 add('zieleń',5,green);
 if(r.garage===null){
   add('dostęp (winda lub parter)',2.5,2.5);
   add('garaż',2.5,null);
 }else add('garaż i dostęp',5,r.garage??access);
 return {...r,gaps,coverage,breakdown,raw:points/coverage,rating:Math.round(10*points/coverage)/2};
}
function sorted(rows,key='area_m2',direction='desc',choices={},flags={}){
  if(!sortKeys.has(key))key='area_m2';
  const value=o=>{
    switch(key){
      case 'title':return o.title||o.name||o.id;
      case 'district':return missing(o.district)?null:[o.district,o.address||[o.street,o.building_number].filter(Boolean).join(' ')].join(' ');
      case 'price_per_m2':return number(o.area_m2)&&o.area_m2>0&&number(o.price_pln)?Math.round(o.price_pln/o.area_m2):null;
      case 'elevator':return typeof o.elevator==='boolean'?(o.elevator?'Tak':'Nie'):null;
      case 'added_on':return o.added_on||o.first_seen;
      case 'status':return statusLabels[status(o,choices,flags)];
      default:return o[key];
    }
  };
  return [...rows].sort((a,b)=>{
    const x=value(a),y=value(b),tie=String(a.id).localeCompare(String(b.id));
    if(missing(x)||missing(y))return missing(x)&&missing(y)?tie:missing(x)?1:-1;
    const cmp=number(x)&&number(y)?x-y:String(x).localeCompare(String(y),'pl',{numeric:true,sensitivity:'base'});
    return (direction==='asc'?cmp:-cmp)||tie;
  });
}
function sortHeader(key,direction,chosen=false){
  const heads=columns.slice();if(chosen)heads.splice(1,0,["rating","Ocena AI"]);
  return heads.map(([k,label])=>'<th scope="col"'+(key===k?' aria-sort="'+(direction==='asc'?'ascending':'descending')+'"':'')+'><button type="button" class="sort-head" data-sort="'+k+'">'+label+' <span aria-hidden="true">'+(key===k?(direction==='asc'?'↑':'↓'):'↕')+'</span></button></th>').join('')+'<th scope="col">Akcje</th>';
}
// Markdown knowledge source: safe, limited renderer for headings, paragraphs and three-column tables.
function knowledgeHtml(md){
  const escape=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  function inline(line){
    const re=/(<br\s*\/?>|\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\))/gi;
    let out='', pos=0;
    for(const m of line.matchAll(re)){
      out+=escape(line.slice(pos,m.index));
      if(/^<br/i.test(m[0]))out+='<br>';
      else if(m[2]!==undefined)out+='<strong>'+escape(m[2])+'</strong>';
      else {try{const u=new URL(m[4]);out+=['http:','https:'].includes(u.protocol)?'<a href="'+escape(u.href)+'" target="_blank" rel="noopener noreferrer">'+escape(m[3])+'</a>':escape(m[0]);}catch{out+=escape(m[0]);}}
      pos=m.index+m[0].length;
    }
    return out+escape(line.slice(pos));
  }
  const cells=line=>line.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(x=>x.trim().replace(/\\\|/g,'|'));
  const lines=String(md).replace(/\r/g,'').split('\n');let out='';
  for(let i=0;i<lines.length;i++){
    const line=lines[i].trim();if(!line)continue;
    if(/^\|/.test(line)&&/^\|/.test(lines[i+1]||'')&&cells(lines[i+1]).every(x=>/^:?-{3,}:?$/.test(x))){
      const head=cells(line);i++;
      out+='<div class="table-wrap knowledge-wrap"><table class="knowledge-table"><thead><tr>'+head.map(c=>'<th scope="col">'+inline(c)+'</th>').join('')+'</tr></thead><tbody>';
      while(i+1<lines.length&&/^\s*\|/.test(lines[i+1])){
        const row=cells(lines[++i]);if(row.length!==head.length)throw Error('Niepoprawna liczba kolumn w tabeli Wiedza');
        out+='<tr>'+row.map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>';
      }
      out+='</tbody></table></div>';continue;
    }
    const h=line.match(/^(#{1,6})\s+(.+)$/);
    if(h){const level=Math.min(6,h[1].length+1);out+='<h'+level+'>'+inline(h[2])+'</h'+level+'>';}
    else out+='<p>'+inline(line)+'</p>';
  }
  return out;
}
if(typeof module!=='undefined')module.exports={review,status,matches,sorted,missing,manualSelection,isSelected,selectedRows,knowledgeHtml,sortHeader};
function start(document,location,snapshot){

const $=id=>document.getElementById(id);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const qp=new URLSearchParams(location.search),test=qp.get('test')==='1';
const key=test?'domV2Test':'domV2';
let local=read(key,{flags:{}}),cfg,db,choices={},report=null;
const oldFlags=test?{}:read('domFlags',{});
const flags=()=>Object.fromEntries(db.offers.map(o=>[o.id,{hidden:oldFlags['id:'+o.id]?.hidden===true,...local.flags[o.id]}]));
function cell(o,source=cfg){
 const r=review(o,source);
 if(!r)return '<td>Brak aktualnej oceny</td>';
 if(r.hold)return '<td><strong>'+esc(r.hold)+'</strong></td>';
 const score=String(r.rating).replace('.',',')+'/5';
 const line=(a,sign,color)=>a.map(t=>'<div style="color:'+color+'">'+sign+' '+esc(t)+'</div>').join('');
 return '<td style="min-width:255px;white-space:normal;line-height:1.45"><strong><span aria-hidden="true" style="color:#a16500;letter-spacing:1px;background:linear-gradient(to right,#a16500 '+r.rating*20+'%,#cbd2d3 0);background-clip:text;-webkit-text-fill-color:transparent">★★★★★</span> '+score+'</strong>'+
 '<div>Kompletność danych '+fmt(r.coverage)+'%</div>'+
 (r.coverage<60?'<small style="color:#895419">Ocena oparta na ograniczonych danych.</small>':'')+
 (r.gaps.length||r.unknown?'<details><summary>Braki danych</summary>'+esc([...r.gaps,r.unknown].filter(Boolean).join(', '))+'</details>':'')+
 line(r.plus,'+','#16634c')+line(r.minus,'−','#993c32')+([...(source===cfg?[r.source]:[]),...(r.evidence||[])].filter(x=>x&&url(x)).map((x,i)=>'<small><a href="'+url(x)+'">Źródło '+(i+1)+'</a></small> ').join(''))+'</td>';
}
const selected=o=>isSelected(o,choices,local.flags);
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(local))}catch{alert('Nie udało się zapisać lokalnie. Eksportuj zmiany przed zamknięciem.')}};
const esc=v=>String(v??'—').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fmt=v=>number(v)?new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2}).format(v):'—';
const url=v=>{try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?esc(u.href):null}catch{return null}};
const get=async p=>{const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw Error(p+' – HTTP '+r.status);return r.json()};
const aliases={heart:'wybrane',all:'wszystkie',criteria:'kryteria',status:'statusdom',vision:'wizja'};
function current(){const path=location.pathname.split('/').pop().replace('.html','');const hash=location.hash.slice(1);const legacy=aliases[hash]||hash;let v=new URLSearchParams(location.search).get('widok')||((!path||path==='index')&&cfg.views[legacy]?legacy:path)||'wybrane';v=aliases[v]||v;return cfg.views[v]?v:'wybrane'}
function href(v,s){const p=new URLSearchParams();if(test)p.set('test','1');if(s){p.set('status',s);const q=new URLSearchParams(location.search);for(const k of ['sort','dir'])if(q.has(k))p.set(k,q.get(k))}return (v==='wybrane'?'index':v)+'.html'+(p.size?'?'+p:'');}
function render(){
 const v=current(),view=cfg.views[v],f=flags(),s=new URLSearchParams(location.search).get('status')||'all';
 const reports=cfg.selectionReports||{},batch=reports[v];
 const links=Object.entries(reports).map(([id,b])=>'<a class="chip '+(v===id?'on':'')+'" href="'+href(id)+'">'+esc(cfg.views[id].title)+' · '+esc(b.date)+' ('+Object.keys(b.reviews).length+')</a>');
 const reportNav=links.length?'<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:12px;width:100%"><a class="chip '+(!batch?'on':'')+'" href="'+href('wybrane')+'">Moje wybrane</a>'+links.slice(0,1).join('')+'<a href="'+href('raporty')+'">Wszystkie raporty</a></div>':'';
 $('nav').innerHTML=navAPI.renderMenu(v,cfg,test);
 $('nav-context').innerHTML=navAPI.context(v,cfg);
 $('title').textContent=view.title;$('desc').textContent=view.description;$('version').textContent='v'+cfg.version+(test?' · TRYB TESTOWY':'');
 $('meta').textContent='Dane: '+(db.updated_at||'brak daty');
 $('filters').innerHTML='';$('body').innerHTML='';
 if(batch){
   $('filters').innerHTML='';
   const items=db.offers.filter(o=>Object.hasOwn(batch.reviews,o.id)).map(o=>({o,r:review(o,batch)})).sort((a,b)=>(b.r?.coverage??-1)-(a.r?.coverage??-1));
   $('count').textContent=items.length+' mieszkań';
   $('body').innerHTML='<p>Gwiazdki uwzględniają tylko znane dane. <a href="reguly-biznesowe.html">Zasady oceny</a></p>'+items.map(({o,r})=>{
     const title=url(o.url)?'<a href="'+url(o.url)+'" target="_blank" rel="noopener">'+esc(o.title)+'</a>':esc(o.title);
     return '<article style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:16px;padding:20px 0;border-bottom:1px solid #ccd5de"><div><h2 style="margin:0 0 6px;font-size:17px">'+title+'</h2><small>'+esc(o.id)+' · '+esc(o.district)+' · '+esc(o.market)+'</small><p>'+fmt(o.area_m2)+' m² · '+fmt(o.rooms)+' pok. · '+(o.floor===0?'parter':fmt(o.floor)+'. piętro')+'</p><b>'+fmt(o.price_pln)+' zł</b> · '+fmt(Math.round(o.price_pln/o.area_m2))+' zł/m²<small>'+esc(r?.cost||'')+'</small></div><div>'+cell(o,batch).replace(/^<td[^>]*>|<\/td>$/g,'')+(r?'<p><b>Do sprawdzenia</b> '+esc(r.check)+'</p>'+(url(r.source)?'<a href="'+url(r.source)+'">Źródło dodatkowe</a>':''):'')+'</div></article>';
   }).join('');
   if(batch.areaModel){
     const rows=batch.audit.map(([id,reason])=>{
       const o=db.offers.find(x=>x.id===id);
       if(!o)return '';
       const r=review(o,{areaModel:true,reviews:batch.all});
       const label=r?.rating!=null?fmt(r.rating)+'/5 · '+fmt(r.coverage)+'%'+(r.coverage<60?' · mało danych':''):'bez oceny';
       return '<li style="margin:12px 0">'+(url(o.url)?'<a href="'+url(o.url)+'">'+esc(o.title)+'</a>':esc(o.title))+' · '+esc(id)+' · '+fmt(o.area_m2)+' m² · <b>'+label+'</b> · '+esc(reason)+'<small>'+esc(r?.breakdown?.join(' · ')||r?.hold||'Dane uległy zmianie')+'</small></li>';
     }).join('');
     $('body').innerHTML+='<details style="margin:22px 0"><summary style="cursor:pointer"><b>Jak czytać oceny? Wagi i wyniki wszystkich ofert ('+batch.audit.length+')</b></summary><p>'+esc(batch.legend)+'</p><p>Przy każdej ofercie podajemy punkty zdobyte i możliwe dla potwierdzonych kryteriów. Odległości są orientacyjne. <a href="reguly-biznesowe.html">Szczegóły punktacji</a></p><ol>'+rows+'</ol></details>';
   }
   return;
 }
 if(['wybrane','kryteria','wszystkie'].includes(v)){
   const requested=new URLSearchParams(location.search).get('selection')||'all';
   const sf=Object.hasOwn(cfg.selection_filters,requested)?requested:'all';
   let rows=v==='wybrane'?selectedRows(db.offers,choices,local.flags,sf):sorted(db.offers.filter(o=>v==='kryteria'?matches(o,cfg.criteria,choices,f):s==='all'||status(o,choices,f)===s));
   const q=new URLSearchParams(location.search),sortKey=sortKeys.has(q.get('sort'))?q.get('sort'):(v==='wybrane'?'coverage':'area_m2'),sortDir=q.get('dir')==='asc'?'asc':'desc';
   if(v==='wybrane')rows=rows.map(o=>({...o,rating:review(o,cfg)?.rating,coverage:review(o,cfg)?.coverage,cost:review(o,cfg)?.cost}));
   rows=sorted(rows,sortKey,sortDir,choices,f);
   if(v==='wybrane'){
     $('filters').innerHTML=reportNav+'<fieldset class="selection-chips"><legend class="sr-only">Grupa wybranych</legend>'+Object.entries(cfg.selection_filters).map(([k,label])=>'<label class="selection-chip"><input type="radio" name="selection" value="'+esc(k)+'" '+(k===sf?'checked':'')+'><span>'+esc(label)+' ('+selectedRows(db.offers,choices,local.flags,k).length+')</span></label>').join('')+'</fieldset><small>Ocena AI · '+esc(cfg.reviewDate)+' · Braki pomijamy. Odległości orientacyjne, nie trasy piesze. Bez numeru budynku opis dotyczy okolicy ulicy.</small>';
     $('filters').querySelectorAll('input').forEach(input=>input.onchange=()=>{const p=new URLSearchParams(location.search);p.set('widok','wybrane');p.set('selection',input.value);history.replaceState(null,'','?'+p);render();$('filters').querySelector('input:checked')?.focus();});
   }
   if(v==='wszystkie')$('filters').innerHTML=['all',...Object.keys(statusLabels)].map(k=>'<a class="chip '+(v==='wszystkie'&&k===s?'on':'')+'" href="'+href('wszystkie',k)+'">'+(statusLabels[k]||'Wszystkie')+'</a>').join('');
   $('count').textContent=rows.length+' mieszkań';
   $('body').innerHTML=rows.length?'<div class="table-wrap"><table><thead><tr>'+sortHeader(sortKey,sortDir,v==='wybrane')+'</tr></thead><tbody>'+rows.map(o=>{
      const st=status(o,choices,f),u=url(o.url),manual=manualSelection(o,choices);
      const tag=manual?'<small><span class="tag selection-'+esc(manual.category)+'">'+esc(cfg.selection_tags[manual.category]||manual.category)+'</span></small>':'';
      const title=esc(o.title||o.name||o.id);
      const name=u?'<a class="name" target="_blank" rel="noopener noreferrer" href="'+u+'">'+title+'</a>':title;
      const details=[o.summary||o.description||o.comment,manual?.reason].filter(Boolean);
      const extra=snapshot&&details.length?'<details><summary>Więcej</summary>'+details.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':'';
      return '<tr data-id="'+esc(o.id)+'"><td>'+name+extra+'<small>'+esc(o.id)+'</small></td>'+(v==='wybrane'?cell(o):'')+'<td><strong>'+esc(o.district)+'</strong><small>'+esc(o.address||[o.street,o.building_number].filter(Boolean).join(' ')||'—')+'</small></td><td class="num">'+fmt(o.area_m2)+'</td><td class="num">'+fmt(o.price_pln)+(o.cost?'<small>'+esc(o.cost)+'</small>':'')+'</td><td class="num">'+fmt(number(o.area_m2)&&o.area_m2>0&&number(o.price_pln)?Math.round(o.price_pln/o.area_m2):null)+'</td><td>'+fmt(o.rooms)+'</td><td>'+(o.floor===0?'Parter':fmt(o.floor))+'</td><td>'+(o.elevator===true?'Tak':o.elevator===false?'Nie':'—')+'</td><td>'+esc(o.market)+'</td><td>'+esc(o.added_on||o.first_seen)+'</td><td><span class="tag '+st+'">'+statusLabels[st]+'</span>'+tag+'</td><td><button '+(manual?.category==='rejected'?'disabled title="Cofnij odrzucenie w decyzjach wspólnych" ':'')+'data-fav="'+esc(o.id)+'" aria-label="'+(selected(o)?'Usuń z wybranych':'Dodaj do wybranych')+'">'+(selected(o)?'★':'☆')+'</button> <button data-detail="'+esc(o.id)+'">Szczegóły</button></td></tr>';
    }).join('')+'</tbody></table></div>':'<div class="empty">Brak mieszkań w tym widoku.</div>';
 }else{
 $('count').textContent='';
 if(v==='portal'){
   $('body').innerHTML='<ul class="docs">'+['statusdom','dokumentacja','wizja','wersje'].map(k=>'<li><a href="'+href(k)+'">'+cfg.views[k].title+'</a></li>').join('')+'<li><a href="architektura.html">Architektura</a></li><li><a href="reguly-biznesowe.html">Reguły biznesowe</a></li><li><a href="import.html">Import i kryteria</a></li><li><a href="DOM-oferty.json">Oferty JSON</a></li><li><a href="https://github.com/nowinskionline/dom-2027/issues">Backlog (GitHub Issues)</a></li></ul>';
 }else if(v==='raporty'){
   $('body').innerHTML='<h2>Raporty ręczne</h2><div class="dom-catalog"><a class="chip" href="top-10-artura.html">Top 10 Artura</a></div><h2>Raporty AI</h2><div class="dom-catalog">'+links.join(' ')+'</div><h2 id="porownania">Porównania i audyty · archiwum</h2><ul class="docs"><li><a href="porownanie-01.html">Porównanie 01</a></li><li><a href="porownanie-ai.html">Porównanie AI</a></li><li><a href="audyty.html">Audyty</a></li></ul>';
 }else if(v==='wiedza'){
 if(snapshot){$('body').innerHTML=knowledgeHtml(snapshot.md);return}
 $('body').textContent='Wczytywanie wiedzy…';
 fetch('podsumowanie-rozmow.md',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.text()}).then(md=>{if(current()==='wiedza')$('body').innerHTML=knowledgeHtml(md)}).catch(e=>{if(current()==='wiedza')$('body').textContent='Nie udało się wczytać wiedzy: '+e.message});
 }else if(v==='statusdom'){
 const statuses=Object.keys(statusLabels).map(k=>[statusLabels[k],db.offers.filter(o=>status(o,choices,f)===k).length]);
 const fields=['id','added_on','title','url','district','area_m2','price_pln','rooms','floor','elevator','market'],act=db.offers.filter(o=>status(o,choices,f)==='active');
 $('body').innerHTML='<div class="stats">'+[['Wszystkie',db.offers.length],['Spełniające',db.offers.filter(o=>matches(o,cfg.criteria,choices,f)).length],...statuses].map(([k,n])=>'<div><small>'+k+'</small><b>'+n+'</b></div>').join('')+'</div><h2>Kompletność aktywnych</h2><table>'+fields.map(k=>'<tr><td>'+k+'</td><td>'+act.filter(o=>!missing(o[k])).length+' / '+act.length+'</td></tr>').join('')+'</table><h2>Zadania i pliki</h2><p>DOT: '+esc(report?.dot||'brak potwierdzenia')+' · Publikacja: '+esc(report?.publication||'brak potwierdzenia')+'</p><p>Ostatnia zmiana ofert: '+esc(db.updated_at)+' · Wybory: '+esc(choices.updated_at)+' · Portal '+esc(cfg.version)+'</p>';
 }else if(v==='dokumentacja')$('body').innerHTML='<h2>Produkt i projekt</h2><ul class="docs"><li><a href="wizja.html">Wizja</a></li><li><a href="architektura.html">Architektura · mapa i zakres</a></li><li><a href="reguly-biznesowe.html">Reguły biznesowe</a></li><li><a href="wersje.html">Historia wersji</a></li><li><a href="portal.html">Portal · mapa narzędzi</a></li><li><a href="https://github.com/nowinskionline/dom-2027/issues">Backlog (GitHub Issues)</a></li></ul><h2>Pliki źródłowe</h2><ul class="docs">'+['PRODUCT','USE-CASES','ARCHITECTURE','OPERATIONS','CHANGELOG','BUSINESS-RULES'].map(x=>'<li><a href="docs/'+x+'.md">'+x+'.md</a></li>').join('')+'<li><a href="AGENTS.md">AGENTS.md</a></li></ul>';
 else if(v==='wizja')$('body').innerHTML='<h2>Teraz: fakty i wybory</h2><p>Prosta baza, walidacja i ręczna lista. Żadnej punktacji.</p><h2>Później: finaliści</h2><p>Porównanie pełnego kosztu, układu, dojazdu i życia po 16:00; telefony i karta oględzin. Analizator pozostaje w archiwum. Wspólna prywatna baza to opcja tylko po potwierdzeniu potrzeby.</p><a href="docs/PRODUCT.md">Wizja produktu</a>';
 else $('body').innerHTML='<h2>2.11</h2><p>Wspólna nawigacja boczna i statyczne linki na wszystkich stronach.</p><h2>2.10</h2><p>Raport AI metrażowy i zaktualizowane oceny.</p><h2>2.9</h2><p>Raporty AI dostępne z Wybranych.</p><h2>2.8</h2><p>Ocena AI uwzględnia siedem kryteriów. Wybrane pokazują najpierw oferty z najpełniejszymi danymi.</p><h2>2.7</h2><p>Usunięcie komentarzy użytkownika, backlog w GitHub Issues.</p><h2>2.6</h2><p>Ocena AI wyłącznie na żądanie.</p><h2>2.5</h2><p>Statyczne widoki, pięć zakładek i limity ceny za metr oraz liczby pokoi.</p><h2>2.4</h2><p>Kontrola spójności danych, schemat importu i katalogi analizy.</p><h2>2.3</h2><p>Mapa architektury, wspólne progi Walidatora oraz rozdzielenie odpowiedzialności za dane i publikację.</p><h2>2.2.1</h2><p>Sortowanie kolumn tabel ofert; kontrola aktywności tylko w Wybranych.</p><h2>2.2.0</h2><p>Wiedza: tabela rozmów, źródeł i hipotez, bez zmiany Analizatora.</p><h2>2.1.0</h2><p>Ręczna selekcja: najlepsze, do zdecydowania i odrzucone. Filtry i tagi bez rankingu.</p><h2>2.0.0</h2><p>Trzy tabele, import Pareto, filtr bez AI, jeden HTML, pięć ofert testowych. Analizator wstrzymany.</p><h2>1.x</h2><p>Ranking, TOP 20 i rozbudowana analiza – archiwum.</p><a href="docs/CHANGELOG.md">Pełna historia zmian</a>';
 }
}
function detail(id){const o=db.offers.find(x=>x.id===id);if(!o)return;const manual=manualSelection(o,choices);
 $('dialog').innerHTML='<h2>'+esc(o.title)+'</h2><p>'+esc(o.summary||o.description||o.comment||'Brak podsumowania')+'</p>'+(manual?'<p><strong>'+esc(cfg.selection_tags[manual.category])+'</strong>'+(manual.reason?': '+esc(manual.reason):'')+'</p>':'')+(choices.call_reasons?.[id]?'<p><strong>Powód telefonu (archiwalny):</strong> '+esc(choices.call_reasons[id])+'</p>':'')+'<p><button id="hide">'+(flags()[id].hidden?'Pokaż':'Ukryj')+'</button> <button id="call">Przełącz „Do zadzwonienia”</button> <button id="close">Zamknij</button></p>';
 $('dialog').showModal();$('hide').onclick=()=>{(local.flags[id]??={}).hidden=!flags()[id].hidden;persist();$('dialog').close();render()};$('call').onclick=()=>{(local.flags[id]??={}).call=status(o,choices,flags())!=='call';persist();$('dialog').close();render()};$('close').onclick=()=>$('dialog').close();
}
if(snapshot){
  ({cfg,db,choices,report}=snapshot);
  render();
  return;
}
$('body').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(sortKeys.has(b.dataset.sort)){const q=new URLSearchParams(location.search),k=b.dataset.sort,old=sortKeys.has(q.get('sort'))?q.get('sort'):(current()==='wybrane'?'coverage':'area_m2'),dir=q.get('dir')==='asc'?'asc':'desc';q.set('widok',current());q.set('sort',k);q.set('dir',k===old?(dir==='asc'?'desc':'asc'):'asc');history.replaceState(null,'','?'+q);render();$('body').querySelector('[data-sort="'+k+'"]')?.focus();return}if(b.dataset.detail)detail(b.dataset.detail);if(b.dataset.fav){let o=db.offers.find(x=>x.id===b.dataset.fav);(local.flags[o.id]??={}).fav=!selected(o);persist();render()}});
$('export').onclick=()=>{const blob=new Blob([JSON.stringify({test_only:test,flags:local.flags},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=test?'test-zmiany.json':'DOM-zmiany-lokalne.json';a.click();URL.revokeObjectURL(a.href)};
(async()=>{try{cfg=await get('portal-config.json');if(test){db=await get('testowe-dane.json');if(!db.test_only)throw Error('Niepoprawne dane testowe');choices=db.choices||{}}else{[db,choices]=await Promise.all(['DOM-oferty.json','DOM-wybory.json'].map(get));if(db.test_only)throw Error('Dane testowe w produkcji');try{report=await get('stan.json')}catch{}}if(!Array.isArray(db.offers))throw Error('Brak listy ofert');render()}catch(e){$('body').textContent='Nie udało się wczytać danych: '+e.message+' . Otwórz przez GitHub Pages lub lokalny serwer HTTP.'}})();
}

if(typeof module!=='undefined')module.exports.start=start;
else start(document,location);
