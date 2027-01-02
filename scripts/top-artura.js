'use strict';
// Manual report: stable IDs, current shared offer data, no rankings or writes.
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const safeUrl=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}};
const fmt=v=>typeof v==='number'&&Number.isFinite(v)?new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2}).format(v):'—';
function renderTopArtur(db,report){
 const index=new Map(db.offers.map(o=>[o.id,o]));
 const items=report.items;
 if(items.length>10||new Set(items.map(i=>i.offer_id)).size!==items.length)throw Error('Invalid Top 10 Artura list');
 const rows=items.map(i=>{
   const o=index.get(i.offer_id);if(!o)throw Error('Unknown report offer '+i.offer_id);
   const url=safeUrl(i.url||o.url);if(!url)throw Error('Invalid report URL '+i.offer_id);
   const img=safeUrl(o.image_url);
   const photo=img?'<a class="plan-photo" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(img)+'" alt="'+esc(i.name)+' – zdjęcie z ogłoszenia" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true"><span>Zdjęcia w ogłoszeniu</span></a>':'<a class="plan-photo-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Zdjęcia w ogłoszeniu</a>';
   const note=i.note?'<span class="plan-uncertain">'+esc(i.note)+'</span>':'';
   const price=typeof o.price_pln==='number'?fmt(o.price_pln)+' zł':'—';
   const area=typeof o.area_m2==='number'?fmt(o.area_m2)+' m²':'—';
   return '<tr data-offer-id="'+esc(o.id)+'"><td data-label="Zdjęcie">'+photo+'</td><td class="plan-name" data-label="Mieszkanie"><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(i.name)+'</a></td><td class="plan-number" data-label="Cena">'+price+'</td><td class="plan-number" data-label="Metraż">'+area+'</td><td data-label="Pokoje">'+fmt(o.rooms)+'</td><td data-label="Najważniejsze cechy"><ul class="plan-features">'+i.features.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul>'+note+'</td></tr>';
 }).join('\n');
 return '<p class="plan-intro">'+items.length+' ręcznie wybranych mieszkań · lista z '+esc(report.date.split('-').reverse().join('.'))+' · bez rankingu AI</p><table class="plan-table" aria-label="Top 10 Artura"><thead><tr>'+['Zdjęcie','Mieszkanie','Cena','Metraż','Pokoje','Najważniejsze cechy'].map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table>';
}
module.exports={renderTopArtur};
