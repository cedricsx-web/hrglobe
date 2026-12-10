import fs from 'fs'; import {createRequire} from 'module'; const require=createRequire(import.meta.url);
const topo=require('topojson-client');
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const nm=g=>g.properties.name;
const pair=(A,B)=>(a,b)=>(nm(a)===A&&nm(b)===B)||(nm(a)===B&&nm(b)===A);
const out=[];
const loc=topo.mesh(w,w.objects.countries,pair('India','Pakistan'));
for(const l of loc.coordinates){ const seg=l.filter(p=>p[1]>32.5); if(seg.length>1) out.push({kind:'loc',coords:seg}); }
// India–China and Pakistan–China lines inside Jammu and Kashmir (lng 73-80.5, lat>32.3)
for(const [a,b] of [['India','China'],['Pakistan','China']]){
  const m=topo.mesh(w,w.objects.countries,pair(a,b));
  for(const l of m.coordinates){ let cur=[]; for(const p of l){ if(p[0]<80.3&&p[1]>32.3){cur.push(p)} else { if(cur.length>1) out.push({kind:'jk',coords:cur}); cur=[]; } } if(cur.length>1) out.push({kind:'jk',coords:cur}); }
}
const sd=topo.mesh(w,w.objects.countries,pair('Sudan','S. Sudan'));
for(const l of sd.coordinates) out.push({kind:'sd',coords:l});
// Siachen edges
const si=topo.mesh(w,w.objects.countries,(a,b)=>a!==b&&(nm(a)==='Siachen Glacier'||nm(b)==='Siachen Glacier'));
for(const l of si.coordinates) out.push({kind:'jk',coords:l});
const r=p=>[+p[0].toFixed(3),+p[1].toFixed(3)];
const res=out.map(o=>({kind:o.kind,coords:o.coords.map(r)}));
console.log(res.map(o=>o.kind+':'+o.coords.length).join(' '));
fs.writeFileSync('lines.json',JSON.stringify(res));
