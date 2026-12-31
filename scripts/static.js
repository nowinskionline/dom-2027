'use strict';
const fs=require('node:fs');
const {start}=require('../portal/app.js');
const read=name=>fs.readFileSync('site/'+name,'utf8');
const json=name=>JSON.parse(read(name+'.json'));
const template=read('index.html').replace('</head>','<noscript><style>button,#filters fieldset,footer{display:none}th button{display:inline;color:inherit;background:none;border:none}</style></noscript></head>');
const snapshot={cfg:json('portal-config'),db:json('DOM-oferty'),choices:json('DOM-wybory'),
  comments:json('DOM-komentarze'),report:json('stan'),md:read('podsumowanie-rozmow.md')};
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
