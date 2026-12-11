import fs from 'fs'; import {createRequire} from 'module'; const require=createRequire(import.meta.url);
const CI=require('i18n-iso-countries');
const rat={}, names={}, iso2={};
for(const l of fs.readFileSync('/home/user/work/rat.txt','utf8').trim().split('\n')){const [k,...v]=l.split(' '); rat[k]=v;}
for(const l of fs.readFileSync('/home/user/work/names.tsv','utf8').trim().split('\n')){const [k,n]=l.split('\t'); names[k]=n; iso2[k]=CI.alpha3ToAlpha2(k)||null;}
const upr=fs.existsSync('/home/user/work/upr.json')?JSON.parse(fs.readFileSync('/home/user/work/upr.json','utf8')):{};
const meta={ratDate:'10 December 2026', uprDate:'10 December 2026', iso2};
let h=fs.readFileSync('template.html','utf8');
const J=o=>JSON.stringify(o).replace(/</g,'\\u003c');
h=h.replace('/*__GLOBE_LIB__*/',()=>fs.readFileSync('node_modules/globe.gl/dist/globe.gl.min.js','utf8'))
 .replace('__WORLD__',()=>fs.readFileSync('world.json','utf8')).replace('__RAT__',()=>J(rat)).replace('__NAMES__',()=>J(names))
 .replace('__UPR__',()=>J(upr)).replace('__META__',()=>J(meta)).replace('__IMP__',()=>fs.existsSync('/home/user/work/imp.json')?fs.readFileSync('/home/user/work/imp.json','utf8'):'{}').replace('__LINES__',()=>fs.readFileSync('lines.json','utf8'))
 .replace('__TEX__',()=>fs.readFileSync('texture.jpg').toString('base64')).replace('__TEX_LO__',()=>fs.readFileSync('texture_lo.jpg').toString('base64'));
fs.mkdirSync('/mnt/project-files/human-rights-globe',{recursive:true});
fs.writeFileSync('/home/user/hr/index.html',h); console.log((h.length/1e6).toFixed(2)+'MB', Object.keys(upr).length,'upr');
