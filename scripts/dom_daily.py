"""DOM 2027: deterministic incremental merge/verification queue; no network or AI.
Run on fresh Library copies; preview by default. Never writes DOT or other JSON.
"""
import argparse, copy, json, os, sys
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo
WARSAW = ZoneInfo("Europe/Warsaw")
REQUIRED = ("district","street","status","url","price_pln","area_m2","rooms","floor","elevator","market")
VOLATILE = ("price_pln","status")
STATIC = ("district","street","area_m2","rooms","floor","elevator","market","building_number","address")
OPTIONAL = ("parking_price_pln","monthly_fee_pln","bathrooms","second_bathroom_possible","total_floors","year_built","parking","balcony","terrace","garden","condition","image_url","floorplan_url","latitude","longitude","metro_m","tram_m","train_m","school_m","kindergarten_m","park_m","nearest_station")
DROP = {"score","rank","top30"}
def day(v):
    try:
        if len(v) == 10: return date.fromisoformat(v)
        t = datetime.fromisoformat(v.replace("Z","+00:00"))
        return t.astimezone(WARSAW).date() if t.tzinfo else t.date()
    except (ValueError,TypeError,AttributeError): return date.min
def missing(v): return v is None or v == ""
def field_day(o,k):
    src=(o.get("field_sources") or {}).get(k) or {}
    return day(src.get("date")) if isinstance(src,dict) and src.get("date") else day(o.get("last_verified"))
def urls(o): return {u for u in [o.get("url"),*(o.get("additional_urls") or [])] if isinstance(u,str) and u.startswith(("https://","http://"))}
def index(rows):
    result={r["id"]:r for r in rows}
    if len(result)!=len(rows) or not all(result): raise ValueError("Duplicate/empty ID")
    return result
def load(p): return json.loads(Path(p).read_text(encoding="utf-8"))
def merge(base,dot,today):
    out=copy.deepcopy(base); rows=index(out["offers"]); incoming=index(dot["offers"])
    report={"new":[],"changed":[],"conflicts":[]}
    url_index={}
    for i,r in rows.items():
        for u in urls(r): url_index.setdefault(u,set()).add(i)
    for i,b in incoming.items():
        a=rows.get(i)
        if a is None:
            matches=set().union(*(url_index.get(u,set()) for u in urls(b)))
            if matches or not urls(b):
                report["conflicts"].append([i,"new ID: duplicate or missing URL",sorted(matches)]); continue
            r={k:copy.deepcopy(v) for k,v in b.items() if k not in DROP}
            r["added_on"]=today.isoformat()
            if r.get("status")=="active" and any(missing(r.get(k)) for k in ("district","street","url","price_pln","area_m2")): r["status"]="unverified"
            rows[i]=r;out["offers"].append(r)
            for u in urls(r): url_index.setdefault(u,set()).add(i)
            report["new"].append(i);continue
        if not urls(a)&urls(b):
            if a.get("url")!=b.get("url"):report["conflicts"].append([i,"URL mismatch"])
            continue
        changed=[]
        for k in VOLATILE+STATIC+OPTIONAL:
            v=b.get(k)
            if missing(v) or v==a.get(k):continue
            bd=field_day(b,k);ad=field_day(a,k)
            if bd==date.min or bd<ad: continue
            if (not missing(a.get(k))) and (k in STATIC or k in OPTIONAL or bd==ad):
                report["conflicts"].append([i,k,a.get(k),v]);continue
            a[k]=copy.deepcopy(v);changed.append(k)
            src=(b.get("field_sources") or {}).get(k)
            if isinstance(src,dict): a.setdefault("field_sources",{})[k]=copy.deepcopy(src)
            else: a.setdefault("field_sources",{})[k]={"url":b["url"],"date":bd.isoformat()}
        for k in ("last_check_attempt","missing_check_attempt_at"):
            if day(b.get(k))>day(a.get(k)):
                a[k]=b[k];changed.append(k)
        for k in ("price_history","additional_urls"):
            old=a.get(k) or []; additions=[v for v in b.get(k) or [] if v not in old]
            if additions:a[k]=old+copy.deepcopy(additions);changed.append(k)
        if day(b.get("last_verified"))>day(a.get("last_verified")) and not any(c[0]==i for c in report["conflicts"]):
            a["last_verified"]=b["last_verified"];changed.append("last_verified")
        if changed:report["changed"].append([i,changed])
    return out,report
def queue(base,today,limit=10,exclude=()):
    due=[];counts={k:0 for k in REQUIRED};active=complete=0
    for o in base["offers"]:
        if o.get("status")!="active":continue
        active+=1; gaps=[k for k in REQUIRED if missing(o.get(k))]
        for k in gaps:counts[k]+=1
        complete+=not gaps
        if o["id"] in exclude:continue
        d=day(o.get("last_verified"));attempt=day(o.get("last_check_attempt"))
        price_due=max(d,attempt)<=today-timedelta(days=7)
        missing_attempt=max(day(o.get("missing_check_attempt_at")),attempt)
        # Existing documented verification of incomplete rows is the conservative baseline.
        if missing_attempt==date.min: missing_attempt=day(o.get("added_on") or o.get("first_seen") or o.get("last_verified"))
        gaps_due=bool(gaps) and missing_attempt<=today-timedelta(days=14)
        if price_due or gaps_due:due.append((min(max(d,attempt) if price_due else today,missing_attempt if gaps_due else today),o["id"],price_due,gaps if gaps_due else []))
    due.sort()
    return {"active":active,"complete":complete,"missing":counts,"due_count":len(due),"queue":[{"id":i,"price_status":p,"missing":g} for _,i,p,g in due[:limit]]}
def main():
    p=argparse.ArgumentParser();p.add_argument("--base",default="DOM-oferty.json");p.add_argument("--dot",default="mieszkania.json");p.add_argument("--apply",action="store_true");p.add_argument("--limit",type=int,default=10);p.add_argument("--queue-only",action="store_true");args=p.parse_args()
    base=load(args.base);today=datetime.now(WARSAW).date();index(base["offers"])
    if args.queue_only:print(json.dumps(queue(base,today,args.limit),ensure_ascii=False));return
    dot=load(args.dot)
    if day(dot.get("updated_at"))!=today:raise ValueError("No current DOT export; no merge")
    result,report=merge(base,dot,today)
    summary=queue(result,today,args.limit,set(report["new"])|{i for i,_ in report["changed"]})
    report["summary"]=summary
    if args.apply and result!=base:
        result["updated_at"]=datetime.now(WARSAW).isoformat()
        dest=Path(args.base)
        # Protect against concurrent changes to the local copy. Library version checks remain mandatory.
        if load(dest)!=base:raise ValueError("Base changed")
        temp=dest.with_suffix(".tmp");temp.write_text(json.dumps(result,ensure_ascii=False,separators=(",",":"),allow_nan=False),encoding="utf-8");os.replace(temp,dest)
    print(json.dumps(report,ensure_ascii=False))
if __name__=="__main__":main()
