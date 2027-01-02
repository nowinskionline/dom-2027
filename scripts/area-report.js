'use strict';
// Uruchamiaj na żądanie z ocenami i potwierdzonymi wyjątkami dla konkretnego zestawu.
const {review,matches}=require('../portal/app.js');
function rankArea(offers,criteria,choices,all){
 return offers.filter(o=>matches(o,criteria,choices)).map(o=>{
   const r=review(o,{areaModel:true,reviews:all});
   if(!r)throw Error('Brak aktualnych danych '+o.id);
   const layout=r.layout;
   const garden=o.floor===0&&(o.garden===true||r.privateGarden===true);
   const exceptional=layout[0]===8&&layout[1]>=30&&layout[2]===4&&layout[3]===2;
   const eligible=!r.hold&&(o.area_m2>=100||garden||exceptional);
   return {id:o.id,r,eligible};
 }).sort((a,b)=>b.eligible-a.eligible||(b.r.raw??-1)-(a.r.raw??-1)||b.r.coverage-a.r.coverage||a.id.localeCompare(b.id));
}
module.exports={rankArea};
