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
class UrlImport(unittest.TestCase):
 def setUp(self):
  self.batch=load(ROOT/'contracts/oferty-import.json')
  self.old=dict(self.batch['offers'][0],title='Test',url='https://test.invalid/offer?id=1')
  self.new=dict(self.old,url='https://test.invalid/offer?id=2')
  self.base={'offers':[dict(self.old,id='A',additional_urls=['https://test.invalid/alias'])]}
 def run_batch(self,*rows):
  return ingest(self.base,dict(self.batch,offers=list(rows)))
 def test_known(self):
  for url in (self.old['url'],self.old['url']+'&utm_source=test','https://test.invalid/alias'):
   out,rep=self.run_batch(dict(self.old,url=url,price_pln=1500000))
   self.assertEqual((out,rep['known']),(self.base,1))
 def test_new_same_details(self):
  out,rep=self.run_batch(self.new)
  self.assertEqual((len(out['offers']),rep['new']),(2,1))
 def test_known_and_new(self):
  out,rep=self.run_batch(self.old,self.new,dict(self.new))
  self.assertEqual((rep['known'],rep['new'],len(out['offers'])),(2,1,2))
 def test_raw_link_rejects_batch(self):
  with self.assertRaises(ValidationError):self.run_batch(self.new,self.old['url'])
  self.assertEqual(len(self.base['offers']),1)

if __name__=='__main__':unittest.main()
