"""python scripts/external.py batch.json [--update ID] [--apply] on a working copy."""
import argparse,uuid
from datetime import datetime
from jsonschema import Draft202012Validator,FormatChecker
from dom_daily import ROOT,TZ,load,save,merge,canon,urls,validate,copy,urlsplit
schema=load(ROOT/'contracts/offers-v1.schema.json')
envelope=copy.deepcopy(schema)
item=envelope['properties']['offers'].pop('items')
checker=FormatChecker()
record=Draft202012Validator(item,format_checker=checker)

def ingest(base,batch,update=None,*,simulation=False):
    Draft202012Validator(envelope,format_checker=checker).validate(batch)
    if update is not None and (not update or len(batch['offers'])!=1 or simulation):
        raise ValueError('One correction required')
    rows=[]
    errors=[]
    positions={}
    now=datetime.now(TZ)
    c=load(ROOT/'config/portal-config.json')['criteria']
    for pos,row in enumerate(batch['offers'],1):
        error=next(record.iter_errors(row),None)
        if error:
            if update: raise error
            errors.append([pos,error.json_path,error.validator])
            continue
        u=canon(row['url'])
        reason=None
        if not u: reason='Invalid URL'
        elif not simulation and (urlsplit(u).hostname in ('example.org','example.com','example.net') or row['title'].startswith('PRZYKŁAD') or row['source'].strip().upper()=='TEST'):
            reason='Sample offer'
        elif row['last_verified']>now.date().isoformat(): reason='Future date'
        if reason:
            if update: raise ValueError(reason)
            errors.append([pos,reason])
            continue
        row=dict(row,id='GPT-'+str(uuid.uuid4()))
        positions[row['id']]=pos
        rows.append(row)
    if not update:
        invalid=len(errors)
        out,report=merge(base,{'offers':rows},c,now,
            on_reject=lambda row:errors.append([positions[row['id']],'Outside criteria']))
        report['rejected']+=invalid
        report.update(received=len(batch['offers']),import_id='IMP-'+str(uuid.uuid4()),
                      imported_at=now.isoformat(),source='external')
        if report['new']:
            for row in out['offers'][len(base['offers']):]:
                row['import_id']=report['import_id']
            out['last_import']={k:v for k,v in report.items() if k!='conflicts'}
        report['errors']=sorted(errors)
        return out,report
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
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('batch');p.add_argument('--update');p.add_argument('--apply',action='store_true');p.add_argument('--simulate',action='store_true');a=p.parse_args()
    if a.simulate and a.apply:p.error('Simulation cannot write')
    path=ROOT/'data/DOM-oferty.json';base=load(path)
    out,report=ingest(base,load(a.batch),a.update,simulation=a.simulate);print(report)
    if a.apply and out!=base:
        if load(path)!=base:raise ValueError('Base changed')
        save(path,out)
