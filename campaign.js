'use strict';
// UI and episode progression are separate from the battle engine and the v0.5 save format.
window.Campaign=(()=>{
 const $=id=>document.getElementById(id), key='astral-campaign-v1';
 const episodes=[{id:'souten',name:'蒼天の戦記',stages:[
  {id:'slime',place:'深緑の森',hint:'自己再生する魔法生物'},
  {id:'golem',place:'忘れられた遺跡',hint:'重装甲の魔導兵器'},
  {id:'phoenix',place:'紅蓮の火山',hint:'一度だけ復活する霊鳥'},
  {id:'queen',place:'永久凍土の宮殿',hint:'凍結を操る氷の支配者'},
  {id:'knight',place:'堕天の古城',hint:'結界を破る魔剣士'},
  {id:'dragon',place:'終焉の聖域',hint:'覚醒する漆黒の魔竜'}
 ]}];
 const stages=episodes[0].stages, difficulties=Object.keys(Progress.levels);
 const fresh=()=>({version:1,episode:'souten',started:false,clears:[],difficulty:'normal'});
 let data=fresh(),saved=true,readError=false,screen='title',battleKind=null,stageIndex=null;
 // The battle engine initialized using the existing free-battle preferences before this module loads.
 let free={enemy:$('enemyselect').value,difficulty:$('difficulty').value,mode:$('gamemode').value};
 const valid=d=>!!(d&&d.version===1&&d.episode==='souten'&&typeof d.started==='boolean'&&difficulties.includes(d.difficulty)&&Array.isArray(d.clears)&&d.clears.length<=stages.length&&(d.started||d.clears.length===0)&&d.clears.every((c,i)=>c&&c.id===stages[i].id&&difficulties.includes(c.difficulty)&&Number.isSafeInteger(c.turns)&&c.turns>0));
 try{const raw=localStorage.getItem(key);if(raw){const v=JSON.parse(raw);if(valid(v))data=v;else{saved=false;readError=true;}}}catch(e){saved=false;readError=true;}
 function save(){try{localStorage.setItem(key,JSON.stringify(data));saved=true;readError=false;}catch(e){saved=false;}return saved;}
 function inBattle(){return screen==='battle'&&battleKind==='campaign';}
 function isolated(){return !(screen==='battle'&&battleKind==='free');}
 function display(next){screen=next;$('hub').hidden=next==='battle';$('battlepage').hidden=next!=='battle';for(const name of ['title','work','stage'])$(name+'page').hidden=next!==name;GameAudio.setScene(next==='battle');window.scrollTo(0,0);render();}
 function saveText(){return (data.started?`蒼天の戦記：${data.clears.length}/6 クリア`:'本編は未開始')+` · 育成 Lv.${Growth.level()}`+(saved&&Growth.saved()?'':' · 保存状態を確認してください');}
 function render(){const busy=!!s?.busy;$('battleback').disabled=busy;$('battlesettings').disabled=busy;
  $('continuegame').disabled=!data.started;$('titlesave').textContent=saveText();$('optionssave').textContent=saveText();$('campaignimport').disabled=screen==='battle';
  $('battlecontext').textContent=inBattle()?`本編 · STAGE ${String(stageIndex+1).padStart(2,'0')} ${stages[stageIndex].place}`:'フリーバトル';
  if(screen==='stage')drawStages();
 }
 function drawStages(){const count=data.clears.length;$('stagecount').textContent=`${count} / ${stages.length}`;$('stagebar').style.width=`${count/stages.length*100}%`;$('campaignlevel').value=data.difficulty;
  $('campaignnotice').textContent=readError?'保存データを読み込めませんでした。バックアップを確認してください。':!saved?'本編の保存に失敗しました。設定からバックアップしてください。':count===stages.length?'全6ステージ制覇！ クリア済みの戦場にも再挑戦できます。':'本編の進行は自動保存されます。';
  const g=Growth.snapshot();$('stagegrowth').textContent=`共通 Lv.${Growth.level()} · EXP ${g.exp} · ${g.gold} G${Growth.saved()?'':' · 育成データ保存失敗'}`;
  const root=$('stagelist');root.replaceChildren();stages.forEach((st,i)=>{const done=i<count,unlocked=i<=count,button=document.createElement('button');button.type='button';button.className='stagecard'+(done?' cleared':unlocked?' available':' locked');button.disabled=!unlocked;button.dataset.stage=st.id;
   const img=document.createElement('img');img.src=ENEMIES[st.id].image;img.alt='';const info=document.createElement('div'),small=document.createElement('small'),title=document.createElement('strong'),desc=document.createElement('span'),status=document.createElement('span');small.textContent=`STAGE ${String(i+1).padStart(2,'0')}`;title.textContent=st.place;desc.textContent=ENEMIES[st.id].name+' · '+st.hint;status.className='stagestatus';status.textContent=done?`CLEAR · ${Progress.levels[data.clears[i].difficulty].label} / ${data.clears[i].turns}T`:unlocked?'挑戦可能':'未解放';info.append(small,title,desc,status);button.append(img,info);button.onclick=()=>enterBattle(i);root.append(button);});
 }
 function captureFree(){free={enemy:$('enemyselect').value,difficulty:$('difficulty').value,mode:$('gamemode').value};}
 function prepareCampaign(i){Growth.setMode('growth');$('enemyselect').value=stages[i].id;$('difficulty').value=data.difficulty;init();}
 function stagesPage(){battleKind=null;stageIndex=null;display('stage');prepareCampaign(Math.min(data.clears.length,stages.length-1));}
 function enterBattle(i){if(!data.started||i<0||i>=stages.length||i>data.clears.length||s.busy)return;stageIndex=i;battleKind='campaign';display('battle');prepareCampaign(i);}
 function enterFree(){if(s.busy)return;stageIndex=null;battleKind='free';display('battle');Growth.setMode(free.mode);$('enemyselect').value=free.enemy;$('difficulty').value=free.difficulty;init();}
 function title(){if(s.busy)return;GameAudio.setScene(false);battleKind=null;stageIndex=null;display('title');}
 function leaveBattle(){if(screen!=='battle'||s.busy)return;if(!s.ended&&(s.turn>1||Object.keys(selected).length||targetSkill)&&!confirm('戦闘を中断して戻りますか？ この戦闘の途中経過は保存されません。'))return;if(battleKind==='free'){captureFree();title();}else stagesPage();}
 function victory(b,turn){if(!inBattle()||stages[stageIndex]?.id!==b.id||!data.started)return '';if(stageIndex===data.clears.length){data.clears.push({id:b.id,difficulty:b.difficulty,turns:turn});save();return (stageIndex===stages.length-1?'全6ステージ制覇！':'STAGE CLEAR！ 次のステージが解放された。')+(saved?' · 自動保存':' · 保存失敗');}return 'クリア済みステージの再勝利';}
 $('newgame').onclick=()=>display('work');$('continuegame').onclick=()=>{if(data.started)stagesPage();};$('freegame').onclick=enterFree;
 $('enterwork').onclick=()=>{if(data.started&&!confirm('本編の攻略状況だけを初期化して、最初から始めますか？ 育成・装備・フリーバトル戦績は残ります。'))return;if(readError&&!confirm('既存の本編セーブが読み込めません。新しい攻略データで上書きしますか？'))return;data={...fresh(),started:true};save();stagesPage();};
 document.querySelectorAll('[data-home]').forEach(b=>b.onclick=title);$('battleback').onclick=leaveBattle;
 $('campaignlevel').onchange=()=>{if(difficulties.includes($('campaignlevel').value)){data.difficulty=$('campaignlevel').value;save();drawStages();}};
 $('stageshop').onclick=()=>{if(s.busy)return;prepareCampaign(Math.min(data.clears.length,stages.length-1));Growth.show();};
 $('growthdialog').addEventListener('close',render);
 // Reuse the exact same audio controls rather than duplicating settings and event handlers.
 const controls=$('soundcontrols'),anchor=$('battlesettings');
 function options(){if(s.busy)return;$('optionsmount').append(controls);$('backupstatus').textContent='';$('campaignbackup').value='';render();$('optionsdialog').showModal();}
 $('titlesettings').onclick=options;$('stagesettings').onclick=options;$('battlesettings').onclick=options;$('optionsclose').onclick=()=>$('optionsdialog').close();
 $('optionsdialog').addEventListener('close',()=>{anchor.before(controls);});
 $('campaignexport').onclick=()=>{$('campaignbackup').value=JSON.stringify({format:'astral-backup-v1',campaign:data,growth:Growth.snapshot()});$('campaignbackup').select();$('backupstatus').textContent='書き出しました。文字列をコピーして安全な場所に保存してください。';};
 $('campaignimport').onclick=()=>{if(screen==='battle'||s.busy)return;let b;try{b=JSON.parse($('campaignbackup').value);if(b.format!=='astral-backup-v1'||!valid(b.campaign)||!Growth.valid(b.growth))throw Error('format');}catch(e){$('backupstatus').textContent='バックアップ形式が正しくありません。現在のデータは変更していません。';return;}if(!confirm('本編の進行と育成データをバックアップで上書きしますか？'))return;data=JSON.parse(JSON.stringify(b.campaign));const a=save(),g=Growth.restore(b.growth);if(screen==='stage'){if(!data.started)title();else stagesPage();}render();$('backupstatus').textContent=a&&g?'復元しました。':'復元しましたが、端末保存に失敗しました。再度バックアップしてください。';};
 const mirror=()=>{$('huboffline').textContent=$('offline').textContent;};new MutationObserver(mirror).observe($('offline'),{childList:true,characterData:true,subtree:true});mirror();$('hubupdate').onclick=()=>$('update').click();
 GameAudio.setScene(false);display('title');
 return {inBattle,isolated,victory,leaveBattle,render};
})();
