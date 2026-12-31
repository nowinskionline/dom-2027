"""DOM v2: append-only import, no network/AI, dry-run by default."""
import argparse, copy, json, os
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
TZ=ZoneInfo("Europe/Warsaw")
ROOT=Path(__file__).resolve().parents[1]
FIELDS=("id","title","url","district","area_m2","price_pln","rooms","floor","elevator","market","street","building_number","address","summary","source","first_seen","last_verified","status","additional_urls")
def load(p): return json.loads(Path(p).read_text(encoding="utf-8"))
def save(p,obj):
    p=Path(p); t=p.with_suffix(".tmp"); t.write_text(json.dumps(obj,ensure_ascii=False,separators=(",",":"),allow_nan=False),encoding="utf-8"); os.replace(t,p)
def canon(s):
    if not isinstance(s,str): return None
    try:
        p=urlsplit(s)
        if p.scheme not in ("http","https") or not p.hostname or p.username or p.password: return None
        q=[(k,v) for k,v in parse_qsl(p.query) if not k.lower().startswith("utm_") and k.lower() not in ("fbclid","gclid")]
        return urlunsplit((p.scheme,p.netloc.lower(),p.path.rstrip("/"),urlencode(sorted(q)),""))
    except ValueError: return None
def urls(o): return {x for x in (canon(s) for s in [o.get("url"),*(o.get("additional_urls") or [])]) if x}
def num(v): return type(v) in (float,int)
def validate(o,c):
    if o.get("district") and o["district"].casefold() not in {d.casefold() for d in c["districts"]}: return "reject"
    if num(o.get("area_m2")) and o["area_m2"]<c["min_area_m2"]: return "reject"
    if num(o.get("price_pln")) and not 0<o["price_pln"]<=c["max_price_pln"]: return "reject"
    area=o.get("area_m2")
    if num(area) and num(o.get("price_pln")) and o["price_pln"]>round(area*c["max_price_per_m2"],6): return "reject"
    if num(o.get("rooms")) and o["rooms"]<c["min_rooms"]:
        if o["rooms"]!=3 or (num(area) and area<c["three_rooms_from_m2"]): return "reject"
    if any(o.get(k) is None or o.get(k)=="" for k in ("title","district","area_m2","price_pln","rooms","floor","elevator","market")) or not canon(o.get("url")): return "unverified"
    if not all(num(o.get(k)) for k in ("area_m2","price_pln","rooms","floor")): return "unverified"
    return "active" if o.get("status")=="active" else "unverified"
def merge(base,dot,c,now,on_reject=None):
    if base.get("test_only") or dot.get("test_only"): raise ValueError("Test data cannot be imported")
    out=copy.deepcopy(base); rows=out["offers"]; ids={r["id"] for r in rows}
    if len(ids)!=len(rows): raise ValueError("Duplicate existing ID")
    known={u for r in rows for u in urls(r)}
    rep={"new":0,"known":0,"rejected":0,"review":0,"conflicts":[]}
    seen=set()
    for b in dot["offers"]:
        i=b.get("id")
        if not isinstance(i,str) or not i or i.startswith("TEST-"): rep["conflicts"].append([i,"invalid ID"]);continue
        if i in seen: rep["conflicts"].append([i,"duplicate input ID"]);continue
        seen.add(i)
        if i in ids or urls(b)&known: rep["known"]+=1;continue
        st=validate(b,c)
        if st=="reject":
            if on_reject: on_reject(b)
            rep["rejected"]+=1;continue
        r={k:copy.deepcopy(b[k]) for k in FIELDS if k in b}
        r["added_on"]=b.get("added_on") or now.date().isoformat()
        r["status"]=st
        if num(r.get("price_pln")) and num(r.get("area_m2")) and r["area_m2"]>0:r["price_per_m2"]=round(r["price_pln"]/r["area_m2"],2)
        if st=="unverified":rep["review"]+=1
        rows.append(r);ids.add(i);known.update(urls(r));rep["new"]+=1
    if rep["new"]:out["updated_at"]=now.isoformat()
    return out,rep
def main():
    p=argparse.ArgumentParser();p.add_argument("--base",default="data/DOM-oferty.json");p.add_argument("--dot",default="mieszkania.json");p.add_argument("--apply",action="store_true");a=p.parse_args()
    base=load(a.base);dot=load(a.dot);now=datetime.now(TZ);stamp=datetime.fromisoformat(dot["updated_at"].replace("Z","+00:00"))
    if stamp.astimezone(TZ).date()!=now.date():raise ValueError("No current DOT export")
    out,report=merge(base,dot,load(ROOT/"config/portal-config.json")["criteria"],now)
    if a.apply and out!=base:
        if load(a.base)!=base:raise ValueError("Base changed")
        save(a.base,out)
    print(json.dumps(report,ensure_ascii=False))
if __name__=="__main__":main()
