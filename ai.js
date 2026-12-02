'use strict';
function chooseAI(c,s){const alive=s.party.filter(p=>p.hp>0), dead=s.party.filter(p=>p.hp<=0), low=[...alive].sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]; const can=k=>c.skills.includes(k)&&c.mp>=SK[k].mp; const act=(k,t=null)=>({k,t}); const save=c.tactic===3, offense=c.tactic===0, safe=c.tactic===2;
 if(c.id==='miria'){
  if(dead.length&&can('revive')&&(!offense||alive.length===1))return act('revive',dead[0].id);
  const threshold=offense?.28:safe?.67:.5;
  if(alive.filter(p=>p.hp/p.maxHp<threshold).length>=2&&can('areaheal'))return act('areaheal');
  if(low&&low.hp/low.maxHp<threshold&&can('heal'))return act('heal',low.id);
  if(s.boss.charged&&!offense&&can('barrier'))return act('barrier');
  const cursed=alive.find(p=>p.curse>0||p.frozen>0);if(cursed&&!offense&&can('purify'))return act('purify',cursed.id);
  if(!save&&(!safe||c.mp>=30)&&can('holy')&&(s.known['光']??1)>.25)return act('holy');
  return act(save?'attack':safe?'guard':'attack');
 }
 if(c.id==='ceres'){
  if(s.boss.charged&&safe)return act('guard');
  if(!s.analyzed&&!offense&&!save&&can('analyze')&&s.turn===1)return act('analyze');
  if(!offense&&!save&&s.boss.weaken===0&&s.boss.hp>500&&can('weaken')&&s.turn<=3)return act('weaken');
  if(!save&&offense&&can('meteor'))return act('meteor');
  if(!save||c.mp>50){const elems=['fire','ice','thunder'].filter(can);if(elems.length){const known=elems.filter(k=>s.known[SK[k].element]!=null);const unknown=elems.filter(k=>s.known[SK[k].element]==null);const best=known.sort((a,b)=>s.known[SK[b].element]-s.known[SK[a].element])[0];return act(best&&s.known[SK[best].element]>1?best:unknown[0]||best||elems[0]);}}
  return act('attack');
 }
 if(s.boss.charged&&safe)return act('guard');
 if(!offense&&low&&low.id!==c.id&&low.hp/low.maxHp<.3&&can('cover'))return act('cover',low.id);
 if(!save&&offense&&can('azure'))return act('azure');if(!save&&can('strong'))return act('strong');return act('attack');
}
