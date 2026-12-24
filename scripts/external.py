"""python scripts/external.py batch.json [--update ID] [--apply] on a working copy."""
import argparse,uuid
from datetime import datetime
from jsonschema import Draft202012Validator,FormatChecker
from dom_daily import ROOT,TZ,load,save,merge,canon,urls,validate,copy,urlsplit
schema=load(ROOT/'contracts/offers-v1.schema.json')
def ingest(base,batch,update=None):
    Draft202012Validator(schema,format_checker=FormatChecker()).validate(batch)
    rows=copy.deepcopy(batch['offers'])
    now=datetime.now(TZ)
    c=load(ROOT/'config/portal-config.json')['criteria']
    for row in rows:
        u=canon(row['url'])
        if not u or urlsplit(u).hostname in ('example.org','example.com','example.net') or row['title'].startswith('PRZYKŁAD'):raise ValueError('Invalid or sample offer')
        if row['last_verified']>now.date().isoformat():raise ValueError('Future date')
        row['id']='GPT-'+str(uuid.uuid4())
    if not update:return merge(base,{'offers':rows},c,now)
    out=copy.deepcopy(base)
    hits=[o for o in out['offers'] if o['id']==update]
    if len(rows)!=1 or len(hits)!=1:raise ValueError('One existing ID and one correction required')
    old=hits[0];r=rows[0];u=canon(r['url'])
    if u not in urls(old) or sum(u in urls(o) for o in out['offers'])!=1 or r['last_verified']<(old.get('last_verified') or '')[:10]:raise ValueError('Ambiguous URL or stale correction')
    delta={k:v for k,v in r.items() if k not in ('id','url') and v is not None and old.get(k)!=v}
    if delta:
        candidate={**old,**delta}
        if validate(candidate,c)=='reject':raise ValueError('Outside scope, review manually')
        if candidate.get('price_pln') and candidate.get('area_m2'):delta['price_per_m2']=round(candidate['price_pln']/candidate['area_m2'],2)
        old.setdefault('corrections',[]).append({'at':now.isoformat(),'before':{k:old.get(k) for k in delta}})
        old.update(delta);out['updated_at']=now.isoformat()
    return out,{'updated':int(bool(delta)),'fields':list(delta)}
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('batch');p.add_argument('--update');p.add_argument('--apply',action='store_true');a=p.parse_args()
    path=ROOT/'data/DOM-oferty.json';base=load(path)
    out,report=ingest(base,load(a.batch),a.update);print(report)
    if a.apply and out!=base:
        if load(path)!=base:raise ValueError('Base changed')
        save(path,out)
