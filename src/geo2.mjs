import fs from 'fs'; import {createRequire} from 'module'; const require=createRequire(import.meta.url);
const CI=require('i18n-iso-countries'); const d3=await import('d3-geo');
const w=JSON.parse(fs.readFileSync('dppa_world.json','utf8'));
const OV={'Bolivia':'BOL','Brunei':'BRN','DR Congo':'COD','Congo':'COG','Iran':'IRN','Laos':'LAO','Micronesia':'FSM','Moldova':'MDA','North Korea':'PRK','South Korea':'KOR','Palestine':'PSE','Russia':'RUS','Syria':'SYR','Tanzania':'TZA','Turkey':'TUR','United Kingdom':'GBR','United States of America':'USA','Venezuela':'VEN','Vietnam':'VNM','Vatican':'VAT','Cook Islands (New Zealand)':'COK','Niue (New Zealand)':'NIU',"Côte d'Ivoire":'CIV','Czechia':'CZE','Eswatini':'SWZ','Cabo Verde':'CPV','North Macedonia':'MKD','São Tomé and Príncipe':'STP','Timor-Leste':'TLS'};
const rat=new Set(fs.readFileSync('/home/user/work/rat.txt','utf8').trim().split('\n').map(l=>l.split(' ')[0]));
const got=new Set();
for(const f of w.features){ const p=f.properties, n=p.name;
  let iso = OV[n] || (/\(.*\)$/.test(n)||['Antarctica','Western Sahara','Crimea','Golan','Siachen Glacier'].includes(n) ? null : CI.getAlpha3Code(n,'en'));
  if(iso && !rat.has(iso)) { console.log('no data for',n,iso); iso=null; }
  p.iso=iso||null; if(iso) got.add(iso);
  if(p.defOwner){ p.owner=p.defOwner; p.iso=OV[p.defOwner]||CI.getAlpha3Code(p.defOwner,'en'); }
  if(p.defDisputed||n==='Siachen Glacier') p.disputed=true;
  if(n==='Western Sahara') p.nsgt=true;
  const m=/^(.*) \((.*)\)$/.exec(n); if(m && !OV[n] && n!=='Falkland Islands (Malvinas) (UK)') { p.territoryOf=m[2]; }
  if(n==='Falkland Islands (Malvinas) (UK)') { p.territoryOf='UK'; p.nsgt=true; }
  const g=f.geometry; const polys=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
  let ba=0; for(const q of polys){const a=d3.geoArea({type:'Polygon',coordinates:q}); if(a<2*Math.PI&&a>ba) ba=a;}
  p.small = !!p.iso && !p.owner && ba<1.5e-4;
  delete p.id; delete p.defDisputed; delete p.defOwner;
}
const NSGT=new Set(['Anguilla (UK)','Bermuda (UK)','British Virgin Islands (UK)','Cayman Islands (UK)','Montserrat (UK)','Saint Helena (UK)','Turks and Caicos Islands (UK)','U.S. Virgin Islands (USA)','American Samoa (USA)','French Polynesia (France)','Guam (USA)','New Caledonia (France)','Pitcairn Islands (UK)']);
for(const f of w.features) if(NSGT.has(f.properties.name)) f.properties.nsgt=true;
console.log('missing states:',[...rat].filter(i=>!got.has(i)).join(' '));
fs.writeFileSync('world.json',JSON.stringify(w));
