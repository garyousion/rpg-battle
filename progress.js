'use strict';
const Progress=(()=>{const $=id=>document.getElementById(id),key='souten-records-v3',config='souten-difficulty-v3';
const levels={easy:{label:'EASY',maxHp:900,atk:80,def:65,mat:75,mdef:50,maxMp:300},normal:{label:'NORMAL'},hard:{label:'HARD',maxHp:1650,atk:118,def:92,mat:109,mdef:75,maxMp:360},nightmare:{label:'NIGHTMARE',maxHp:2100,atk:128,def:100,mat:118,mdef:80,maxMp:420}};
let records={},start=0,mode='',valid=true;try{records=JSON.parse(localStorage.getItem(key)||'{}')||{};let d=localStorage.getItem(config);if(levels[d])$('difficulty').value=d;}catch(e){}
const level=()=>$('difficulty').value;function boss(){let {label,...over}=levels[level()];return {...BOSS,...over,difficulty:level(),phase:1};}
function reset(){start=0;valid=true;mode='';try{localStorage.setItem(config,level());}catch(e){}}
function currentMode(){return $('speed').value+($('cutins').checked?'c':'n');}
function begin(){if(!start){start=performance.now();mode=currentMode();}else if(mode!==currentMode())valid=false;}
function changed(){if(start)valid=false;}
$('speed').addEventListener('change',changed);$('cutins').addEventListener('change',changed);
function finish(won,turn){if(!won||!start)return '';const seconds=(performance.now()-start)/1000,d=level(),r=records[d]||(records[d]={});r.turns=Math.min(r.turns??Infinity,turn);let newBest=false;if(valid&&mode===currentMode()){r.times=r.times||{};newBest=seconds<(r.times[mode]??Infinity);if(newBest)r.times[mode]=seconds;}try{localStorage.setItem(key,JSON.stringify(records));}catch(e){}return `${turn}ターン / ${seconds.toFixed(1)}秒${newBest?' · NEW RECORD!':''}${valid?'':' · 時間記録対象外'}`;}
function show(){const root=$('recordlist');root.replaceChildren();for(const [id,l] of Object.entries(levels)){const r=records[id]||{},div=document.createElement('section');div.className='recordrow';const h=document.createElement('strong');h.textContent=l.label+'　最少 '+(r.turns??'—')+' ターン';div.append(h);for(const [n,label] of [['1','通常'],['2','2倍速'],['0','即時']]){const t=document.createElement('div');const fmt=v=>Number.isFinite(v)?v.toFixed(1)+'秒':'—';t.textContent=label+'　演出あり '+fmt(r.times?.[n+'c'])+' / なし '+fmt(r.times?.[n+'n']);div.append(t);}root.append(div);}$('recorddialog').showModal();}
$('records').onclick=show;$('closerecords').onclick=()=>$('recorddialog').close();return {boss,reset,begin,finish,levels,level};})();
