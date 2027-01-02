'use strict';
// Single registry for the global menu. Report instances are registered in
// portal-config.json; they inherit the Reports section without growing this menu.
(function(root){
  const groups=[
    ['Mieszkania',[
      ['wybrane','Wybrane','★','index.html'],
      ['kryteria','Spełniające kryteria','✓','kryteria.html'],
      ['wszystkie','Wszystkie','≡','wszystkie.html'],
      ['plan-ogladania','Plan oglądania','▦','plan-ogladania.html'],
      ['dziennik-ogledzin','Dziennik oględzin','▤','dziennik-ogledzin.html']
    ]],
    ['Analizy',[
      ['raporty','Raporty','▥','raporty.html'],
      ['porownania','Porównania i audyty','⇄','raporty.html#porownania']
    ]],
    ['Materiały',[
      ['wiedza','Wiedza','▤','wiedza.html']
    ]],
    ['Zarządzanie',[
      ['statusdom','Stan portalu','◉','statusdom.html'],
      ['import','Import ofert','↓','import.html'],
      ['dokumentacja','Dokumentacja','▧','dokumentacja.html']
    ]]
  ];
  const leaves={
    'top-10-artura':['raporty','Top 10 Artura'],
    'porownanie-01':['porownania','Porównanie 01'],
    'porownanie-ai':['porownania','Porównanie AI'],
    'audyty':['porownania','Audyty mieszkań'],
    'portal':['dokumentacja','Portal – mapa narzędzi'],
    'architektura':['dokumentacja','Architektura'],
    'reguly-biznesowe':['dokumentacja','Reguły biznesowe'],
    'wizja':['dokumentacja','Wizja'],
    'wersje':['dokumentacja','Historia wersji']
  };
  const escape=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const file=v=>(v==='wybrane'?'index':v)+'.html';
  function identify(page,cfg){
    const leaf=cfg.selectionReports?.[page]?['raporty',cfg.views[page].title]:leaves[page];
    const parent=leaf?.[0]||page;
    for(const [group,items] of groups){
      const entry=items.find(x=>x[0]===parent);
      if(entry)return {group,parent,label:leaf?.[1]||entry[1],leaf:!!leaf};
    }
    throw Error('Page missing from navigation registry: '+page);
  }
  function link(path,test){
    if(!test)return path;
    const [url,hash]=path.split('#');
    return url+'?test=1'+(hash?'#'+hash:'');
  }
  function renderMenu(page,cfg,test=false){
    const info=identify(page,cfg);
    return groups.map(([group,items])=>'<div class="dom-nav-group"><span class="dom-nav-heading">'+escape(group)+'</span>'+items.map(([id,label,icon,path])=>{
      const active=info.parent===id;
      const child=active&&info.leaf;
      return '<a class="dom-nav-link'+(active?' dom-active':'')+'"'+(active&&!child?' aria-current="page"':'')+' href="'+escape(link(path,test))+'"><span class="dom-nav-icon" aria-hidden="true">'+icon+'</span><span>'+escape(label)+'</span></a>'+
        (child?'<a class="dom-nav-child" aria-current="page" href="'+escape(link(file(page),test))+'">'+escape(info.label)+'</a>':'');
    }).join('')+'</div>').join('');
  }
  function context(page,cfg){
    const {group,label}=identify(page,cfg);
    return '<span>'+escape(group)+'</span><span aria-hidden="true"> / </span><span>'+escape(label)+'</span>';
  }
  const api={groups,leaves,identify,renderMenu,context};
  if(typeof module!=='undefined')module.exports=api;
  else root.DOMNavigation=api;
})(typeof window==='undefined'?globalThis:window);

