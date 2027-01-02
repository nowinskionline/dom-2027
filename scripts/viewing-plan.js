'use strict';
// Static public projection from the existing two JSON files. No personal fields.
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const safeUrl=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}};
const fmt=v=>typeof v==='number'&&Number.isFinite(v)?new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2}).format(v):'—';
const money=v=>typeof v==='number'&&Number.isFinite(v)?fmt(Math.round(v))+' zł':'—';
const months=['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
function weekTitle(value){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))throw Error('Invalid viewing week '+value);
  const a=new Date(value+'T00:00:00Z');
  if(!Number.isFinite(+a)||a.toISOString().slice(0,10)!==value||a.getUTCDay()!==1)throw Error('Viewing week must start on Monday: '+value);
  const b=new Date(+a+6*86400000);
  const thurs=new Date(+a+3*86400000);
  const n=Math.ceil((((+thurs-Date.UTC(thurs.getUTCFullYear(),0,1))/86400000)+1)/7);
  const start=a.getUTCDate()+(a.getUTCMonth()===b.getUTCMonth()?'':' '+months[a.getUTCMonth()]);
  return 'Tydzień '+String(n).padStart(2,'0')+' · '+start+'–'+b.getUTCDate()+' '+months[b.getUTCMonth()]+' '+b.getUTCFullYear();
}
function renderPlan(db,choices){
  const index=new Map(db.offers.map(o=>[o.id,o]));
  const weeks=[...(choices.viewing_plan||[])].sort((a,b)=>a.week_start.localeCompare(b.week_start));
  if(new Set(weeks.map(w=>w.week_start)).size!==weeks.length)throw Error('Duplicate viewing week');
  return weeks.map(w=>{
    const title=weekTitle(w.week_start);
    const rows=w.items.map(item=>{
      const o=index.get(item.offer_id);if(!o)throw Error('Unknown viewing offer '+item.offer_id);
      const url=safeUrl(o.url);if(!url)throw Error('Invalid offer URL '+o.id);
      const img=safeUrl(o.image_url);
      const street=o.street?[o.street,o.building_number].filter(Boolean).join(' '):null;
      const name=[o.district,street].filter(Boolean).join(' · ')||o.title;
      const photo=img?'<a class="plan-photo" href="'+esc(img)+'" target="_blank" rel="noopener noreferrer" aria-label="Powiększ zdjęcie: '+esc(name)+'"><img src="'+esc(img)+'" alt="'+esc(name)+' – zdjęcie z ogłoszenia" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true;this.parentElement.href=this.closest(&quot;tr&quot;).querySelector(&quot;.plan-name a&quot;).href"><span>Zdjęcia w ogłoszeniu</span></a>':'<a class="plan-photo-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Zdjęcia w ogłoszeniu</a>';
      const ppm=typeof o.price_pln==='number'&&typeof o.area_m2==='number'&&o.area_m2>0?o.price_pln/o.area_m2:null;
      const area=typeof o.area_m2==='number'?fmt(o.area_m2)+' m²':'—';
      return '<tr data-offer-id="'+esc(o.id)+'"><td data-label="Zdjęcie">'+photo+'</td><td class="plan-name" data-label="Mieszkanie"><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a>'+(item.alternative?'<span class="plan-alt">Alternatywnie</span>':'')+'</td><td class="plan-number" data-label="Cena">'+money(o.price_pln)+'</td><td class="plan-number" data-label="Cena/m²">'+money(ppm)+'</td><td class="plan-number" data-label="Metraż">'+area+'</td><td class="plan-number" data-label="Pokoje">'+fmt(o.rooms)+'</td></tr>';
    }).join('\n');
    return '<section aria-labelledby="week-'+esc(w.week_start)+'"><h2 id="week-'+esc(w.week_start)+'">'+esc(title)+'</h2>'+(w.label?'<p class="plan-note">'+esc(w.label)+'</p>':'')+(rows?'<table class="plan-table" aria-label="'+esc(title)+'"><thead><tr>'+['Zdjęcie','Mieszkanie','Cena','Cena/m²','Metraż','Pokoje'].map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>\n'+rows+'\n</tbody></table>':'<p>Brak zaplanowanych oględzin.</p>')+'</section>';
  }).join('\n');
}
module.exports={renderPlan,weekTitle};
