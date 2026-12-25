// ===== Manual mode: a free table, the player moves everything =====
let M=null;
const MZ={quest:'Quest',questDeck:'Quest deck',edeck:'Encounter deck',edeck2:'Second encounter deck',ediscard:'Encounter discard',staging:'Staging area',active:'Active location',engaged:'Engaged',heroes:'Heroes',play:'Play area',hand:'Hand',deck:'Deck',discard:'Discard',hand2:'Hand (P2)',heroes2:'Heroes (P2)',play2:'Play area (P2)',engaged2:'Engaged (P2)',deck2:'Deck (P2)',discard2:'Discard (P2)',victory:'Victory display',setAside:'Set aside'};
const PZ=(b,p)=>p===2?b+'2':b,own=c=>c.o||1,base=k=>({hand2:'hand',deck2:'deck',discard2:'discard',heroes2:'heroes',play2:'play',engaged2:'engaged'}[k]||k);
const bothZ=b=>[...M.z[b],...(M.z[b+'2']||[])];
const PHD={Setup:'Prepare the table',Resource:'Gain resources, draw 1',Planning:'Play cards',Quest:'Commit characters',Travel:'Travel to a location',Encounter:'Engage enemies',Combat:'Shadows, defend, attack',Refresh:'Ready cards, threat +1'};
const PSTEP={Resource:['Action window'],Planning:['Action window'],Quest:['Action window','Commit characters','Reveal encounter cards','Quest resolution'],Travel:['Travel opportunity'],
  Encounter:['Optional engagement','Engagement checks'],Combat:['Deal shadow cards','Enemy attacks','Player attacks'],Refresh:['Action window']};
const mStepName=()=>{const st=PSTEP[M.phase];return st?st[Math.min(M.step||0,st.length-1)]:PHD[M.phase]||''};
const MPH=['Resource','Planning','Quest','Travel','Encounter','Combat','Refresh'];
const OUT=['hand','deck','discard','hand2','deck2','discard2','edeck','edeck2','ediscard','victory','setAside','questDeck']; // tokens are cleared when a card goes here
const mcd=c=>mdef(c.id,c.side||0);
const mN=c=>mcd(c).name;
const mk2=(id,side=0)=>({uid:UID++,id,side,exh:false,dmg:0,res:0,prog:0,mw:0,ma:0,md:0,mt:0,mh:0,att:[],shadow:[],down:false,com:false});
const mclean=c=>Object.assign(c,{exh:false,dmg:0,res:0,prog:0,mw:0,ma:0,md:0,mt:0,mh:0,com:false,down:false});
const isPlayerCard=c=>{const b=mcd(c).back;return b==='player'};
function mAll(){const out=[];for(const k in M.z)for(const c of M.z[k]){out.push(c);for(const a of c.att)out.push(a);for(const s of c.shadow)out.push(s)}return out}
const mFind=uid=>M&&mAll().find(c=>c.uid===+uid);
function mWhere(c){for(const k in M.z){if(M.z[k].includes(c))return{zone:k};for(const h of M.z[k]){if(h.att.includes(c))return{host:h,zone:k};if(h.shadow.includes(c))return{shadowOf:h,zone:k}}}return null}
function mDetach(c){const w=mWhere(c);if(!w)return;if(w.host)w.host.att=w.host.att.filter(x=>x!==c);else if(w.shadowOf)w.shadowOf.shadow=w.shadowOf.shadow.filter(x=>x!==c);else M.z[w.zone]=M.z[w.zone].filter(x=>x!==c);return w}
function mLog(m){M.log.push({m,r:M.round});if(M.log.length>300)M.log.shift()}
function mWP(c){return Math.max(0,(mcd(c).w||0)+c.mw)}
const mThr=c=>Math.max(0,(mcd(c).thr||0)+c.mt);
const mStagingThreat=()=>M.z.staging.filter(c=>!c.down).reduce((t,c)=>t+mThr(c),0);
const mCommitted=()=>[...bothZ('heroes'),...bothZ('play')].filter(c=>c.com).reduce((t,c)=>t+mWP(c),0);

// ---------- setup ----------
// ----- automatic setup -----
// The scenario files already place the cards the setup names (staging area, active location, set aside).
// This reads the first quest card's "Setup" text and does the usual steps that depend on the players:
// per-player cards, reveals, attachments, cards the players control and enemies engaged with them.
function mAutoSetup(){const q=M.z.quest[0];if(!q)return[];
  const T=(MC[q.id]||[]).map(f=>f.text||'').join(' ').replace(/\[[a-z]+\]/gi,'');const m=T.match(/Setup:?\s*([\s\S]*)/i);if(!m)return[];
  const st=m[1].split(/\bSetup:/i)[0],L=st.toLowerCase(),np=M.np,done=[],N=x=>norm(x);
  const named=c=>{const n=N(mcd(c).name);return n.length>2&&N(st).includes(n)};
  const all=()=>['staging','setAside','edeck','active'].flatMap(z=>M.z[z]);
  const find=(name,zones=['staging','setAside','edeck'])=>{for(const z of zones){const c=M.z[z].find(x=>N(mcd(x).name)===N(name));if(c)return c}return null};
  const sentences=st.split(/(?<=\.)\s+/);
  const take=c=>{['staging','setAside','edeck','active'].forEach(z=>M.z[z]=M.z[z].filter(x=>x!==c));return c};
  // 0. "Add A, B and C to the staging area" / "Make X the active location": cards the file left aside
  for(const se of sentences){const sm=se.match(/\badd(?:s)?\s+(.+?)\s+to the staging area/i);if(!sm||/each|per player|top|random|different|those|them/i.test(sm[1]))continue;
    for(let name of sm[1].split(/,\s*(?:and\s+)?|\s+and\s+/)){name=name.replace(/^(?:1 copy of|a copy of|the top|1)\s+/i,'').replace(/\s+(?:objective|location|enemy)s?$/i,'').trim();if(!name)continue;
      if(M.z.staging.some(x=>N(mcd(x).name)===N(name)))continue;const c=find(name,['setAside','edeck'])||find('The '+name,['setAside','edeck']);if(c){take(c);M.z.staging.push(c);done.push(`${mcd(c).name} added to the staging area.`)}}}
  for(const se of sentences){const sm=se.match(/make\s+(?:a copy of\s+|1 copy of\s+|the\s+)?(.+?)\s+the active location/i);if(!sm||M.z.active.length)continue;
    const c=find(sm[1].trim(),['setAside','staging','edeck']);if(c){take(c);M.z.active.push(c);done.push(`${mcd(c).name} is the active location.`)}}
  // 1. "1 copy of X per player" / "1 X per player": the number of copies follows the number of players
  for(const se of sentences){const sm=se.match(/(?:1|one)\s+(?:copy of\s+)?(?:the\s+)?([^.,]+?)\s+per player/i);if(!sm||/reveal|encounter card|from the (?:top|encounter)/i.test(sm[1]))continue;
    const name=sm[1].replace(/^(?:a|an)\s+/i,'').trim(),k=N(name),inS=M.z.staging.filter(c=>N(mcd(c).name)===k);if(!inS.length)continue;
    while(inS.length>np){const c=inS.pop();M.z.staging=M.z.staging.filter(x=>x!==c);M.z.edeck.push(c)}
    while(inS.length<np){const c=M.z.edeck.find(x=>N(mcd(x).name)===k);if(!c)break;M.z.edeck=M.z.edeck.filter(x=>x!==c);M.z.staging.push(c);inS.push(c)}
    done.push(`${np} × ${mcd(inS[0]).name} in the staging area.`)}
  // 1b. "each player searches … for a copy of X" / "each player adds 1 X to the staging area"
  for(const se of sentences){const sm=se.match(/each player (?:searches[^.]*?for|adds) (?:a|1|one) (?:copy of )?(.+?)(?: and adds it| to the staging area| and puts it|\.|,)/i);if(!sm)continue;
    const k=N(sm[1]),inS=M.z.staging.filter(c=>N(mcd(c).name)===k);if(!inS.length)continue;
    while(inS.length>np){const c=inS.pop();M.z.staging=M.z.staging.filter(x=>x!==c);M.z.edeck.push(c)}
    while(inS.length<np){const c=M.z.edeck.find(x=>N(mcd(x).name)===k);if(!c)break;M.z.edeck=M.z.edeck.filter(x=>x!==c);M.z.staging.push(c);inS.push(c)}
    done.push(`${np} × ${mcd(inS[0]).name} in the staging area (one per player).`)}
  // 2. "each player adds/searches ... a different location/enemy": the file has one of each option; keep one per player
  {const sm=st.match(/each (other )?player (?:searches|adds|chooses|reveals)[^.]*?(?:1|a|one) (?:different )?(?:[a-z-]+ )?(location|enemy|enemies|locations)/i);
   if(sm&&!/per player/i.test(sm[0])){const ty=/loc/i.test(sm[2])?'Location':'Enemy',want=sm[1]?np-1:np;
     const extra=M.z.staging.filter(c=>!named(c)&&new RegExp(ty,'i').test(mcd(c).type));
     if(extra.length<want){const have=new Set(extra.map(c=>N(mcd(c).name))),pool=shuffle(M.z.edeck.filter(c=>new RegExp(ty,'i').test(mcd(c).type)&&!named(c)));let n=0;
       for(const c of pool){if(extra.length>=want)break;const k=N(mcd(c).name);if(have.has(k))continue;have.add(k);M.z.edeck=M.z.edeck.filter(x=>x!==c);M.z.staging.push(c);extra.push(c);n++}
       if(n)done.push(`${n} different ${ty==='Location'?'location':'enem'}${n===1?(ty==='Location'?'':'y'):ty==='Location'?'s':'ies'} chosen at random from the encounter deck and added to the staging area (one per ${sm[1]?'other ':''}player).`)}
     else if(extra.length>want){shuffle(extra);for(const c of extra.slice(want)){M.z.staging=M.z.staging.filter(x=>x!==c);M.z.edeck.push(c)}
       done.push(`${want} random ${ty==='Location'?'location':'enem'}${want===1?(ty==='Location'?'':'y'):ty==='Location'?'s':'ies'} kept in the staging area (one per ${sm[1]?'other ':''}player), the others shuffled back.`)}}}
  // 3. attachments: "attach X to a hero" (first player's first hero) or "attach X to Y"
  for(const se of sentences){const sm=se.match(/attach(?:es)?\s+(?:the\s+)?(.+?)\s+to\s+(?:that location|(?:a|one of (?:his|their)|1)\s+heroe?s?|(?:the\s+)?([A-Z][^.,]*))/i);if(!sm)continue;
    const c=find(sm[1].trim(),['staging','setAside','edeck']);if(!c)continue;let host=null;
    if(/hero/i.test(sm[0])&&!sm[2])host=M.z.heroes[0];else if(/that location/i.test(sm[0]))host=M.z.staging.find(x=>x!==c&&/Location/.test(mcd(x).type)&&named(x));else if(sm[2])host=find(sm[2].trim(),['staging','active']);
    if(host&&host!==c){['staging','setAside','edeck'].forEach(z=>M.z[z]=M.z[z].filter(x=>x!==c));host.att.push(c);done.push(`${mcd(c).name} attached to ${mcd(host).name}.`)}}
  // 4. cards the players control: "the first player takes control of X", "put X into play (under the control of …)"
  for(const se of sentences){let sm=se.match(/(?:takes? control of|put)\s+(?:the\s+)?(.+?)(?:,| as an ally| into play| objective side|\.|$)/i);
    if(!sm||!/control|into play/i.test(se)||/engaged/i.test(se))continue;
    for(const name of sm[1].split(/\s+and\s+|,\s*/)){const nmc=name.replace(/^(?:the|objective allies?|objective-allies?)\s+/i,'').replace(/\s+objective.*$/i,'').trim();const c=find(nmc);
      if(c&&!/Location|Enemy|Treachery/.test(mcd(c).type)){['staging','setAside','edeck'].forEach(z=>M.z[z]=M.z[z].filter(x=>x!==c));c.o=1;M.z.play.push(c);done.push(`${mcd(c).name} put into play under the first player's control.`)}}}
  // 5. enemies engaged with each player: "puts 1 copy of X into play engaged with him"
  {const sm=st.match(/(?:puts?|search\w*[^.]*?for)\s+(?:1|a|one)\s+(?:copy of\s+)?(?:a\s+)?([^.]+?)\s+(?:enemy\s+)?(?:and puts it\s+)?into play engaged with/i);
   if(sm){const k=N(sm[1]);let moved=0;for(let p=1;p<=np;p++){const pool=[...M.z.staging,...M.z.edeck].filter(x=>/Enemy/.test(mcd(x).type)&&!(named(x)&&N(mcd(x).name)!==k)&&(N(mcd(x).name)===k||N(mcd(x).traits||'').includes(k.replace(/enemy$/,''))));const c=pool[0];if(!c)break;
       take(c);M.z[PZ('engaged',p)].push(c);moved++}
     if(moved)done.push(`${moved===1?'An enemy':moved+' enemies'} put into play engaged with ${np===1?'you':'each player'}.`)}}
  shuffle(M.z.edeck);
  // 6. reveal 1 encounter card per player (or X = players minus 1)
  {let n=0;if(/reveals? (?:1|one|the top)\s+(?:card|encounter card)[^.]*?(?:per player|for each player)|each player reveals (?:1|an|one)\s+(?:encounter )?card|reveal 1 card from the encounter deck per player|reveal 1 encounter card per player/i.test(st))n=np;
   else if(/reveal X encounter cards? where X (?:equals|is) the number of players(?: in the game)? minus 1/i.test(st))n=np-1;
   for(let i=0;i<n&&M.z.edeck.length;i++){const c=M.z.edeck.shift();M.z.staging.push(c)}
   if(n)done.push(`${n} encounter card${n>1?'s':''} revealed and added to the staging area (when revealed effects are not resolved: do them by hand).`)}
  // 7. "discard cards from the top until X locations/enemies are discarded … add them to the staging area"
  {const sm=st.match(/discard(?:s)? cards from the top[^.]*?until (?:X|he discards (?:a|1)) (locations?|enemies|enemy)[^.]*\.([^.]*\.)?/i);
   if(sm&&/staging area/i.test(sm[0]+(sm[2]||''))){const ty=/loc/i.test(sm[1])?'Location':'Enemy',want=/he discards/i.test(sm[0])?np:np;let got=0;
     while(got<want&&M.z.edeck.length){const c=M.z.edeck.shift();if(new RegExp(ty).test(mcd(c).type)){M.z.staging.push(c);got++}else M.z.ediscard.push(c)}
     if(got)done.push(`Encounter cards discarded until ${got} ${ty==='Location'?'location':'enem'}${got>1?(ty==='Location'?'s were':'ies were').replace(/^ies/,'ies'):(ty==='Location'?' was':'y was')} found and added to the staging area.`)}}
  return done}
function mNew(sc,decks,camp){
  if(!Array.isArray(decks))decks=[decks];
  UID=1;
  M={mode:'manual',scen:{name:sc.name,diff:sc.diff,k:sc.k},deckName:decks.map(d=>d.name).join(' + '),decksUsed:decks.map(d=>({name:d.name,heroes:[...(d.heroes||[])],cards:(d.cards||[]).map(x=>[...x])})),np:decks.length,ap:1,first:1,threat:0,threat2:0,round:0,phase:'Setup',log:[],
     z:Object.fromEntries(Object.keys(MZ).map(k=>[k,[]]))};
  const put={QuestDeck:'questDeck',EncounterDeck:'edeck',EncounterDeck2:'edeck2',EncounterDeck3:'edeck2',StagingArea:'staging',ActiveLocation:'active',SetAside:'setAside',QuestDeck2:'setAside',Map:'setAside',Boons:'setAside'};
  for(const[g,list]of Object.entries(sc.g))for(const[id,q]of list)for(let i=0;i<q;i++){
    const c=mk2(id);
    if(g==='player1Play1'){c.o=1;(mdef(id).type==='Hero'?M.z.heroes:M.z.play).push(c);continue}
    (M.z[put[g]||'setAside']).push(c)}
  if(M.z.questDeck.length)M.z.quest.push(M.z.questDeck.shift());
  shuffle(M.z.edeck);shuffle(M.z.edeck2);
  decks.forEach((deck,i)=>{const p=i+1,dk=PZ('deck',p);
    for(const id of deck.heroes){const c=mk2(id);c.o=p;M.z[PZ('heroes',p)].push(c)}
    for(const[id,q]of deck.cards)for(let n=0;n<q;n++){const c=mk2(id);c.o=p;M.z[dk].push(c)}
    shuffle(M.z[dk]);
    const t=M.z[PZ('heroes',p)].filter(c=>mcd(c).type==='Hero').reduce((a,c)=>a+(mcd(c).cost||0),0);
    if(p===1)M.threat=t;else M.threat2=t;
    M.z[PZ('hand',p)]=M.z[dk].splice(0,6)});
  if(camp){const cs=CP.sets.find(x=>x.id===camp.set);M.camp={id:camp.id,set:camp.set};
    const cc=cs&&cs.ccard[sc.name];if(cc&&!M.z.staging.some(c=>c.id===cc))M.z.quest.push(mk2(cc));
    if(camp.penalty){M.threat+=camp.penalty;if(M.np===2)M.threat2+=camp.penalty}
    for(const id of camp.earned){const c=mk2(id);if(mdef(id).back==='player')c.o=1;M.z.setAside.push(c)}
    mLog(`Campaign: ${camp.name}. Threat penalty +${camp.penalty||0}.${camp.earned.length?' Your boons and burdens are in Set aside: put them where their text says.':''}${camp.fallen.length?' Fallen heroes: '+camp.fallen.join(', ')+'.':''}`)}
  const done=(()=>{try{return mAutoSetup()}catch(e){console.warn(e);return[]}})();
  mLog(`${sc.name}${sc.diff!=='Normal'?' ('+sc.diff+')':''} with ${M.deckName}. Starting threat ${M.threat}${M.np>1?' / '+M.threat2:''}.`);
  mLog(done.length?`Setup done for you: ${done.join(' ')} Read the quest card for anything else it asks.`:`Read the quest card and do anything else its setup asks.`);
  return M}
const thrOf=p=>p===2?M.threat2:M.threat;
function setThr(p,v){v=Math.max(0,v);if(p===2)M.threat2=v;else M.threat=v}
const pl2=()=>M&&M.np===2;
const tagP=p=>pl2()?` (P${p})`:'';

// ---------- actions (each one is undoable) ----------
let MH=[];
function mAct(fn){MH.push(JSON.stringify(M));if(MH.length>60)MH.shift();fn();mSave();H.render()}
function mUndo(){if(!MH.length)return;M=JSON.parse(MH.pop());mSave();H.render()}
function mSave(){try{M.savedAt=Date.now();localStorage.setItem('mk.msave',JSON.stringify(M));localStorage.setItem('mk.current','manual')}catch(e){}}
function mMove(c,zone,top=false){
  const w=mDetach(c);
  const out=OUT.includes(zone);
  let eng=null;if(zone.startsWith('engaged@')){eng=+zone.split('@')[1];zone='engaged'}
  if(out)for(const a of c.att){mclean(a);a.att=[];(isPlayerCard(a)?M.z[PZ('discard',own(a))]:M.z.ediscard).push(a)}
  // extra threat only counts in the staging area
  if(w&&w.zone==='staging'&&zone!=='staging'&&c.mt){mLog(`${mN(c)} left the staging area: its extra threat (${c.mt>0?'+':''}${c.mt}) was removed.`);c.mt=0}
  if(out){for(const s of c.shadow)M.z.ediscard.push(mclean(s));c.shadow=[];c.att=[];mclean(c)}
  else{if(c.att.length&&OUT.includes(zone))c.att=[]}
  if(out)c.att=[];
  if(['hand','deck','discard'].includes(base(zone))&&!isPlayerCard(c))zone=base(zone)==='discard'?'ediscard':base(zone);
  else if(['hand','deck','discard'].includes(base(zone)))zone=PZ(base(zone),own(c));
  if(base(zone)==='engaged'&&!isPlayerCard(c)){c.o=eng||(zone==='engaged2'?2:zone==='engaged'&&eng==null?M.ap||1:1);zone=PZ('engaged',c.o)}
  else if(['heroes','play','engaged'].includes(base(zone))&&isPlayerCard(c))zone=PZ(base(zone),own(c));
  if(['quest','staging','engaged','active','heroes','play'].includes(base(zone)))c.down=false;
  top?M.z[zone].unshift(c):M.z[zone].push(c);
  mLog(`${mN(c)} → ${MZ[zone]}${top&&zone!=='hand'?' (top)':''}.`)}
function mAttach(c,host){mDetach(c);c.down=false;host.att.push(c);mLog(`${mN(c)} attached to ${mN(host)}.`)}
function mDraw(n=1,p=M.ap||1){const dk=M.z[PZ('deck',p)],hd=M.z[PZ('hand',p)];let k=0;for(let i=0;i<n&&dk.length;i++){hd.push(dk.shift());k++}mLog(k?`${pl2()?'P'+p+' draws':'You draw'} ${k} card${k>1?'s':''}.`:`${pl2()?'P'+p+"'s":'Your'} deck is empty.`)}
function mRefillEnc(k='edeck'){if(M.z[k].length)return true;if(k!=='edeck'||!M.z.ediscard.length)return false;M.z.edeck=shuffle(M.z.ediscard.map(mclean));M.z.ediscard=[];mLog('Encounter discard shuffled into a new encounter deck.');return true}
function mReveal(k='edeck'){if(!mRefillEnc(k))return mLog('The encounter deck is empty.');const c=M.z[k].shift();c.down=false;M.z.staging.push(c);mLog(`Revealed ${mN(c)}.`)}
function mShadow(e){if(!mRefillEnc())return;const s=M.z.edeck.shift();s.down=true;e.shadow.push(s);mLog(`Shadow card dealt to ${mN(e)}.`)}
function mNextStage(){
  const q=M.z.quest[0];
  if(q){M.z.quest.shift();M.z.victory.push(mclean(q));(M.qhist=M.qhist||[]).push(q.uid)}
  // "proceed to one of the … stages, at random": pick among the next stages with the same number
  const qt=q?(MC[q.id]||[]).map(f=>f.text||'').join(' '):'';let n;
  if(/at random/i.test(qt)&&M.z.questDeck.length>1){const num=(mdef(M.z.questDeck[0].id)||{}).cost,cand=M.z.questDeck.filter(c=>(mdef(c.id)||{}).cost===num);
    n=cand[Math.floor(Math.random()*cand.length)];M.z.questDeck=M.z.questDeck.filter(c=>c!==n);if(cand.length>1)mLog(`Stage chosen at random among ${cand.length}.`)}
  else n=M.z.questDeck.shift();
  if(n){n.side=0;M.z.quest.unshift(n);mLog(`Next stage: ${mN(n)}.`)}else mLog('No more quest stages.')}
function mPickStage(uid){const n=M.z.questDeck.find(c=>c.uid===uid);if(!n)return;const q=M.z.quest[0];
  if(q){M.z.quest.shift();M.z.victory.push(mclean(q));(M.qhist=M.qhist||[]).push(q.uid)}
  M.z.questDeck=M.z.questDeck.filter(c=>c!==n);n.side=0;M.z.quest.unshift(n);mLog(`Stage chosen: ${mN(n)}.`)}
function mStageBox(){if(!ui.mstage)return'';const l=M.z.questDeck,side=c=>{const f=MC[c.id]||[];return {...c,side:f.length>1?1:0}};
  return `<div class="modal"><div class="box stagebox"><div class="ph2"><h3>Quest stages · ${l.length} left</h3><button class="ib" id="m-stx" aria-label="Close">✕</button></div>
   <p class="muted">Tap a stage to bring it into play now. The current stage goes to the victory display.</p>
   <div class="stgrow">${l.map(c=>{const d=mcd(side(c));return `<button class="stg" data-mstage="${c.uid}" aria-label="Bring ${esc(d.name)} into play"><span class="card wide">${face(d)}${imgTag(d)}</span><small>${esc(d.name)}</small></button>`}).join('')||'<p class="muted">No more stages.</p>'}</div></div></div>`}
function mPrevStage(){
  const h=M.qhist||[];let uid=h.pop();let p=uid&&M.z.victory.find(c=>c.uid===uid);
  if(!p)p=[...M.z.victory].reverse().find(c=>mcd(c).type==='Quest');
  if(!p)return mLog('There is no previous stage.');
  const q=M.z.quest[0];if(q&&mcd(q).type==='Quest'){M.z.quest.shift();q.side=0;mclean(q);M.z.questDeck.unshift(q)}
  M.z.victory=M.z.victory.filter(c=>c!==p);p.side=MC[p.id]&&MC[p.id].length>1?1:0;M.z.quest.unshift(p);mLog(`Back to the previous stage: ${mN(p)}.`)}
function mPhaseNext(){if(M.phase==='Quest'){const q=[...bothZ('heroes'),...bothZ('play')].filter(c=>c.com);if(q.length){q.forEach(c=>c.com=false);mLog('Quest phase over: characters are no longer committed.')}}mPhase(1);M.step=0}
// jump to a phase and step from the list (going forward passes through the phases in between)
function mPhaseGo(ph,step){if(ph!==M.phase){const i=MPH.indexOf(ph),j=MPH.indexOf(M.phase);if(j<0||i>j){let n=0;while(M.phase!==ph&&n++<10)mPhaseNext()}else M.phase=ph}M.step=step}
function mPhaseMenu(){const m=ui.phm;if(!m)return'';
  return `<div class="pmenu phmenu" style="left:${m.x}px;top:${m.y}px">${MPH.map(ph=>`<div class="phg ${ph===M.phase?'on':''}"><b>${ph.toUpperCase()}</b>${PSTEP[ph].map((st,i)=>`<button data-mphgo="${ph}:${i}" class="${ph===M.phase&&i===(M.step||0)?'cur':''}">› ${st}</button>`).join('')}</div>`).join('')}</div>`}
// start of the resource phase: each hero gets 1 resource and each player draws 1 card
function mResourcePhase(){for(let p=1;p<=(M.np||1);p++){const hs=M.z[PZ('heroes',p)].filter(c=>mcd(c).type==='Hero');hs.forEach(h=>h.res=(h.res||0)+1);
    const dk=M.z[PZ('deck',p)],c=dk.shift();if(c){c.down=false;M.z[PZ('hand',p)].push(c)}
    mLog(`${M.np>1?'P'+p+': ':''}Resource phase: +1 resource on ${hs.length} hero${hs.length===1?'':'es'}${c?', drew 1 card':', no cards left to draw'}.`)}}
function mPhase(d){let i=MPH.indexOf(M.phase);if(i<0){M.phase='Resource';M.round=Math.max(1,M.round||1);mResourcePhase();return}
  i+=d;if(i>=MPH.length){i=0;M.round++;if(pl2()){M.first=3-M.first;mLog(`P${M.first} is now the first player.`)}}if(i<0){i=MPH.length-1;M.round=Math.max(1,M.round-1)}M.phase=MPH[i];if(d>0&&M.phase==='Resource')mResourcePhase();if(d>0&&M.phase==='Refresh')mRefreshPhase()}
// refresh phase: ready every card and raise each player's threat by 1
function mRefreshPhase(){for(const c of mAll()){c.exh=false;c.com=false}M.threat++;if(pl2())M.threat2++;mLog(`Refresh phase: all cards ready. Threat +1${pl2()?' for each player':''} (now ${M.threat}${pl2()?' / '+M.threat2:''}).`)}

// ---------- rendering ----------
function mcardEl(c,o={}){if(ui.mrand&&ui.mrand.uid===c.uid&&!c.down&&base(o.zone||'')==='hand')return mcardEl0(c,o).replace('class="slot','class="slot randpick').replace(/<\/div>$/,'<em class="randx" aria-label="Randomly chosen">✕</em></div>');return mcardEl0(c,o)}
function mcardEl0(c,o={}){
  const d=mcd(c),wz=o.zone,inPlay=['heroes','play'].includes(base(wz)),pick=ui.mpick,cand=pick&&pick.src!==c.uid&&o.board;
  if(c.down)return `<div class="slot"><div class="card" data-uid="${c.uid}">${backTag(isPlayerCard(c)?'player':'encounter')}</div></div>`;
  const b=[];
  if(inPlay&&c.mw)b.push(`<em class="bd wp" title="Willpower (printed ${d.w||0})">${I.will}${mWP(c)}</em>`);
  if(wz==='staging'&&c.mt)b.push(`<em class="bd thr" title="Threat (printed ${d.thr||0})">${I.threat}${mThr(c)}</em>`);
  // resources hang under the bottom edge of the card instead of covering it
  const rb=(base(wz)==='heroes'&&d.type==='Hero')?`<em class="resb" title="Resources">${coin(d.sphere)}<b>${c.res}</b></em>`:c.res&&!(c.down)?`<em class="resb" title="Resources">${coin('Neutral')}<b>${c.res}</b></em>`:'';
  if(false)b.push(`<em class="bd res" title="Resources">${coin('Neutral')}${c.res}</em>`);
  if(c.dmg)b.push(`<em class="bd dmg" title="Damage">${c.dmg}</em>`);if(c.prog)b.push(`<em class="bd prg" title="Progress">${c.prog}</em>`);
  if(c.com)b.push('<em class="bd com">Quest</em>');
  if(c.att.length)b.push(`<em class="bd attb" title="${esc(c.att.map(mN).join(', '))}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 6.5l-7.8 7.8a2 2 0 0 0 2.8 2.8l7.8-7.8a4 4 0 0 0-5.7-5.7L5.8 11.4a6 6 0 0 0 8.5 8.5l6.4-6.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>${c.att.length}</em>`);
  const mods=[c.ma&&`${c.ma>0?'+':''}${c.ma} ATK`,c.md&&`${c.md>0?'+':''}${c.md} DEF`,c.mh&&`${c.mh>0?'+':''}${c.mh} HP`,wz!=='staging'&&c.mt&&`${c.mt>0?'+':''}${c.mt} threat`].filter(Boolean);
  const nb=mods.length?`<em class="bd note out">${mods.join(' · ')}</em>`:'';
  const att=c.att.map((a,i)=>`<div class="att ${a.exh?'exh':''}" data-uid="${a.uid}" style="--i:${i+1}" title="${esc(mN(a))}${a.exh?' (exhausted)':''}">${face(mcd(a))}${imgTag(mcd(a))}</div>`).join('');
  const sh=c.shadow.map(s=>`<div class="shd" data-uid="${s.uid}">${s.down?backTag('encounter'):`<b>${esc(mN(s))}</b>${imgTag(mcd(s))}`}</div>`).join('');
  const cls=['card',d.type==='Quest'?'wide':'',c.exh?'exh':'',cand?'cand':'',pick&&pick.src===c.uid?'sel':''].join(' ');
  return `<div data-k="s${c.uid}" class="slot ${c.exh?'exh':''} ${d.type==='Quest'?'wide':''} ${rb?'hr':''} ${!c.exh&&c.att.some(a=>a.exh)?'atx':''}" style="--n:${c.att.length}">${att}<div class="${cls}" data-uid="${c.uid}">${face(d)}${imgTag(d)}${b.join('')}</div>${nb}${rb}${sh}</div>`}
function mpile(k,label,face='down'){const l=M.z[k];const top=l[l.length-1],first=l[0];
  const inner=!l.length?'<div class="empty"></div>':face==='up'?mcardEl(top,{zone:k}):backTag(base(k)==='deck'?'player':'encounter');
  return `<div class="pile" data-mpile="${k}" data-zone="${k}">${inner}<em class="bd cnt">${l.length}</em></div>`}
function mboard(){
  if(!M)return `<main class="page"><p class="muted">No game in progress. <a href="#play">Pick a scenario.</a></p></main>`;
  const Z=M.z,pick=ui.mpick;
  const zone=(k,cls,label,inner,extra='')=>`<section class="zone ${cls}" data-zone="${k}"><label>${label}</label><div class="row">${inner}</div>${extra}</section>`;
  const list=k=>Z[k].map(c=>mcardEl(c,{zone:k,board:true})).join('');
  const pz=(k,l,f)=>zone(k,'z-pile',l,mpile(k,l,f));
  const ap=M.ap||1,HK=PZ('hand',ap),HZ=Z[HK];
  const hand=cls=>zone(HK,cls+(pl2()?' p'+ap:''),`Hand${tagP(ap)} · ${HZ.length}`,HZ.map(c=>mcardEl(c,{zone:HK})).join('')||'<p class="muted">This hand is empty.</p>');
  const piles=pz(PZ('deck',ap),'Deck'+tagP(ap))+pz(PZ('discard',ap),'Discard'+tagP(ap),'up')+pz('victory','Victory','up')+(Z.setAside.length?pz('setAside','Set aside','up'):'');
  const pc=pl2()?' p'+ap:'',PK=PZ('play',ap),HEK=PZ('heroes',ap),EK=PZ('engaged',ap);
  const play=zone(PK,'z-play grow'+pc,'Play area'+tagP(ap),list(PK));
  const ph=M.phase;
  const quick=ph==='Combat'&&bothZ('engaged').length?`<button class="ghost" id="m-shadows" title="Deal 1 shadow card to each engaged enemy">Shadows</button>`:ph==='Quest'&&[...bothZ('heroes'),...bothZ('play')].some(c=>c.com)?`<button class="ghost" id="m-uncommit" title="Uncommit every character">Clear<span class="kwt">&nbsp;quest</span></button>`:'';
  const prompt=pick?`<span class="wt pickt">Tap the card to attach ${esc(mN(mFind(pick.src)))} to</span><button class="ghost" id="m-pickx">Cancel</button>`:`<span class="wt"></span>${quick}`;
  return `<div class="board" data-manual>
   <div class="brow r1">
     ${zone('quest','z-quest','Quest',Z.quest.map(c=>mcardEl(c,{zone:'quest',board:true})).join(''),Z.questDeck.length?`<em class="bd qd" data-mpile="questDeck" title="Quest deck">${Z.questDeck.length} more</em>`:'')}
     ${pz('edeck','Encounter')}${Z.edeck2.length?pz('edeck2','Encounter 2'):''}
     ${pz('ediscard','Discard','up')}
     ${zone('staging','z-staging grow','Staging',list('staging'),`<em class="bd thrT" title="Total threat in the staging area">${I.threat}${mStagingThreat()}</em>`)}
   </div>
   <div class="brow r2">
     ${zone(HEK,'z-heroes grow'+pc,'Heroes'+tagP(ap),list(HEK))}
     ${zone('active','z-loc','Location',list('active'))}
     ${zone(EK,'z-eng grow'+pc,'Engaged'+tagP(ap)+(pl2()&&Z[PZ('engaged',3-ap)].length?` · P${3-ap} has ${Z[PZ('engaged',3-ap)].length}`:''),list(EK))}
   </div>
   ${desk()?`<div class="brow r3">${play}</div><div class="brow r4">${hand('z-hand grow')}${piles}</div>`:`<div class="brow r3">${ui.hand?hand('z-play z-hand grow'):play}${piles}</div>`}
  </div>
  ${ui.log?`<aside class="log">${M.log.slice(-80).reverse().map(l=>`<p>${esc(l.m)}</p>`).join('')}</aside>`:''}
  <footer class="bar ${pick?'picking':''}">
    <button class="ib ${ui.more?'on':''}" id="tmore" aria-label="Menu and game log" aria-expanded="${!!ui.more}">${ui.log?'✕':'☰'}</button>${ui.more?`<div class="more"><button id="m-end">${M.ended?'Game ended: '+(M.ended==='win'?'victory':'defeat')+' (change)':'End game…'}</button><button id="tlog">${ui.log?'Hide game log':'Game log'}</button><a href="#play" id="tmenu">Back to menu</a></div>`:''}
    <button class="ib" id="m-undo" aria-label="Undo" ${MH.length?'':'disabled'}>↶</button><button class="ib kwb ${ui.kw?'on':''}" id="kw-open" aria-label="Keywords"><span aria-hidden="true">📖</span><span class="kwt">Keywords</span></button><button class="ib kwb ${ui.faq?'on':''}" id="faq-open" aria-label="FAQ"><span aria-hidden="true">?</span><span class="kwt">FAQ</span></button>
    ${(pl2()?[1,2]:[1]).map(p=>p===ap?`<span class="chip thrc stepper ${pl2()?'p'+p:''}">${pl2()?`<b class="pn1">P${p}${M.first===p?'★':''}</b>`:''}<button id="m-thr-" aria-label="Lower threat">−</button>${I.threat}${thrOf(p)}<button id="m-thr+" aria-label="Raise threat">+</button></span>`
      :`<button class="chip thrc other p${p}" id="m-ap" title="Show player ${p}'s hand and deck"><b class="pn1">P${p}${M.first===p?'★':''}</b>${I.threat}${thrOf(p)}</button>`).join('')}
    ${M.phase==='Quest'?'':`<span class="chip wpc" title="Willpower committed to the quest">${I.will}${mCommitted()}</span>`}
    <span class="phs"><button class="phb" id="m-ph-" aria-label="Previous phase" title="Previous phase">‹</button><button class="phpill" id="m-ph+" title="Tap for the next step. Hold for the list of phases">${M.round?`<i>R${M.round}</i>`:''}<b class="ph">${esc(ph)}</b><span class="phd">· ${esc(mStepName())}</span></button>${ph==='Quest'?(()=>{const w=mCommitted(),t=mStagingThreat(),d=w-t;
      return `<span class="qdiff ${d>0?'up':d<0?'down':''}" title="Willpower committed ${w} − threat in the staging area ${t}: ${d>0?d+' progress':d<0?'threat +'+(-d)+' if you quest now':'no progress, no threat'}"><span class="qx">${I.will}${w} − ${I.threat}${t} =</span> <b>${d>0?'+':''}${d}</b></span>`})():''}</span>
    ${prompt}
    ${M.camp?`<button class="ghost" id="m-camp">Campaign</button>`:''}
    ${desk()?'':`<button class="ib hb" id="thand">${ui.hand?'▼':'▲'} Hand ${HZ.length}</button>`}
  </footer>
  ${mPileMenu()}${mCardMenu()}${mPhaseMenu()}${mKwBox()}${mFaqBox()}${mEndBox()}${mStageBox()}${mPileBox()}${mZoomBox()}${mCampBox()}${ui.mmull?mMullBox():''}`}
function mOpenPlay(c2,host){ui.mfull=false;ui.mzoom=c2.uid;ui.mhost=host;ui.alloc={};
  if(M.z.hand.includes(c2)||M.z.hand2.includes(c2)){const d=mcd(c2),ps=M.z[PZ('heroes',own(c2))].filter(h=>(d.sphere==='Neutral'||mcd(h).sphere===d.sphere)).sort((a,b)=>b.res-a.res);let left=d.cost||0;for(const h of ps){const n=Math.min(h.res,left);if(n)ui.alloc[h.uid]=n;left-=n}}
  H.render()}
function mPayPanel(c){
  const d=mcd(c),cost=d.cost||0,ps=M.z[PZ('heroes',own(c))].filter(h=>mcd(h).type==='Hero'&&(d.sphere==='Neutral'||mcd(h).sphere===d.sphere)),sum=Object.values(ui.alloc).reduce((a,b)=>a+b,0);
  if(!cost)return'';
  return `<div class="pay"><div class="payh"><b>Pay ${cost} ${esc(d.sphere==='Neutral'?'from any heroes':d.sphere||'')}</b><span class="${sum===cost?'okc':''}">${sum} of ${cost}</span></div>
   ${ps.map(h=>{const n=ui.alloc[h.uid]||0;return `<div class="prow">${coin(mcd(h).sphere)}<b>${esc(mN(h))}</b><small>has ${h.res}</small><button data-mpdec="${h.uid}" ${n?'':'disabled'} aria-label="Less">−</button><b class="pn">${n}</b><button data-mpinc="${h.uid}" ${n<h.res&&sum<cost?'':'disabled'} aria-label="More">+</button></div>`}).join('')||'<p class="muted">No hero of this sphere.</p>'}</div>`}
function mTokList(d){const T=d.type;return T==='Quest'?[['prog','Progress']]:T==='Location'?[['prog','Progress'],['mt','Threat']]:/Enemy/.test(T)?[['dmg','Damage'],['ma','ATK'],['md','DEF'],['mh','HP'],['mt','Threat'],['prog','Progress']]
    :T==='Hero'?[['dmg','Damage'],['res','Resources'],['mw','WP'],['ma','ATK'],['md','DEF'],['mh','HP']]:/Ally/.test(T)?[['dmg','Damage'],['res','Resources'],['mw','WP'],['ma','ATK'],['md','DEF'],['mh','HP']]
    :T==='Attachment'?[['res','Resources'],['prog','Progress'],['dmg','Damage']]:[['dmg','Damage'],['prog','Progress'],['res','Resources']]}
// quick menu next to a card on the table: tokens, + and −, and the common actions
const TKS={dmg:['DMG','#c0392b'],res:['RES','#c9a227'],prog:['PRG','#2e8b57'],mw:['WP','#3a7bd5'],ma:['ATK','#d35400'],md:['DEF','#7f8c8d'],mt:['THR','#8e44ad'],mh:['HP','#16a085']};
const CI={exh:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',flip:'<path d="M12 3v18M8 7l-5 5 5 5M16 7l5 5-5 5"/>',com:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',att:'<path d="M15 7l-6.5 6.5a2 2 0 0 0 2.8 2.8L18 9.6a4 4 0 0 0-5.7-5.7L5.6 10.6a6 6 0 0 0 8.5 8.5L20 13"/>',
  shd:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',eye:'<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',disc:'<path d="M6 6l12 12M18 6L6 18"/>',
  det:'<path d="M9 15l6-6M7 11l-2 2a3.5 3.5 0 0 0 5 5l2-2M17 13l2-2a3.5 3.5 0 0 0-5-5l-2 2"/>',next:'<path d="M5 12h14M13 6l6 6-6 6"/>',prev:'<path d="M19 12H5M11 6l-6 6 6 6"/>',rand:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/><circle cx="15" cy="9" r="1.2"/><circle cx="9" cy="15" r="1.2"/>'};
const ci=k=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CI[k]}</svg>`;
function mCardMenu(){const m=ui.mcm;if(!m)return'';const c=mFind(m.uid);if(!c){ui.mcm=null;return''}
  const d=mcd(c),w=mWhere(c)||{},zone=w.zone,bz=base(zone||''),TOK=mTokList(d),sel=TOK.some(([k])=>k===m.tok)?m.tok:TOK[0][0],multi=MC[c.id]&&MC[c.id].length>1;
  const tk=TOK.map(([k,l])=>`<button class="tk ${k===sel?'on':''}" data-mtsel="${k}" title="${l}" style="--tc:${TKS[k][1]}"><i>${TKS[k][0]}</i><b>${c[k]||0}</b></button>`).join('');
  const A=[];const a=(id,ic,l,cls='')=>A.push(`<button class="${cls}" id="${id}" title="${l}">${ci(ic)}<span>${l}</span></button>`);
  if(w.shadowOf)a('m-flip','flip',c.down?'Reveal':'Face down');
  else if(zone==='quest'){if(multi)a('m-flip','flip','Flip');if((M.qhist&&M.qhist.length)||M.z.victory.some(x=>mcd(x).type==='Quest'))a('m-pstage','prev','Previous');a('m-stage','next','Next stage');if(M.z.questDeck.length)a('m-stages','search','Stages')}
  else{a('m-exh','exh',c.exh?'Ready':'Exhaust');if(['heroes','play'].includes(bz))a('m-com','com',c.com?'Uncommit':'Quest');
    if(multi||!['heroes','play'].includes(bz))a('m-flip','flip','Flip');if(bz==='engaged'&&!w.host)a('m-shd','shd','Shadow');
    a('m-att','att','Attach');if(w.host)a('m-det','det','Detach')}
  a('m-mfull','eye','More');if(zone!=='quest'||w.host)a('m-mdisc','disc','Discard','red');
  const W=212,rows=Math.ceil(TOK.length/3),h=40+rows*46+50+Math.ceil(A.length/3)*52,[l,t,r]=m.r,x=r+8+W<innerWidth?r+8:Math.max(8,l-8-W),y=Math.max(8,Math.min(t,innerHeight-h-8));
  return `<div class="pmenu cmenu" style="left:${x}px;top:${y}px;width:${W}px"><div class="cmt"><b>${esc(mN(c))}</b></div>
   <div class="tks">${tk}</div><div class="pm2"><button data-mtok="${sel}:-1" aria-label="Less">−</button><button data-mtok="${sel}:1" aria-label="More">+</button></div>
   <div class="cacts">${A.join('')}</div></div>`}
function mZoomBox(){
  const z=ui.mzoom;if(!z)return'';const c=mFind(z);if(!c){ui.mzoom=null;return''}
  const d=mcd(c),w=mWhere(c),zone=w&&w.zone,inPlay=w&&!OUT.includes(zone)&&!w.shadowOf,isHand=(zone==='hand'||zone==='hand2')&&!w.host;
  const multi=MC[c.id]&&MC[c.id].length>1;
  const tok=(k,l)=>`<div class="trow"><span>${l}</span><button data-mtok="${k}:-1" aria-label="Less ${l}">−</button><b>${c[k]||0}</b><button data-mtok="${k}:1" aria-label="More ${l}">+</button></div>`;
  const mv=(k,l,top)=>`<button class="ghost sm" data-mmove="${k}${top===2?':shuffle':top?':top':''}">${l}</button>`;
  const dests=isPlayerCard(c)?[['hand','Hand'],['play','Play area'],['heroes','Heroes'],['engaged','Engaged'],['discard','Discard'],['deck','Deck and shuffle',2],['deck','Deck top',1],['deck','Deck bottom'],['victory','Victory'],['setAside','Set aside']]
    :[['staging','Staging'],...(pl2()?[['engaged@1','Engaged P1'],['engaged@2','Engaged P2']]:[['engaged','Engaged']]),['active','Location'],['quest','Quest'],['play','Play area'],['ediscard','Discard'],['edeck','Encounter deck and shuffle',2],['edeck','Encounter top',1],['edeck','Encounter bottom'],['victory','Victory'],['setAside','Set aside']];
  const btns=[];
  if(isHand&&isPlayerCard(c)&&!ui.mfull){const sum=Object.values(ui.alloc).reduce((a,b)=>a+b,0),cost=d.cost||0;
    return `<div class="modal" id="zbg"><div class="box playbox"><div class="ph2"><h3>Play ${esc(d.name)}?</h3><button class="ib" id="m-zx" aria-label="Close">✕</button></div>
     <div class="pbody"><div class="big"><div class="slot"><div class="card">${face(d)+imgTag(d)}</div></div></div><div class="pside">${mPayPanel(c)||'<p class="muted">No cost to pay.</p>'}
      <button class="gold" data-mplay="pay" ${cost===sum?'':'disabled'}>${cost?'Pay costs':'Play'}${d.type==='Attachment'?' and attach':''}</button>${cost?'<button class="ghost" data-mplay="free">Skip costs</button>':''}
      <button class="ghost" id="m-mfull">Read and more options</button><button class="ghost" id="m-zx2">Cancel</button></div></div></div></div>`}
  if(isHand&&isPlayerCard(c)){const t=d.type;
    btns.push(`<div class="pay-wrap">${mPayPanel(c)}<div class="btns"><button class="ghost" data-mplay="free">Play without paying</button><button class="gold" data-mplay="pay" ${(d.cost||0)===Object.values(ui.alloc).reduce((a,b)=>a+b,0)?'':'disabled'}>Play${t==='Attachment'?' and attach':''}</button></div></div>`)}
  const TOK=mTokList(d);
  if(zone==='quest'&&!w.host)btns.push(`<div class="toks">${TOK.map(([k,l])=>tok(k,l)).join('')}</div>`);
  else if(inPlay||w&&w.host){btns.push(`<div class="acts"><button class="ghost sm" id="m-exh">${c.exh?'Ready':'Exhaust'}</button>${multi||!['heroes','play','hand'].includes(base(zone))?`<button class="ghost sm" id="m-flip">Flip</button>`:''}${['heroes','play'].includes(base(zone))?`<button class="ghost sm" id="m-com">${c.com?'Remove from quest':'Commit to quest'}</button>`:''}${base(zone)==='engaged'&&!w.host?`<button class="ghost sm" id="m-shd">Deal shadow</button>`:''}<button class="ghost sm" id="m-att">Attach to…</button>${w.host?`<button class="ghost sm" id="m-det">Detach</button>`:''}</div>`);
    btns.push(`<div class="toks">${TOK.map(([k,l])=>tok(k,l)).join('')}</div>`)}
  if(w&&w.shadowOf)btns.push(`<div class="acts"><button class="ghost sm" id="m-flip">${c.down?'Reveal':'Turn face down'}</button></div>`);
  if(zone==='quest')btns.push(`<div class="acts">${multi?`<button class="ghost sm" id="m-flip">Flip to side ${c.side?'A':'B'}</button>`:''}${(M.qhist&&M.qhist.length)||M.z.victory.some(x=>mcd(x).type==='Quest')?'<button class="ghost sm" id="m-pstage">Previous stage</button>':''}<button class="gold sm" id="m-stage">Next stage${M.z.questDeck.length?'':' (none left)'}</button></div>`);
  if(c.att.length)btns.push(`<p class="mvl">Attached cards · tap one for its options</p><div class="row wrap attl">${c.att.map(a=>`<div class="card ${a.exh?'dim':''}" data-uid="${a.uid}">${face(mcd(a))}${imgTag(mcd(a))}${a.exh?'<em class="bd note">exhausted</em>':''}</div>`).join('')}</div>`);
  if(w&&w.host)btns.push(`<div class="hostl"><span class="muted">Attached to</span><button class="ghost sm" data-uid="${w.host.uid}">${esc(mN(w.host))}</button></div>`);
  btns.push(`<p class="mvl">Move to</p><div class="acts">${dests.filter(([k])=>k!==base(zone)||k==='deck'||k==='edeck'||k.startsWith('engaged@')).map(([k,l,t])=>mv(k,l,t)).join('')}</div>`);
  return `<div class="modal" id="zbg"><div class="box zoom"><div class="ph2"><h3>${esc(d.name)}${w&&w.zone?` <small class="muted">· ${esc(MZ[w.zone])}</small>`:''}</h3><button class="ib" id="m-zx" aria-label="Close">✕</button></div>
   <div class="pbody"><div class="big"><div class="slot"><div class="card ${d.type==='Quest'?'wide':''}">${c.down&&!w.shadowOf?backTag(isPlayerCard(c)?'player':'encounter'):face(d)+imgTag(d)}</div></div></div><div class="ztext">${c.down&&w&&!w.shadowOf&&OUT.includes(zone)?'':zTextD(d)}${btns.join('')}</div></div></div></div>`}
const mcdSide=(c,s)=>MC[c.id]&&MC[c.id][s]&&MC[c.id][s].side;
function zTextD(d){return `<b class="zn">${esc(d.name)}</b><i>${esc(d.type)}${d.sphere?' · '+esc(d.sphere):''}${d.traits?.length?' · '+esc(d.traits.join('. ')):''}</i>${d.kw?`<p><b>${esc(d.kw)}</b></p>`:''}${d.text?`<p>${esc(icon(d.text))}</p>`:''}${d.shadow?`<p class="sh">${esc(icon(d.shadow))}</p>`:''}`}
// small menu next to a deck (draw, reveal, search, shuffle...)
const PIC={search:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',eye:'<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
  shuf:'<path d="M3 7h3.5c5 0 6 10 11 10H21M18 14l3 3-3 3M3 17h3.5c1.8 0 3-1.3 4-3M14 9.5c1-1.4 2-2.5 3.5-2.5H21M18 4l3 3-3 3"/>',
  draw:'<rect x="6" y="8" width="11" height="13" rx="2"/><path d="M12 2v8M9 5l3-3 3 3"/>',disc:'<rect x="6" y="3" width="11" height="13" rx="2"/><path d="M12 13v8M9 18l3 3 3-3"/>',
  shd:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',mull:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',prev:'<path d="M19 12H5M11 6l-6 6 6 6"/>'};
const pic=k=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PIC[k]}</svg>`;
const PILE_HIDDEN=['deck','deck2','edeck','edeck2','questDeck'];
function mPileMenu(){const m=ui.mpm;if(!m||!M.z[m.k])return'';const kb=base(m.k);
  const it=({deck:[['m-draw','draw','Draw 1'],['m-msearch','search','Search'],['m-rand','rand','Choose random'],['m-shuf','shuf','Shuffle'],['m-disctop','disc','Discard top'],...(M.round<1?[['m-mull','mull','Mulligan']]:[])],
    edeck:[['m-rev','eye','Reveal'],['m-shadows','shd','Deal shadows'],['m-msearch','search','Search'],['m-shuf','shuf','Shuffle'],['m-disctop','disc','Discard top']],
    edeck2:[['m-rev','eye','Reveal'],['m-msearch','search','Search'],['m-shuf','shuf','Shuffle']],questDeck:[['m-msearch','search','Search']]})[kb]||[['m-msearch','search','Search']];
  if(m.sub)it.splice(0,it.length,['m-look0','search','Look at all'],['m-look5','search','Look at top 5'],['m-look10','search','Look at top 10'],['m-lookb','prev','Back']);
  const w=164,h=it.length*40+12,[l,t,r]=m.r,x=r+8+w<innerWidth?r+8:Math.max(8,l-8-w),y=Math.max(8,Math.min(t,innerHeight-h-8));
  return `<div class="pmenu" style="left:${x}px;top:${y}px;width:${w}px">${it.map(([i,ic,tx])=>`<button id="${i}">${pic(ic)}<span>${tx}</span></button>`).join('')}</div>`}
function mPileBox(){
  const k=ui.mpileView;if(!k)return'';const l=M.z[k];
  const acts=({deck:[['m-draw','Draw 1'],['m-shuf','Shuffle'],['m-disctop','Discard top'],...(M.round<1?[['m-mull','Mulligan']]:[])],
    edeck:[['m-rev','Reveal top card'],['m-shadows','Deal shadows to engaged'],['m-shuf','Shuffle'],['m-disctop','Discard top']],
    edeck2:[['m-rev','Reveal top card'],['m-shuf','Shuffle']],ediscard:[['m-reshuf','Shuffle into encounter deck']],discard:[['m-reshuf','Shuffle into deck']]})[base(k)]||[];
  const hidden=['deck','deck2','edeck','edeck2','questDeck'].includes(k);
  const n=ui.msearch&&ui.mlook?Math.min(ui.mlook,l.length):0,shown=hidden&&n?l.slice(0,n):l;
  return `<div class="modal"><div class="box"><div class="ph2"><h3>${esc(MZ[k])} · ${l.length}${n?` <small class="muted">· top ${n}</small>`:''}</h3><button class="ib" id="m-px" aria-label="Close">✕</button></div>
   ${hidden&&ui.msearch?`<div class="acts"><button class="gold sm" id="m-pxs">Close and shuffle</button><button class="ghost sm" id="m-px2">Close${n?' (keep the order)':''}</button></div>`:''}
   <div class="acts">${acts.map(([i,t])=>`<button class="${i==='m-draw'||i==='m-rev'?'gold':'ghost'} sm" id="${i}">${t}</button>`).join('')}${hidden?`<button class="ghost sm" id="m-search">${ui.msearch?'Hide cards':'Search (look at all cards)'}</button>`:''}</div>
   ${!hidden||ui.msearch?`<div class="row wrap picks">${(hidden?shown:[...l].reverse()).map(c=>`<div class="pk">${(()=>{const d=mcd(c);return `<div class="slot"><div class="card" data-uid="${c.uid}">${face(d)}${imgTag(d)}</div></div>`})()}</div>`).join('')||'<p class="muted">Empty.</p>'}</div>`:'<p class="muted">Cards stay hidden until you search.</p>'}</div></div>`}

// ---------- opening hand ----------
function mMullBox(){
  const hp=ui.mmull===2?2:1,hand=M.z[PZ('hand',hp)],z=ui.mmz&&hand.find(c=>c.uid===ui.mmz);
  const body=z?`<div class="mullzoom"><div class="big"><div class="slot"><div class="card">${face(mcd(z))}${imgTag(mcd(z))}</div></div></div><div class="ztext">${zTextD(mcd(z))}</div></div>`
    :`<p>Tap a card to read it. Mulligan shuffles your hand back and draws 6 new cards.</p><div class="mullrow">${hand.map(c=>{const d=mcd(c);return `<div class="card" data-mmz="${c.uid}" data-uid="${c.uid}">${face(d)}${imgTag(d)}</div>`}).join('')}</div>`;
  return `<div class="modal"><div class="box mullbox"><div class="ph2"><h3>Opening hand${pl2()?' · Player '+hp:''}</h3><div class="mbtns">${z?'<button class="gold" id="m-mzx2">Back to the hand</button>':'<button class="ghost" id="m-mull2">Mulligan</button><button class="gold" id="m-keep">Keep</button>'}</div></div>${body}</div></div>`}
// ---------- campaign log ----------
function mCampBox(){
  const r=ui.mcamp;if(!r||!M||!M.camp)return'';
  const cs=CP&&CP.sets.find(x=>x.id===M.camp.set);const heroes=[...new Set(mAll().filter(c=>mcd(c).type==='Hero'&&isPlayerCard(c)).map(mN))];
  const pool=cs?cs.pool:[];
  return `<div class="modal"><div class="box"><div class="ph2"><h3>Record this game · ${esc(M.scen.name)}</h3><button class="ib" id="m-cx" aria-label="Close">✕</button></div>
   <div class="fields"><div class="fld"><label>Result</label><div class="seg">${['won','lost'].map(x=>`<button class="${r.res===x?'on':''}" data-cres="${x}">${x==='won'?'Won':'Lost'}</button>`).join('')}</div></div>
   <div class="fld"><label for="cscore">Score <small class="muted">(threat + hero damage + 10 per round − victory points)</small></label><input class="search" id="cscore" type="number" inputmode="numeric" value="${r.score}"></div></div>
   <div class="fld"><label>Threat penalty for the rest of the campaign</label><div class="trow ctr"><span>+${r.pen}</span><button data-cpen="-1" aria-label="Less">−</button><b>${r.pen}</b><button data-cpen="1" aria-label="More">+</button></div></div>
   <div class="fld"><label>Fallen heroes (cannot be used again)</label><div class="chips">${heroes.map(h=>`<button class="chipb ${r.fallen.includes(h)?'on':''}" data-cfall="${esc(h)}">${esc(h)}</button>`).join('')}</div></div>
   <div class="fld"><label>Boons and burdens you have now (from the resolution of the campaign card)</label><div class="chips">${pool.map(id=>{const d=mdef(id);return `<button class="chipb ${r.earned.includes(id)?'on':''}" data-cearn="${id}">${esc(d.name)} <small>${esc(d.type)}</small></button>`}).join('')}</div></div>
   <div class="fld"><label for="cnotes">Notes</label><textarea id="cnotes" rows="2" class="search">${esc(r.notes)}</textarea></div>
   <div class="btns"><button class="ghost" id="m-cx2">Cancel</button><button class="gold" id="m-csave">Save to the campaign log</button></div></div></div>`}
function openCamp(){const c=campList().find(x=>x.id==M.camp.id)||{fallen:[],earned:[],penalty:0,notes:''};
  const heroDmg=mAll().filter(c=>mcd(c).type==='Hero'&&bothZ('heroes').includes(c)).reduce((t,c)=>t+c.dmg,0);
  const vp=M.z.victory.reduce((t,c)=>t+(mcd(c).vp||0),0);
  const fallen=new Set(c.fallen);for(const h of[...M.z.discard,...M.z.discard2])if(mcd(h).type==='Hero')fallen.add(mN(h));
  ui.mcamp={res:'won',score:Math.max(0,M.threat+(M.np===2?M.threat2:0)+heroDmg+10*Math.max(1,M.round)-vp),pen:c.penalty||0,fallen:[...fallen],earned:[...c.earned],notes:c.notes||''}}
// ---------- input ----------
function mClick(e,t){
  const id=t.id;
  if(ui.mpm){const m=ui.mpm;
    if(id==='m-msearch'&&['deck','deck2','edeck','edeck2'].includes(m.k)){m.sub=true;H.render();return true}
    if(id==='m-lookb'){m.sub=false;H.render();return true}
    if(id==='m-rand'){ui.mpm=null;const p=own({o:m.k==='deck2'?2:1}),hd=M.z[PZ('hand',p)];
      if(!hd.length){mLog('Choose random: the hand is empty.');H.render();return true}
      const c=hd[Math.floor(Math.random()*hd.length)];ui.mrand={uid:c.uid,t:Date.now()};if(!desk())ui.hand=true;
      mLog(`Random card chosen from ${pl2()?'P'+p+"'s":'your'} hand: ${mN(c)} (not discarded).`);H.render();return true}
    if(/^m-look\d+$/.test(id)){ui.mpm=null;ui.mpileView=m.k;ui.msearch=true;ui.mlook=+id.slice(6)||0;mLog(`Looked at ${ui.mlook?'the top '+ui.mlook+' cards':'all the cards'} of ${MZ[m.k].toLowerCase()}.`);H.render();return true}
    if(id==='m-msearch'){ui.mpm=null;ui.mpileView=m.k;ui.msearch=true;ui.mlook=0;H.render();return true}
}
  {const pl=t.closest('[data-mpile]');if(pl&&!t.closest('.modal')){const k=pl.dataset.mpile;
    if(PILE_HIDDEN.includes(k)){const r=pl.getBoundingClientRect();ui.mpm={k,r:[r.left,r.top,r.right,r.bottom]};H.render();return true}
    ui.mpileView=k;ui.msearch=false;H.render();return true}}
  if(id==='m-px'||id==='m-px2'){ui.mpileView=null;ui.mlook=0;H.render();return true}
  if(id==='m-pxs'){const k=ui.mpileView;ui.mpileView=null;ui.mlook=0;mAct(()=>{shuffle(M.z[k]);mLog(`${MZ[k]} shuffled.`)});return true}
  if(id==='m-zx'||id==='m-zx2'||(id==='zbg'&&e.target===t)){ui.mzoom=null;ui.mfull=false;H.render();return true}
  if(id==='m-search'){ui.msearch=!ui.msearch;ui.mlook=0;H.render();return true}
  if(id==='m-undo'){mUndo();return true}
  if(id==='m-camp'){openCamp();H.render();return true}
  if(ui.mcamp){const r=ui.mcamp,keep=()=>{const sc=document.getElementById('cscore'),nt=document.getElementById('cnotes');if(sc)r.score=+sc.value||0;if(nt)r.notes=nt.value};keep();
    if(id==='m-cx'||id==='m-cx2'){ui.mcamp=null;H.render();return true}
    if(t.dataset.cres){r.res=t.dataset.cres;H.render();return true}
    if(t.dataset.cpen){r.pen=Math.max(0,r.pen+ +t.dataset.cpen);H.render();return true}
    if(t.dataset.cfall){const h=t.dataset.cfall;r.fallen=r.fallen.includes(h)?r.fallen.filter(x=>x!==h):[...r.fallen,h];H.render();return true}
    if(t.dataset.cearn){const x=t.dataset.cearn;r.earned=r.earned.includes(x)?r.earned.filter(y=>y!==x):[...r.earned,x];H.render();return true}
    if(id==='m-csave'){const l=campList(),c=l.find(x=>x.id==M.camp.id);if(c){c.played.push({scen:M.scen.name,diff:M.scen.diff,result:r.res,score:r.score,rounds:M.round,date:new Date().toISOString().slice(0,10)});c.penalty=r.pen;c.fallen=r.fallen;c.earned=r.earned;c.notes=r.notes;saveCamps(l)}
      ui.mcamp=null;mLog(`Recorded in the campaign log: ${r.res==='won'?'won':'lost'}, score ${r.score}.`);mSave();location.hash='campaigns';H.render();return true}
    return true}
  const mp=ui.mmull===2?2:1,nextM=()=>{ui.mmull=pl2()&&mp===1?2:false;M.ap=ui.mmull===2?2:1};
  if(id==='m-keep'){ui.mmz=null;mLog(`${pl2()?'P'+mp+' keeps':'You keep'} the opening hand.`);nextM();mSave();H.render();return true}
  if(id==='m-mull2'){mAct(()=>{const dk=PZ('deck',mp),hk=PZ('hand',mp);M.z[dk].push(...M.z[hk]);M.z[hk]=[];shuffle(M.z[dk]);M.z[hk]=M.z[dk].splice(0,6);mLog(`${pl2()?'P'+mp+' takes':'You take'} a mulligan.`);nextM()});return true}
  if(id==='m-ap'){M.ap=3-(M.ap||1);mSave();H.render();return true}
  if(ui.mmull){if(t.dataset.mmz){ui.mmz=+t.dataset.mmz;H.render();return true}if(id==='m-mzx'||id==='m-mzx2'){ui.mmz=null;H.render();return true}if(t.dataset.uid)return true}
  if(id==='m-pickx'){ui.mpick=null;H.render();return true}
  const k=ui.mpileView||(ui.mpm&&ui.mpm.k);if(ui.mpm&&t.closest('.pmenu'))ui.mpm=null;
  const ap=M.ap||1,kb=base(k||'');
  const A={'m-thr-':()=>setThr(ap,thrOf(ap)-1),'m-thr+':()=>setThr(ap,thrOf(ap)+1),'m-ph-':()=>{if((M.step||0)>0){M.step--;return}mPhase(-1);M.step=(PSTEP[M.phase]||[0]).length-1},
    'm-ph+':()=>{const st=PSTEP[M.phase];if(st&&(M.step||0)<st.length-1){M.step=(M.step||0)+1;return}mPhaseNext()},

    'm-collect':()=>{for(const h of bothZ('heroes'))if(mcd(h).type==='Hero')h.res++;mLog('Each hero gains 1 resource.');for(let p=1;p<=(M.np||1);p++)mDraw(1,p)},
    'm-refresh':()=>{for(const c of mAll()){c.exh=false;c.com=false}M.threat++;if(pl2())M.threat2++;mLog(`All cards ready. Threat +1${pl2()?' for each player':''}.`)},
    'm-shadows':()=>{for(const e of bothZ('engaged'))mShadow(e)},
    'm-uncommit':()=>{for(const c of[...bothZ('heroes'),...bothZ('play')])c.com=false},
    'm-draw':()=>mDraw(1),'m-shuf':()=>{shuffle(M.z[k]);mLog(`${MZ[k]} shuffled.`)},
    'm-disctop':()=>{const c=M.z[k][0];if(c)mMove(c,kb==='deck'?'discard':'ediscard')},
    'm-mull':()=>{const dk=PZ('deck',ap),hk=PZ('hand',ap);M.z[dk].push(...M.z[hk]);M.z[hk]=[];shuffle(M.z[dk]);M.z[hk]=M.z[dk].splice(0,6);mLog('Mulligan.')},
    'm-rev':()=>mReveal(k||'edeck'),
    'm-reshuf':()=>{const to=kb==='discard'?PZ('deck',ap):'edeck';M.z[to].push(...M.z[k].map(mclean));M.z[k]=[];shuffle(M.z[to]);mLog(`${MZ[k]} shuffled into ${MZ[to]}.`)}};
  if(A[id]){mAct(A[id]);return true}
  if(t.dataset.mphgo){const[ph,i]=t.dataset.mphgo.split(':');ui.phm=null;mAct(()=>mPhaseGo(ph,+i));return true}
  if(id==='m-stages'){ui.mcm=null;ui.mstage=true;H.render();return true}
  if(id==='m-stx'){ui.mstage=false;H.render();return true}
  if(t.dataset.mstage){const u=+t.dataset.mstage;ui.mstage=false;mAct(()=>mPickStage(u));return true}
  if(id==='m-mfull'){if(ui.mcm){ui.mzoom=ui.mcm.uid;ui.mcm=null}ui.mfull=true;H.render();return true}
  if(t.dataset.mtsel&&ui.mcm){ui.mcm.tok=t.dataset.mtsel;H.render();return true}
  const fromMenu=!!(ui.mcm&&t.closest('.cmenu'));const c=fromMenu?mFind(ui.mcm.uid):ui.mzoom&&mFind(ui.mzoom);
  if(c&&id==='m-mdisc'){ui.mcm=null;mAct(()=>mMove(c,isPlayerCard(c)?'discard':'ediscard'));return true}
  if(c&&fromMenu&&id&&!t.dataset.mtok)ui.mcm=null;
  if(c){
    const Z={'m-exh':()=>{c.exh=!c.exh;if(!c.exh)c.com=false},'m-flip':()=>{if(MC[c.id]&&MC[c.id].length>1&&!mWhere(c).shadowOf)c.side=c.side?0:1;else c.down=!c.down},
      'm-com':()=>{c.com=!c.com;if(c.com)c.exh=true},'m-shd':()=>mShadow(c),'m-det':()=>{const w=mWhere(c);mDetach(c);M.z[w.zone].push(c)},
      'm-stage':()=>mNextStage(),'m-pstage':()=>mPrevStage()};
    if(Z[id]){mAct(Z[id]);if(id==='m-stage'||id==='m-pstage')ui.mzoom=null;H.render();return true}
    if(id==='m-att'){ui.mpick={src:c.uid};ui.mzoom=null;H.render();return true}
    if(t.dataset.mtok){const[key,dv]=t.dataset.mtok.split(':');mAct(()=>{c[key]=(c[key]||0)+ +dv;if(['dmg','res','prog'].includes(key))c[key]=Math.max(0,c[key])});return true}
    if(t.dataset.mmove){const[z2,how]=t.dataset.mmove.split(':');ui.mzoom=null;mAct(()=>{mMove(c,z2,how==='top');if(how==='shuffle'){shuffle(M.z[z2]);mLog(`${MZ[z2]} shuffled.`)}});return true}
    if(t.dataset.mpinc||t.dataset.mpdec){const u=+(t.dataset.mpinc||t.dataset.mpdec),h=mFind(u),d=t.dataset.mpinc?1:-1,n=(ui.alloc[u]||0)+d,sum=Object.values(ui.alloc).reduce((a,b)=>a+b,0);
      if(n>=0&&n<=h.res&&sum+d<=(mcd(c).cost||0))ui.alloc[u]=n;H.render();return true}
    if(t.dataset.mplay){const pay=t.dataset.mplay==='pay',t2=mcd(c).type;ui.mzoom=null;
      mAct(()=>{if(pay)for(const[u,n]of Object.entries(ui.alloc)){const h=mFind(u);if(h&&n)h.res-=n}
        mLog(`You play ${mN(c)}${pay&&mcd(c).cost?' (paid)':''}.`);
        const host=ui.mhost&&mFind(ui.mhost);
        if(t2==='Event')mMove(c,'discard');else if(t2==='Attachment'&&host)mAttach(c,host);else if(t2==='Attachment'){mDetach(c);M.z[PZ('play',own(c))].push(c)}else mMove(c,'play')});
      if(t2==='Attachment'&&!(ui.mhost&&mFind(ui.mhost))){ui.mpick={src:c.uid}}ui.mhost=null;H.render();return true}}
  if(t.dataset.uid){const c2=mFind(t.dataset.uid);if(!c2)return true;
    if(ui.mpick){const src=mFind(ui.mpick.src);if(src&&c2!==src&&!t.closest('.modal')){ui.mpick=null;mAct(()=>mAttach(src,c2));return true}}
    {const w=mWhere(c2),hand=w&&(w.zone==='hand'||w.zone==='hand2')&&!w.host;
     if(w&&!hand&&!t.closest('.modal')&&(w.host||w.shadowOf||!OUT.includes(w.zone))){const r=t.getBoundingClientRect();ui.mcm={uid:c2.uid,r:[r.left,r.top,r.right,r.bottom],tok:ui.mcm&&ui.mcm.tok};ui.mzoom=null;H.render();return true}}
    mOpenPlay(c2,null);return true}
  if(t.closest('.pile')&&t.closest('[data-mpile]')){ui.mpileView=t.closest('[data-mpile]').dataset.mpile;H.render();return true}
  return false}
// hold the phase button (or right-click it) for the list of phases
{let tm=0,held=false;const open=el=>{const r=el.getBoundingClientRect();ui.phm={x:Math.max(6,Math.min(r.left,innerWidth-250)),y:r.bottom+6};H.render()};
 document.addEventListener('pointerdown',e=>{const b=e.target.closest('.phpill');if(!b)return;held=false;clearTimeout(tm);tm=setTimeout(()=>{held=true;open(b)},450)});
 ['pointerup','pointercancel','pointerleave'].forEach(ev=>document.addEventListener(ev,()=>clearTimeout(tm),true));
 document.addEventListener('click',e=>{if(held&&e.target.closest('.phpill')){held=false;e.stopPropagation();e.preventDefault()}},true);
 document.addEventListener('contextmenu',e=>{const b=e.target.closest('.phpill');if(!b)return;e.preventDefault();open(b)})}
// drag and drop with the mouse: the card follows the pointer and a dashed box shows where it will go.
// Drop on a zone to move it there, or on another card to attach it.
const DG={};
function dgTarget(x,y){const el=document.elementFromPoint(x,y);if(!el)return null;const c=mFind(DG.uid);
  const onCard=el.closest('[data-uid]'),host=onCard&&mFind(onCard.dataset.uid);
  if(host&&host!==c&&!onCard.closest('.pile')&&!onCard.closest('[data-zone^="hand"]')&&!onCard.closest('.att'))return{host,el:onCard};
  const z=el.closest('[data-zone]');return z?{zone:z.dataset.zone,el:z}:null}
function dgShow(tg){let ph=document.getElementById('dropph');
  if(!tg){if(ph)ph.style.display='none';return}
  if(!ph){ph=document.createElement('div');ph.id='dropph';document.body.appendChild(ph)}
  const w=DG.w,h=DG.h;let r;
  if(tg.host){const b=tg.el.getBoundingClientRect();r={l:b.left-4,t:b.top-4,w:b.width+8,h:b.height+8};ph.className='att'}
  else{ph.className='';const pile=tg.el.classList.contains('pile')?tg.el:tg.el.querySelector('.pile');
    if(pile){const b=pile.getBoundingClientRect();r={l:b.left,t:b.top,w:b.width,h:b.height}}
    else{const zr=tg.el.getBoundingClientRect(),row=tg.el.querySelector('.row')||tg.el,rr=row.getBoundingClientRect();
      const slots=[...row.children].filter(x=>x.classList.contains('slot')&&!x.querySelector(`[data-uid="${DG.uid}"]`));
      const last=slots[slots.length-1],lb=last&&last.getBoundingClientRect();
      let l=lb?lb.right+8:rr.left+2;l=Math.max(zr.left+6,Math.min(l,zr.right-w-6));
      const t=Math.max(zr.top+14,Math.min(rr.bottom-h,zr.bottom-h-4));r={l,t,w,h}}}
  Object.assign(ph.style,{display:'block',left:r.l+'px',top:r.t+'px',width:r.w+'px',height:r.h+'px'})}
function dgEnd(drop){const ph=document.getElementById('dropph');if(ph)ph.remove();if(DG.ghost)DG.ghost.remove();if(DG.src)DG.src.classList.remove('dragsrc');
  document.documentElement.classList.remove('dragging');const tg=drop&&DG.on?dgTarget(drop.x,drop.y):null,c=mFind(DG.uid);
  const was=DG.on;for(const k in DG)delete DG[k];
  if(was){const eat=e=>{e.stopPropagation();e.preventDefault()};addEventListener('click',eat,{capture:true,once:true});setTimeout(()=>removeEventListener('click',eat,{capture:true}),60)}
  if(!tg||!c)return;
  const wh=mWhere(c);
  if(wh&&(wh.zone==='hand'||wh.zone==='hand2')&&!wh.host&&isPlayerCard(c)&&(tg.host||['play','play2','heroes','heroes2'].includes(tg.zone))){
    mOpenPlay(c,tg.host?tg.host.uid:null);return}
  if(tg.host)mAct(()=>mAttach(c,tg.host));
  else if(mWhere(c).zone!==tg.zone||['deck','edeck','deck2','edeck2'].includes(tg.zone))mAct(()=>mMove(c,tg.zone,['deck','edeck','deck2','edeck2'].includes(tg.zone)))}
document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('.board'))e.preventDefault()});
document.addEventListener('pointerdown',e=>{if(ui.mode!=='manual'||!M||e.pointerType!=='mouse'||e.button!==0||route()!=='table')return;
  const t=e.target.closest('[data-uid]');if(!t||t.closest('.modal,.pmenu,.mullbox'))return;
  DG.uid=t.dataset.uid;DG.x=e.clientX;DG.y=e.clientY;DG.src=t});
document.addEventListener('pointermove',e=>{if(!DG.uid)return;
  if(!DG.on){if(Math.hypot(e.clientX-DG.x,e.clientY-DG.y)<6)return;
    const b=DG.src.getBoundingClientRect(),g=DG.src.cloneNode(true);g.removeAttribute('data-uid');g.querySelectorAll('[data-uid]').forEach(x=>x.removeAttribute('data-uid'));
    g.id='dragghost';g.className=DG.src.className+' ghostc';const W=DG.src.closest('.slot.exh')&&!DG.src.classList.contains('att')?b.height:b.width,Hh=DG.src.closest('.slot.exh')&&!DG.src.classList.contains('att')?b.width:b.height;
    Object.assign(g.style,{width:W+'px',height:Hh+'px'});g.style.setProperty('--ch',Math.max(W,Hh)+'px');g.style.setProperty('--cw',Math.min(W,Hh)+'px');DG.w=W;DG.h=Hh;DG.ox=Math.min(W*.5,e.clientX-b.left);DG.oy=Math.min(Hh*.5,e.clientY-b.top);
    document.body.appendChild(g);DG.ghost=g;DG.on=true;DG.src.classList.add('dragsrc');document.documentElement.classList.add('dragging');hideHov&&hideHov()}
  DG.ghost.style.transform=`translate(${e.clientX-DG.ox}px,${e.clientY-DG.oy}px) rotate(2deg)`;dgShow(dgTarget(e.clientX,e.clientY))});
document.addEventListener('pointerup',e=>{if(!DG.uid)return;dgEnd({x:e.clientX,y:e.clientY})});
document.addEventListener('pointercancel',()=>{if(DG.uid)dgEnd(null)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&DG.on)dgEnd(null)});
// hook used only by the automatic tests (?test in the address)
if(/[?&]test\b/.test(location.search))window.__mk={mNew:(...a)=>mNew(...a),get MC(){return MC},get M(){return M},get SC(){return SC},needCards:()=>needCards()};
