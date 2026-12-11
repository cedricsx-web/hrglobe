import json, re, sys, urllib.request, concurrent.futures as cf, time
BASE='https://uhri.ohchr.org'
UP='b2b5b669-1405-419d-8603-7826b15d69e1'; SUP='277ced3b-743d-465c-ae4a-135b32a7fe85'
CYC=['2cb5408d-cd88-49c7-9cdf-a22cd3aac537','d8b676e9-6a57-4c4c-a68d-e18ebe690d6e','ba74bb92-48ea-4f60-9830-31285065b54e','383cfb98-a815-4f8e-870d-02ab529fd824']
S0=dict(affectedPersons=[],countries=[],displayLastCycleOfMechanism=False,displayOnlyDocumentsToDownload=False,displayOnlyObservations=False,displayOnlyRecommendations=False,documentCodes=[],documentTypes=[],fromDate=None,mechanisms=[],regions=[],sdgs=[],searchText="",themes=[],toDate=None,uprCycles=[],uprPositions=[],uprRegions=[],uprSessions=[],uprStates=[])
def post(cfg):
    for a in range(4):
        try:
            req=urllib.request.Request(BASE+'/api/uhri/api/search/mechanism_result?culture=en',data=json.dumps({**S0,**cfg}).encode(),headers={'content-type':'application/json'})
            return json.load(urllib.request.urlopen(req,timeout=60))
        except Exception as e:
            err=e; time.sleep(2+a*3)
    raise err
def recs(cid,cy):
    out=[];off=0
    while True:
        L=post(dict(countries=[cid],mechanisms=[UP],uprCycles=[CYC[cy]],mechanismId=UP,currentRecoDisplayed=off)).get('listOfRecommendations') or []
        out+= [dict(t=r['text'],p=r.get('uprPositionIds') or [],d=r['publicationDate']) for r in L]
        if len(L)<40 or off>4000: break
        off+=40
    return out
h=urllib.request.urlopen(BASE+'/en/search-human-rights-recommendations',timeout=60).read().decode()
u=h.replace('\\\\\\"','"').replace('\\"','"')
m=re.search(r'"countries":\[(\{"id":"[^\]]*?)\]',u); C=json.loads('['+m.group(1)+']')
print(len(C),'countries',file=sys.stderr)
def one(c):
    return c['text'],[recs(c['id'],k) for k in range(4)]
res={}
with cf.ThreadPoolExecutor(8) as ex:
    for n,(name,cs) in enumerate(ex.map(one,C)):
        res[name]=cs
        if n%20==0: print(n,file=sys.stderr)
json.dump(res,open('/home/user/uhri/all_cycles.json','w'))
print('done',sum(len(x) for v in res.values() for x in v))
