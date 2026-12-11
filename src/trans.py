import json, re
D=json.load(open('/home/user/uhri/all_cycles.json'))
SUP='277ced3b-743d-465c-ae4a-135b32a7fe85'
STOP=set('the a an of to and in its for on with all by as at be that this from or into including any such their it is are which other ensure take continue further consider measures necessary steps state country national'.split())
def toks(t):
    t=re.sub(r'^\s*[\d.]+\s*','',t); t=re.sub(r'\s*(\([^()]*\)\s*)+[;.]?\s*$','',t).lower(); t=re.sub(r'[^a-z\s-]',' ',t)
    return frozenset(w[:6] for w in t.split() if len(w)>2 and w not in STOP)
israt=lambda t: re.search(r'\b(ratif|accede|accession)',t,re.I) is not None
def jac(a,b):
    i=len(a&b); return i/((len(a)+len(b)-i) or 1)
names={l.split('\t')[1].rstrip('\n'):l.split('\t')[0] for l in open('/home/user/work/names.tsv')}; names['Czechia']='CZE'
out={}
for name,cs in D.items():
    iso=names.get(name)
    if not iso: continue
    cyc=[]
    for k in range(4):
        L=cs[k]
        if not L: cyc.append(None); continue
        sup=[r for r in L if SUP in r['p']]
        cyc.append(dict(date=max(r['d'] for r in L)[:10],n=len(L),s=len(sup),sup=[(toks(r['t']),israt(r['t'])) for r in sup],all=[toks(r['t']) for r in L]))
    rows=[]
    for k in range(4):
        c=cyc[k]
        if not c: continue
        row=dict(c=k+1,date=c['date'],n=c['n'],s=c['s'])
        nxt=next((cyc[j] for j in range(k+1,4) if cyc[j]),None)
        nk=next((j+1 for j in range(k+1,4) if cyc[j]),None)
        if nxt and c['s']:
            rep=sum(1 for t,r in c['sup'] if any(jac(t,q)>=(0.7 if r else 0.5) for q in nxt['all']))
            row.update(rep=rep,next=nk)
        rows.append(row)
    out[iso]=rows
json.dump(out,open('/home/user/work/cycles.json','w'),separators=(',',':'))
print(len(out), out['AUT'], out['ITA'][-2:], sep='\n')
import statistics
for k in (1,2,3):
    v=[r['rep']/r['s'] for rows in out.values() for r in rows if r['c']==k and 'rep' in r and r['s']>=10]
    print(k,len(v),round(statistics.median(v),3))
