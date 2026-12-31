(function(){
'use strict';
const norm=v=>String(v??'').trim().toLocaleLowerCase('pl');
const number=v=>typeof v==='number'&&Number.isFinite(v);
function status(o,choices={},flags={}){
  const f=flags[o.id]||{};
  if(f.hidden||['inactive','reserved','hidden','rejected','withdrawn'].includes(o.status)||(choices.blacklist||[]).some(b=>b.active!==false&&(b.type==='id'&&b.id===o.id||b.type==='street'&&norm(b.street)===norm(o.street)&&(!b.district||norm(b.district)===norm(o.district))||b.type==='investment'&&b.investment_id&&b.investment_id===o.investment_id)))return 'hidden';
  if(f.call??(o.call_needed===true||o.status==='call'||(choices.call_offer_ids||[]).includes(o.id)))return 'call';
  return o.status==='active'?'active':'unverified';
}
// Source-scoped selection: automation never overwrites a manual decision.
function manualSelection(o,choices={}){return (choices.selections||[]).find(s=>s.offer_id===o.id&&s.source==='manual');}
function isSelected(o,choices={},flags={}){
  const manual=manualSelection(o,choices);
  if(manual?.category==='rejected')return false;
  return flags[o.id]?.fav??(['preferred','undecided'].includes(manual?.category)||(choices.selected_offer_ids||[]).includes(o.id));
}
function matches(o,c,choices={},flags={}){
  return manualSelection(o,choices)?.category!=='rejected' && o.status==='active' && status(o,choices,flags)!=='hidden' && number(o.area_m2)&&o.area_m2>=c.min_area_m2&&number(o.price_pln)&&o.price_pln>0&&o.price_pln<=c.max_price_pln&&number(o.rooms)&&(o.rooms>=c.min_rooms||o.rooms===3&&o.area_m2>=c.three_rooms_from_m2)&&o.price_pln<=Math.round(o.area_m2*c.max_price_per_m2*1e6)/1e6&&c.districts.some(d=>norm(d)===norm(o.district))&&(c.elevator_or_ground===false||o.elevator===true||o.floor===0);
}

const rules={status,manualSelection,isSelected,matches};
if(typeof module!=='undefined')module.exports=rules;
else window.DOMRules=rules;
})();
