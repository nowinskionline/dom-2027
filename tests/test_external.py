import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from external import ingest,load,ROOT
from jsonschema import ValidationError
class Import(unittest.TestCase):
 def test_contract(self):
  b=load(ROOT/'contracts/oferty-import.json');d={'offers':[]}
  with self.assertRaises(ValueError):ingest(d,b)
  r=b['offers'][0];r.update(title='Test',url='https://test.invalid/1')
  a,_=ingest(d,b);i=a['offers'][0]['id']
  self.assertEqual(ingest(a,b)[0],a)
  r['price_pln']=1700000
  z,_=ingest(a,b,i);self.assertEqual(z['offers'][0]['id'],i)
  self.assertEqual(z['offers'][0]['corrections'][0]['before']['price_pln'],1850000)
  self.assertEqual(ingest(z,b,i)[0],z)
  r['status']='active'
  with self.assertRaises(ValidationError):ingest(z,b)
if __name__=='__main__':unittest.main()
