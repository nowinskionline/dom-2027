import sys,json,unittest
from datetime import datetime,timezone
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from dom_daily import merge
ROOT=Path(__file__).resolve().parents[1]
class Tests(unittest.TestCase):
 def test_limits(self):
  from dom_daily import validate
  row=json.loads((ROOT/"tests/testowe-dane.json").read_text())["offers"][0]
  c=json.loads((ROOT/"config/portal-config.json").read_text())["criteria"]
  for area,price,rooms,expected in [(90,1800000,4,"active"),(90,1800001,4,"reject"),(99.99,1750000,3,"reject"),(100,2000000,3,"active"),(120,2200001,4,"reject")]:
   self.assertEqual(validate(dict(row,area_m2=area,price_pln=price,rooms=rooms),c),expected)
 def test_append(self):
  data=json.loads((ROOT/"tests/testowe-dane.json").read_text())
  c=json.loads((ROOT/"config/portal-config.json").read_text())["criteria"]
  rows=[{**o,"id":o["id"].replace("TEST","DOM")} for o in data["offers"]]
  base={"offers":[rows[0]],"updated_at":"old"}
  choices=json.loads(json.dumps(data["choices"])); before=json.dumps(choices,sort_keys=True)
  result,r=merge(base,{"offers":rows},c,datetime.now(timezone.utc))
  self.assertEqual(r["known"],1);self.assertEqual(r["rejected"],1);self.assertEqual(r["new"],3)
  self.assertEqual(result["offers"][0],base["offers"][0]);self.assertEqual(len(base["offers"]),1)
  again,r=merge(result,{"offers":rows},c,datetime.now(timezone.utc))
  self.assertEqual(again,result);self.assertEqual(r["new"],0)
  self.assertEqual(json.dumps(choices,sort_keys=True),before)
  with self.assertRaises(ValueError): merge(base,data,c,datetime.now(timezone.utc))
if __name__=="__main__":unittest.main()
