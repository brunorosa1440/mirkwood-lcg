// ===== Interface =====
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SPH={Leadership:'#8d4cb4',Tactics:'#b8392f',Spirit:'#3a90cc',Lore:'#3f9450',Neutral:'#8c8778',Baggins:'#c9a227',Fellowship:'#c9a227'};
const icon=t=>String(t||'').replace(/\[(\w+)\]/g,(m,k)=>({willpower:'WP',attack:'ATK',defense:'DEF',threat:'Threat',tactics:'Tactics',spirit:'Spirit',leadership:'Leadership',lore:'Lore'}[k]||k));
// small original icons
const I={
  threat:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.2 6.3L18 4.5l-.6 7L22 9.6 18.7 19H5.3L2 9.6l4.6 1.9-.6-7 3.8 3.8z"/><rect x="5" y="20.2" width="14" height="2" rx="1" fill="currentColor"/></svg>',
  will:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1"/></g></svg>',
  atk:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 4l11 11M20 4L9 15M13 17l4 4M11 17l-4 4M15.5 13.5l3 3M8.5 13.5l-3 3"/></g></svg>',
  def:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z"/></svg>'};
const GLYPH={Tactics:'<path d="M12 3v13M8 12.5h8M12 16v5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
  Spirit:'<g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/></g>',
  Leadership:'<path d="M7 3v18M7 4h11l-3 4 3 4H7" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" fill="none"/>',
  Lore:'<path d="M5 19C5 10 11 5 19 5c0 8-6 14-14 14zM5 19l8-8" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  Neutral:'<circle cx="12" cy="12" r="5" fill="currentColor"/>'};
const coin=sp=>`<span class="coin" style="--sc:${SPH[sp]||'#8c8778'}"><svg viewBox="0 0 24 24" aria-hidden="true">${GLYPH[sp]||GLYPH.Neutral}</svg></span>`;
const ED={
  'Revised Core Set':['Passage Through Mirkwood','Journey Along the Anduin','Escape from Dol Guldur','The Oath','The Caves of Nibin-Dûm'],
  'Core Set':['Passage Through Mirkwood','Journey Along the Anduin','Escape from Dol Guldur'],
  'Two-Player Limited Edition Starter':['The Oath','The Caves of Nibin-Dûm'],
  'Shadows of Mirkwood':['The Hunt for Gollum','Conflict at the Carrock','A Journey to Rhosgobel','The Hills of Emyn Muil','The Dead Marshes','Return to Mirkwood'],
  'Dwarrowdelf':['The Redhorn Gate','Road to Rivendell','The Watcher in the Water','The Long Dark','Foundations of Stone','Shadow and Flame'],
  'Against the Shadow':["The Steward's Fear",'The Drúadan Forest','Encounter at Amon Dîn','Assault on Osgiliath','The Blood of Gondor','The Morgul Vale'],
  'The Ring-maker':['The Dunland Trap','The Three Trials','Trouble in Tharbad','The Nîn-in-Eilph',"Celebrimbor's Secret",'The Antlered Crown'],
  'Angmar Awakened':['The Wastes of Eriador','Escape from Mount Gram','Across the Ettenmoors','The Treachery of Rhudaur','The Battle of Carn Dûm','The Dread Realm'],
  'Dream-chaser':['Voyage Across Belegaer','The Fate of Númenor','Raid on the Grey Havens','Flight of the Stormcaller','The Thing in the Depths','Temple of the Deceived','The Drowned Ruins','A Storm on Cobas Haven','The City of Corsairs'],
  'Haradrim':['The Mûmakil','Race Across Harad','Beneath the Sands','The Black Serpent','The Dungeons of Cirith Gurat','The Crossings of Poros'],
  'Ered Mithrin':['The Wilds of Rhovanion','The Withered Heath','Roam Across Rhovanion','Fire in the Night','The Ghost of Framsburg','Mount Gundabad','The Fate of Wilderland'],
  'Vengeance of Mordor':['A Shadow in the East','Wrath and Ruin','The City of Ulfast','Challenge of the Wainriders','Under the Ash Mountains','The Land of Sorrow','The Fortress of Nurn']};
const EDCOL={'Shadows of Mirkwood':'#1f4a2a','Dwarrowdelf':'#4a3220','The Ring-maker':'#3b2559','Dream-chaser':'#173a5c','Haradrim':'#5a1c1c','Ered Mithrin':'#4b4a2a','Vengeance of Mordor':'#4a1f12'};
const AUTO_SCEN='Passage Through Mirkwood',AUTO_DECK='starterRohan';
let SC=null,MC=null;
const loadJSON=u=>fetch(u).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()});
loadJSON('data/scenarios.json').then(d=>{SC=d;H.render()}).catch(()=>{SC=false;H.render()});
let CP=null;loadJSON('data/campaigns.json').then(d=>{CP=d;H.render()}).catch(()=>{CP=false});
const campSetFor=name=>CP&&CP.sets.find(x=>x.scen.includes(name));
function campList(){try{return JSON.parse(localStorage.getItem('mk.camps')||'[]')}catch(e){return[]}}
function saveCamps(l){try{localStorage.setItem('mk.camps',JSON.stringify(l))}catch(e){}}
const campScore=c=>c.played.filter(x=>x.result==='won').reduce((t,x)=>t+(+x.score||0),0);
function pageCampaigns(){
  const l=campList();
  const how=`<details class="how" ${l.length?'':'open'}><summary>How campaigns work</summary><ul>
   <li>A campaign is a set of scenarios played in order with the same heroes. Each one has a <b>campaign card</b>: its front says what to do at setup, its back (the resolution) says what you earn or suffer when you win.</li>
   <li>What you earn is kept in the <b>campaign log</b>: <b>boons</b> (good cards for the players), <b>burdens</b> (bad cards added to the encounter deck), <b>fallen heroes</b> (they cannot be used again) and the <b>threat penalty</b> (added to your starting threat, usually +1 for each hero you replace).</li>
   <li>If you lose a scenario you can play it again; you only move on when you win. Your campaign score is the total of the scores of the scenarios you won — lower is better.</li>
   <li>To start: pick a scenario marked Campaign on the Play page (the first one of its set), set Campaign mode to Yes, and choose New campaign. When the game ends, press Campaign in the bottom bar to record the result.</li>
   <li>Campaign sets available: ${CP?CP.sets.map(x=>esc(x.name)).join(', '):'…'}.</li></ul></details>`;
  const card=c=>{const cs=CP&&CP.sets.find(x=>x.id===c.set);const won=new Set(c.played.filter(x=>x.result==='won').map(x=>x.scen));const nx=cs&&cs.scen.find(x=>!won.has(x));
    return `<section class="camp"><div class="camph"><div><b>${esc(c.name)}</b><small>${esc(cs?cs.name:c.set)} · ${esc((c.decks||[]).join(' + '))} · ${c.diff||'Normal'}</small></div><span class="chip">Score ${campScore(c)}</span></div>
     ${cs?`<ol class="cprog">${cs.scen.map(x=>{const r=[...c.played].reverse().find(y=>y.scen===x);return `<li class="${won.has(x)?'won':r?'lost':''}">${esc(x)}${r?` <small>${won.has(x)?'won':'lost'} · score ${r.score}</small>`:''}</li>`}).join('')}</ol>`:''}
     <p><b>Threat penalty:</b> +${c.penalty||0}${c.fallen.length?` · <b>Fallen heroes:</b> ${esc(c.fallen.join(', '))}`:''}</p>
     ${c.earned.length?`<p><b>Boons and burdens:</b> ${c.earned.map(id=>esc(mdef(id).name)).join(', ')}</p>`:''}${c.notes?`<p class="muted">${esc(c.notes)}</p>`:''}
     <div class="btns">${ui.cdelArm==c.id?'<span class="bad">Tap again to delete this log</span>':''}<button class="ghost sm" data-cdel="${c.id}">Delete</button>${nx?`<button class="gold sm" data-cnext="${c.id}">Play ${esc(nx)}</button>`:'<span class="muted">Campaign complete</span>'}</div></section>`};
  return `<main class="page"><h1>Campaigns</h1><p class="lede">Your campaign logs. They are kept on this device.</p>${how}${l.length?l.slice().reverse().map(card).join(''):'<p class="muted">No campaigns yet.</p>'}</main>`}
const needCards=()=>MC?Promise.resolve(MC):loadJSON('data/cards.json').then(d=>{MC=d;return d});
function mdef(id,s=0){const c=MC&&MC[id];if(c)return c[s]||c[0];const x=CARDS[id];return x?(Array.isArray(x)?x[s]||x[0]:x):{name:'Unknown card',type:'?',img:''}}
const deckAuto=d=>[...d.heroes,...d.cards.map(x=>x[0])].every(id=>IMPLEMENTED.has(mdef(id).name));
const ui={mode:'manual',mzoom:null,mpileView:null,mpick:null,msearch:false,bAll:true,bq:'',open:{'Core Set':true},q:'',hand:false,log:false,min:false,sel:new Set(),zoom:null,deckView:null,setup:null,build:null,alloc:{},pile:null};
let pending=null;
const onBoard=c=>G&&(isChar(c)||G.staging.includes(c)||G.engaged.includes(c)||G.active===c);
const desk=()=>matchMedia('(min-width:1000px) and (min-height:640px)').matches;
H.ask=cfg=>new Promise(res=>{
  pending={...cfg,res};ui.sel=new Set();ui.min=false;
  if(cfg.kind==='pick'){pending.inline=cfg.cands.every(onBoard);if(pending.inline&&cfg.cands.some(c=>G.allies.includes(c)))ui.hand=false}
  if(cfg.kind==='pay')ui.alloc=Object.fromEntries(defaultAlloc(cfg.card,cfg.cost));
  if(cfg.kind==='window'||cfg.kind==='pay'||pending.inline)ui.zoom=null;
  H.render()});
H.openHand=()=>{ui.hand=true};
H.onEnd=()=>{pending=null;try{localStorage.removeItem('mk.save')}catch(e){}};
const resolve=v=>{const p=pending;pending=null;ui.zoom=null;p.res(v)};

// ---------- cards ----------
const TYPE_LABEL=d=>d.type==='Quest'?`Quest · stage ${d.cost}${d.side||''}`:d.type;
function face(d){
  const col=SPH[d.sphere]||(d.type==='Enemy'?'#6d2a22':d.type==='Location'?'#4d5a3a':d.type==='Treachery'?'#4b3a5c':'#5b5145');
  const st=[];
  if(d.type==='Hero')st.push(['Threat',d.cost]);else if(d.cost!=null&&d.type!=='Quest')st.push(['Cost',d.cost]);
  if(d.eng!=null)st.push(['Engage',d.eng]);if(d.thr!=null&&d.type!=='Hero')st.push(['Threat',d.thr]);
  for(const[k,l]of[['w','WP'],['a','ATK'],['d','DEF'],['hp','HP'],['qp','QP']])if(d[k]!=null)st.push([l,d[k]]);
  return `<div class="face" style="--sc:${col}"><b class="nm">${d.unique?'◆ ':''}${esc(d.name)}</b><i class="ty">${esc(TYPE_LABEL(d))}${d.sphere?' · '+esc(d.sphere):''}</i>
  <div class="st">${st.map(([l,v])=>`<span><small>${l}</small>${v}</span>`).join('')}</div>
  ${d.traits?.length?`<i class="tr">${esc(d.traits.join('. '))}.</i>`:''}<p class="tx">${esc(icon([d.kw,d.text].filter(Boolean).join(' ')))}</p>${d.shadow?`<p class="tx sh">${esc(icon(d.shadow))}</p>`:''}</div>`}
const imgTag=d=>`<img src="${IMGBASE+d.img}" alt="" decoding="async" onerror="this.remove()">`;
const backTag=k=>`<div class="back ${k}"><span>${k==='encounter'?'Encounter':'Player'}</span><img src="${BACKS[k]}" alt="" onerror="this.remove()"></div>`;
function cardEl(c,o={}){
  const d=c.d,P=pending,inl=P&&P.kind==='pick'&&P.inline;
  const cand=inl&&P.cands.includes(c),sel=(o.sel||cand&&ui.sel.has(c.uid)),focus=P&&P.card===c&&inl;
  const cls=['card',d.type==='Quest'?'wide':'',c.exh?'exh':'',c.committed?'com':'',o.hl?'hl':'',sel?'sel':'',cand&&!sel?'cand':'',focus?'focus':''].join(' ');
  const b=[];
  const ch=G&&isChar(c);
  if(ch&&stat(c,'w')!==(d.w||0))b.push(`<em class="bd wp" title="Willpower (printed ${d.w||0})">${I.will}${stat(c,'w')}</em>`);
  if(G&&isHero(c))b.push(`<em class="bd res" title="Resources">${coin(d.sphere)}${c.res}</em>`);
  else if(c.res)b.push(`<em class="bd res" title="Resources">${coin('Neutral')}${c.res}</em>`);
  if(c.dmg)b.push(`<em class="bd dmg" title="Damage">${c.dmg}</em>`);if(c.prog)b.push(`<em class="bd prg" title="Progress">${c.prog}</em>`);
  if(c.committed)b.push('<em class="bd com">Quest</em>');
  if(o.thr&&G&&stat(c,'thr')!==(d.thr||0))b.push(`<em class="bd thr" title="Threat">${I.threat}${stat(c,'thr')}</em>`);
  if(o.atk&&G)b.push(`<em class="bd atk" title="Attack">${I.atk}${stat(c,'a')}</em>`);
  if(o.note)b.push(`<em class="bd note">${esc(o.note)}</em>`);
  const att=(c.att||[]).map((a,i)=>`<div class="att" data-uid="${a.uid}" style="--i:${i}">${a.exh?'<i class="ax">exhausted</i>':''}<b>${esc(N(a))}</b>${imgTag(a.d)}</div>`).join('');
  const sh=(c.shadow||[]).map(s=>`<div class="shd" data-uid="${s.uid}">${s.up?`<b>${esc(N(s))}</b>${imgTag(s.d)}`:backTag('encounter')}</div>`).join('');
  return `<div data-k="s${c.uid}" class="slot ${c.exh?'exh':''} ${d.type==='Quest'?'wide':''} ${G&&isHero(c)?'hero':''}" style="--n:${(c.att||[]).length}">${att}<div class="${cls}" data-uid="${c.uid}">${face(d)}${imgTag(d)}${b.join('')}</div>${sh}</div>`}
function pile(list,k,label){return `<div class="pile" data-pile="${label}">${list.length?(k==='up'?cardEl(list[list.length-1]):backTag(k)):'<div class="empty"></div>'}<em class="bd cnt">${list.length}</em></div>`}
function allInst(){if(!G)return[];const z=[...G.heroes,...G.allies,...G.hand,...G.staging,...G.engaged,...G.discard,...G.ediscard,...G.victory,G.active,G.quest].filter(Boolean);
  for(const c of[...z])z.push(...(c.att||[]),...(c.shadow||[]));if(pending?.cands)z.push(...pending.cands);if(pending?.card)z.push(pending.card);if(pending?.cards)z.push(...pending.cards);return z}
const find=uid=>(ui.mode==='manual'&&M&&mFind(uid))||allInst().find(c=>c.uid===+uid)||(G&&[...G.deck,...G.edeck].find(c=>c.uid===+uid));

// ---------- pages ----------
function route(){const h=location.hash.slice(1);return['play','decks','library','builder','campaigns','account','table'].includes(h)?h:'play'}
function nav(){const r=route();return `<header class="top"><b class="brand">Mirkwood<span>LCG</span><small class="ver" title="Version of the page you have loaded">v/*VER*/</small></b><nav>${[['play','Play'],['decks','Decks'],['library','Deck database'],['builder','Deck builder'],['campaigns','Campaigns'],['account',(accGet()||{}).name?'☺ '+accGet().name:'Account']].map(([h,l])=>`<a href="#${h}" class="${r===h?'on':''}">${l}</a>`).join('')}${(ui.mode==='manual'?M:G&&!G.over)?`<a href="#table" class="${r==='table'?'on':''} live">Table</a>`:''}</nav></header>`}
function scenGroups(){
  if(!SC)return null;if(SC._g)return SC._g;const g=new Map();
  for(const v of SC.scenarios){if(!g.has(v.cycle))g.set(v.cycle,new Map());const m=g.get(v.cycle);if(!m.has(v.name))m.set(v.name,{});m.get(v.name)[v.diff]=v}
  return SC._g=g}
const variants=name=>{const g=scenGroups();if(!g)return null;for(const m of g.values())if(m.has(name))return m.get(name);return null};
// difficulty from the LOTR LCG Quest Companion: [official FFG difficulty, user rating], both out of 10
const DIFF={"Passage Through Mirkwood": [1, 2.4], "Journey Along the Anduin": [4, 5.5], "Escape from Dol Guldur": [7, 7.7], "The Hunt for Gollum": [4, 4.2], "Conflict at the Carrock": [7, 6.2], "A Journey to Rhosgobel": [6, 5.9], "The Hills of Emyn Muil": [4, 2.8], "The Dead Marshes": [5, 4.1], "Return to Mirkwood": [7, 7.1], "Peril In Pelargir": [5, 6.5], "Into the Pit": [5, 4.7], "The Seventh Level": [3, 4.2], "Flight from Moria": [7, 6.0], "The Redhorn Gate": [6, 5.4], "Road to Rivendell": [4, 5.2], "The Watcher in the Water": [7, 6.1], "The Long Dark": [7, 3.8], "Foundations of Stone": [6, 5.8], "Shadow and Flame": [8, 7.6], "Into Ithilien": [4, 7.7], "The Siege of Cair Andros": [7, 8.2], "We Must Away, Ere Break of Day": [null, 6.4], "Over the Misty Mountains Grim": [null, 5.5], "Dungeons Deep and Caverns Dim": [null, 6.3], "Flies and Spiders": [null, 6.1], "The Lonely Mountain": [null, 7.1], "The Battle of Five Armies": [null, 7.3], "The Massing at Osgiliath": [null, 7.1], "The Battle of Lake-town": [null, 8.8], "The Steward's Fear": [5, 6.5], "The Drúadan Forest": [6, 5.4], "Encounter at Amon Dîn": [5, 3.0], "Assault on Osgiliath": [8, 4.9], "The Blood of Gondor": [7, 6.0], "A Shadow of the Past": [null, 6.1], "The Morgul Vale": [7, 7.7], "Flight to the Ford": [null, 5.6], "The Stone of Erech": [null, 6.5], "Fords of Isen": [5, 5.8], "To Catch an Orc": [4, 6.7], "Into Fangorn": [6, 4.4], "The Dunland Trap": [7, 7.5], "The Three Trials": [5, 7.0], "Trouble in Tharbad": [4, 3.9], "The Nîn-in-Eilph": [4, 7.1], "Celebrimbor's Secret": [6, 5.7], "The Ring Goes South": [null, 6.1], "Journey in the Dark": [null, 8.0], "Breaking of the Fellowship": [null, 7.2], "The Antlered Crown": [7, 6.9], "The Old Forest": [null, 5.7], "Fog on the Barrow-downs": [null, 7.4], "Intruders in Chetwood": [4, 5.8], "The Weather Hills": [5, 6.3], "Deadmen's Dike": [7, 7.5], "Mount Doom": [null, 9.2], "The Uruk-hai": [null, 6.2], "Helm's Deep": [null, 8.1], "The Road to Isengard": [null, 6.6], "The Wastes of Eriador": [6, 7.1], "Escape from Mount Gram": [5, 3.5], "The Passage of the Marshes": [null, 6.3], "Journey to the Cross-roads": [null, 8.3], "Shelob's Lair": [null, 7.8], "The Ruins of Belegost": [null, 8.6], "Across the Ettenmoors": [4, 4.2], "The Treachery of Rhudaur": [5, 6.3], "The Battle of Carn Dûm": [8, 9.2], "The Tower of Cirith Ungol": [null, 7.4], "The Dread Realm": [7, 8.1], "Murder at the Prancing Pony": [null, 7.6], "Flight of the Stormcaller": [6, 6.1], "The Thing in the Depths": [5, 5.8], "Temple of the Deceived": [4, 4.1], "Attack on Dol Guldur": [null, 8.9], "Voyage Across Belegaer": [5, 5.1], "The Drowned Ruins": [6, 5.0], "Raid on the Grey Havens": [6, 7.4], "The Fate of Númenor": [5, 4.2], "The Passing of the Grey Company": [null, 6.5], "The Siege of Gondor": [null, 6.5], "The Battle of the Pelennor Fields": [null, 8.1], "The Siege of Annúminas": [null, 8.2], "A Storm on Cobas Haven": [7, 7.5], "The City of Corsairs": [null, 7.5], "Escape from Umbar": [5, 5.6], "The Mûmakil": [4, 4.9], "Race Across Harad": [6, 7.0], "Desert Crossing": [6, 5.8], "The Long Arm of Mordor": [7, 6.3], "The Black Gate Opens": [null, 9.2], "Beneath the Sands": [5, 6.0], "The Black Serpent": [8, 7.0], "The Dungeons of Cirith Gurat": [7, 7.1], "The Crossings of Poros": [null, 7.9], "Journey Up the Anduin": [5, 6.4], "Lost in Mirkwood": [5, 5.3], "The King's Quest": [5, 7.2], "The Withered Heath": [6, 7.1], "Roam Across Rhovanion": [5, 6.2], "The Oath": [null, 3.5], "The Caves of Nibin-Dûm": [null, 5.0], "Fire in the Night": [7, 8.3], "The Ghost of Framsburg": [5, 5.3], "Mount Gundabad": [8, 7.0], "The Fate of Wilderland": [6, 6.2], "The River Running": [6, 7.0], "Danger in Dorwinion": [5, 6.0], "Temple of Doom": [7, 8.5], "Escape from Khazad-dûm": [null, 5.5], "Wrath and Ruin": [7, 6.8], "The City of Ulfast": [6, 7.5], "Challenge of the Wainriders": [5, 7.0], "Under the Ash Mountains": [7, 8.2], "The Land of Sorrow": [9, 8.1], "The Fortress of Nurn": [10, 9.0], "The Hunt for the Dreadnaught": [null, 5.0], "A Knife in the Dark": [null, 6.8]};
const stars=v=>`<span class="stars" role="img" aria-label="${v} out of 10"><i style="width:${v*10}%"></i></span>`;
const diffRows=n=>{const d=DIFF[n];if(!d)return'';return `<div class="drows">${d[0]!=null?`<div><span>Official difficulty (${d[0]})</span>${stars(d[0])}</div>`:''}<div><span>User rating (${d[1]})</span>${stars(d[1])}</div></div>`};
const diffTag=n=>{const d=DIFF[n];return d?`<span class="dtag" title="Official difficulty · user rating">${d[0]!=null?'Official '+d[0]+' · ':''}Users ${d[1].toFixed(1)}</span>`:''};
function pagePlay(){
  const q=ui.q.toLowerCase(),g=scenGroups();
  let groups;
  if(g)groups=[...g.entries()].map(([ed,m])=>{const l=[...m.keys()].filter(s=>!q||s.toLowerCase().includes(q)||ed.toLowerCase().includes(q));if(!l.length)return'';
    const open=ui.open[ed]||q,auto=l.includes(AUTO_SCEN);
    return `<section class="ed ${open?'open':''}" style="--ec:${EDCOL[ed]||'#2a2724'}"><button class="edh" data-ed="${esc(ed)}"><i class="dot ${auto?'on':''}"></i>${esc(ed)}<span class="chev">${open?'▲':'▼'}</span></button>
      ${open?`<div class="scen">${l.map(s=>`<button class="sc" data-scen="${esc(s)}"><span class="scn">${esc(s)}<span class="tags">${diffTag(s)}${histTag(s)}</span></span><small>${campSetFor(s)?'Campaign':''}</small></button>`).join('')}</div>`:''}</section>`}).join('');
  else if(SC===null)groups='<p class="muted">Loading scenarios…</p>';
  else groups='<p class="bad">Could not load the scenario list. Check your connection and reload.</p>';
  return `<main class="page"><h1>Play</h1><p class="lede">Pick a scenario and play it on a free table: you reveal, move, exhaust and place tokens yourself, with any scenario and any deck, alone or two-handed. Scenarios marked Campaign can also be played as a campaign.</p>
  <input class="search" id="q" placeholder="Search scenarios…" value="${esc(ui.q)}">${groups}
  ${offlinePanel()}
  <details class="how"><summary>How to play</summary><ul><li>tap any card for its actions: exhaust, flip, tokens, commit to the quest, attach, deal a shadow, or move it to another zone. Tap a deck for draw, reveal, search and shuffle. On a computer you can also drag cards between zones, or onto another card to attach. The arrows in the bottom bar change the phase; ↶ undoes your last action.</li></ul></details></main>`}
function deckList(){let c=[];try{c=JSON.parse(localStorage.getItem('mk.decks')||'[]')}catch(e){}return c}
function saveDecks(l){try{localStorage.setItem('mk.decks',JSON.stringify(l))}catch(e){}}
const deckSize=d=>d.cards.reduce((t,[,q])=>t+q,0);
const PLURAL={Ally:'Allies',Attachment:'Attachments',Event:'Events',Hero:'Heroes'};
function heroStrip(ids){return `<div class="hstrip">${ids.map(id=>{const d=mdef(id);return `<div class="hmini" style="--sc:${SPH[d.sphere]}"><b>${esc(d.name)}</b>${imgTag(d)}</div>`}).join('')}</div>`}
function pageDecks(){
  if(ui.deckView){const d=ui.deckView,groups={};for(const[id,q]of d.cards){const x=mdef(id);(groups[x.type]=groups[x.type]||[]).push([x,q,id])}
    return `<main class="page"><button class="ghost" id="back">← Decks</button><h1>${esc(d.name)}</h1><p class="lede">${deckSize(d)} cards · starting threat ${d.heroes.reduce((t,id)=>t+mdef(id).cost,0)}</p>${heroStrip(d.heroes)}
    ${['Ally','Attachment','Event'].filter(t=>groups[t]).map(t=>`<h2>${PLURAL[t]} <small>${groups[t].reduce((a,[,q])=>a+q,0)}</small></h2><div class="grid">${groups[t].map(([x,q,id])=>`<div class="tile" data-def="${id}"><div class="card">${face(x)}${imgTag(x)}</div><em class="bd cnt">×${q}</em></div>`).join('')}</div>`).join('')}</main>`}
  const st=Object.entries(STARTERS).map(([k,d])=>{const ok=k===AUTO_DECK;return `<div class="deck" data-deck="${k}">${heroStrip(d.heroes)}<b>${esc(d.name.replace('Core Set — ','Core Set: '))}</b><small>${deckSize(d)} cards · ${esc(d.heroes.map(id=>mdef(id).name).join(', '))}</small></div>`}).join('');
  const my=deckList().map((d,i)=>`<div class="deck" data-my="${i}">${heroStrip(d.heroes)}<b>${esc(d.name)}</b><small>${deckSize(d)} cards · Custom</small></div>`).join('');
  return `<main class="page"><h1>Decks</h1><p class="lede">Official starter decks, and the decks you build or import.</p><div class="decks">${st}</div>
  <h2>Your decks</h2>${my?`<div class="decks">${my}</div>`:'<p class="muted">No decks yet. Build one in the Deck builder.</p>'}</main>`}
function pool(){const ids=new Set();for(const d of Object.values(STARTERS))for(const id of[...d.heroes,...d.cards.map(x=>x[0])])ids.add(id);return[...ids].map(id=>[id,mdef(id)])}
function allPlayerCards(){if(!MC)return[];if(allPlayerCards.c)return allPlayerCards.c;
  return allPlayerCards.c=Object.entries(MC).filter(([,v])=>v[0].back==='player'&&['Hero','Ally','Attachment','Event','Player Side Quest'].includes(v[0].type)).map(([id,v])=>[id,v[0]]).sort((a,b)=>a[1].name.localeCompare(b[1].name))}
function pageBuilder(){
  const b=ui.build||(ui.build={name:'New deck',heroes:[],cards:{}});
  const n=Object.values(b.cards).reduce((a,v)=>a+v,0),thr=b.heroes.reduce((t,id)=>t+(mdef(id).cost||0),0);
  const tile=([id,d])=>{const q=d.type==='Hero'?(b.heroes.includes(id)?1:0):(b.cards[id]||0);
    return `<div class="tile ${q?'pick':''}" data-def="${id}"><div class="card">${face(d)}${imgTag(d)}</div><div class="qty"><button data-dec="${id}" aria-label="Fewer">−</button><b>${q}</b><button data-inc="${id}" aria-label="More">+</button></div>${ui.bAll&&d.pack?`<small class="tpk">${esc(d.pack)}</small>`:''}</div>`};
  let body;
  if(!ui.bAll){const P=pool().filter(([,d])=>IMPLEMENTED.has(d.name));
    body=['Hero','Ally','Attachment','Event'].map(t=>`<h2>${PLURAL[t]}</h2><div class="grid">${P.filter(([,d])=>d.type===t).map(tile).join('')}</div>`).join('')}
  else if(!MC){needCards().then(()=>H.render()).catch(()=>{});body='<p class="muted">Loading all cards…</p>'}
  else{const q=ui.bq.trim().toLowerCase(),A=allPlayerCards().filter(([,d])=>!q||d.name.toLowerCase().includes(q)||(d.traits||[]).join(' ').toLowerCase().includes(q)||(d.sphere||'').toLowerCase()===q||(d.pack||'').toLowerCase().includes(q));
    body=`<input class="search" id="bq" placeholder="Search by name, trait, sphere or pack…" value="${esc(ui.bq)}"><p class="muted">${A.length} cards${A.length>120?' — showing the first 120, search to narrow down':''}</p><div class="grid">${A.slice(0,120).map(tile).join('')}</div>`}
  const inDeck=[...b.heroes.map(id=>[id,1]),...Object.entries(b.cards)];
  return `<main class="page"><h1>Deck builder</h1><p class="lede">Up to 3 heroes and up to 3 copies of each card. Search by name, trait, sphere or pack.</p>
  <div class="bbar"><input id="bname" value="${esc(b.name)}" aria-label="Deck name"><span>${b.heroes.length}/3 heroes · ${n} cards · threat ${thr}${n&&n<50?' · standard decks have 50+':''}</span><button class="gold" id="bsave" ${b.heroes.length&&n>=1?'':'disabled'}>Save</button><button class="ghost" id="bclear">Clear</button></div>
  ${inDeck.length?`<p class="indeck">${inDeck.map(([id,q])=>`<span>${q}× ${esc(mdef(id).name)}</span>`).join('')}</p>`:''}${body}</main>`}

// ---------- table ----------
function board(){
  if(!G)return `<main class="page"><p class="muted">No game in progress. <a href="#play">Pick a scenario.</a></p></main>`;
  const P=pending;
  const hl=c=>G.window&&(G.hand.includes(c)?canPlay(c):canUse(c));
  const zone=(cls,label,inner,extra='')=>`<section class="zone ${cls}"><label>${label}</label><div class="row">${inner}</div>${extra}</section>`;
  const handZone=cls=>zone(cls,`Hand · ${G.hand.length}`,G.hand.map(c=>cardEl(c,{hl:hl(c)})).join('')||'<p class="muted">Your hand is empty.</p>');
  const playZone=()=>zone('z-play grow','Play area',G.allies.map(c=>cardEl(c,{hl:hl(c)})).join(''));
  const piles=zone('z-pile','Deck',pile(G.deck,'player','deck'))+zone('z-pile','Discard',pile(G.discard,'up','discard'))+(G.victory.length?zone('z-pile','Victory',pile(G.victory,'up','victory')):'');
  const inl=P&&P.kind==='pick'&&P.inline;
  // bottom-bar quest value: what is committed (or being selected), otherwise what the ready characters could commit
  let wp,wpT;
  if(inl&&P.stat==='w'){wp=[...ui.sel].reduce((t,u)=>t+stat(find(u),'w'),0);wpT='Willpower selected'}
  else if(chars().some(c=>c.committed)){wp=questWill();wpT='Willpower committed to the quest'}
  else{wp=chars().filter(c=>!c.exh).reduce((t,c)=>t+stat(c,'w'),0);wpT='Willpower of your ready characters'}
  let prompt='';
  if(inl){const n=ui.sel.size,ok=n>=P.min&&n<=P.max;
    const tgt=P.card&&enemiesInPlay().includes(P.card)?P.card:null;
    const sum=P.stat==='w'?`<span class="vs">${I.will}${wp} <small>vs</small> ${I.threat}${stagingThreat()}</span>`:P.stat==='a'&&tgt?`<span class="vs">${I.atk}${[...ui.sel].reduce((t,u)=>t+stat(find(u),'a'),0)} <small>vs</small> ${I.def}${stat(tgt,'d')}</span>`:'';
    prompt=`<span class="wt pickt">${esc(P.title)}</span>${sum}${P.min===0?`<button class="ghost" id="none">${P.max>1?'None':'Skip'}</button>`:''}<button class="gold" id="ok" ${ok?'':'disabled'}>Confirm</button>`}
  else if(P&&P.kind==='window')prompt=`<span class="wt">${esc(P.title)}</span><button class="gold" id="pass">Continue</button>`;
  else if(P&&ui.min)prompt=`<span class="wt"></span><button class="gold" id="unmin">Back to the choice</button>`;
  return `<div class="board">
   <div class="brow r1">
     ${zone('z-quest','Quest',cardEl(G.quest)+`<em class="bd prgq" title="Quest progress">${G.qprog}/${G.quest.d.qp??'–'}</em>`)}
     ${zone('z-pile','Encounter',pile(G.edeck,'encounter','edeck'))}
     ${zone('z-pile','Discard',pile(G.ediscard,'up','ediscard'))}
     ${zone('z-staging grow','Staging',G.staging.map(c=>cardEl(c,{thr:1})).join(''),`<em class="bd thrT" title="Total threat in the staging area">${I.threat}${stagingThreat()}</em>`)}
   </div>
   <div class="brow r2">
     ${zone('z-heroes grow','Heroes',G.heroes.map(c=>cardEl(c,{hl:hl(c)})).join(''))}
     ${zone('z-loc','Location',G.active?cardEl(G.active):'')}
     ${zone('z-eng grow','Engaged',G.engaged.map(c=>cardEl(c,{atk:1,note:c.feint?'Feint':''})).join(''))}
   </div>
   ${desk()?`<div class="brow r3">${playZone()}</div><div class="brow r4">${handZone('z-hand grow')}${piles}</div>`
     :`<div class="brow r3">${ui.hand&&!inl?handZone('z-play z-hand grow'):playZone()}${piles}</div>`}
  </div>
  ${ui.log?`<aside class="log">${G.log.slice(-80).reverse().map(l=>`<p class="${l.cls}">${esc(l.m)}</p>`).join('')}</aside>`:''}
  <footer class="bar ${inl?'picking':''}">
    <button class="ib ${ui.more?'on':''}" id="tmore" aria-label="Menu and game log" aria-expanded="${!!ui.more}">${ui.log?'✕':'☰'}</button>${ui.more?`<div class="more"><button id="tlog">${ui.log?'Hide game log':'Game log'}</button><a href="#play" id="tmenu">Back to menu</a></div>`:''}
    <span class="chip thrc" title="Your threat">${I.threat}${G.threat}</span>
    <span class="chip wpc" title="${wpT}">${I.will}${wp}</span>
    <span class="ph">${G.round?'R'+G.round+' · ':''}${esc(G.phase)}${G.over?' · over':''}</span>
    ${prompt}
    ${desk()||inl?'':`<button class="ib hb" id="thand">${ui.hand?'▼':'▲'} Hand ${G.hand.length}</button>`}
  </footer>
  ${G.error?`<div class="modal"><div class="box"><h3>Engine error</h3><pre>${esc(G.error)}</pre><a class="gold btn" href="#play">Back</a></div></div>`:''}
  ${G.over?`<div class="modal"><div class="box end ${G.over.win?'win':'lose'}"><h3>${G.over.win?'Victory':'Defeat'}</h3><p>${esc(G.over.msg)}</p><p class="muted">Round ${G.round} · threat ${G.threat} · ${G.victory.reduce((t,c)=>t+(c.d.vp||0),0)} victory points</p><div class="btns"><button class="gold" id="again">Play again</button><a class="ghost btn" href="#play">Menu</a></div></div></div>`:''}
  ${P&&P.kind!=='window'&&!inl&&!ui.min?promptBox(P):''}`}
function payPanel(c,cost){
  const ps=payers(c),sum=Object.values(ui.alloc).reduce((a,b)=>a+b,0);
  if(cost<=0)return `<div class="pay"><div class="payh"><b>No cost</b></div></div>`;
  const sp=N(c)==='The Muster of Rohan'?'Spirit (Rohan heroes count as Spirit)':c.d.sphere==='Neutral'?'resources from any heroes':c.d.sphere;
  return `<div class="pay"><div class="payh"><b>Pay ${cost} ${esc(sp)}${c.d.sphere==='Neutral'?'':cost===1?' resource':' resources'}</b><span class="${sum===cost?'okc':''}">${sum} of ${cost}</span></div>
   ${ps.map(h=>{const n=ui.alloc[h.uid]||0;return `<div class="prow">${coin(h.d.sphere)}<b>${esc(N(h))}</b><small>has ${h.res}</small><button data-pdec="${h.uid}" ${n?'':'disabled'} aria-label="Less from ${esc(N(h))}">−</button><b class="pn">${n}</b><button data-pinc="${h.uid}" ${n<h.res&&sum<cost?'':'disabled'} aria-label="More from ${esc(N(h))}">+</button></div>`}).join('')||'<p class="muted">No hero can pay for this card.</p>'}</div>`}
const allocArr=()=>Object.entries(ui.alloc).map(([u,n])=>[+u,n]).filter(x=>x[1]>0);
const allocSum=()=>Object.values(ui.alloc).reduce((a,b)=>a+b,0);
function promptBox(P){
  const head=`<div class="ph2"><h3>${esc(P.title)}</h3><button class="ib" id="min" aria-label="See the table">–</button></div>`;
  if(P.kind==='pay')return `<div class="modal"><div class="box">${head}<div class="pbody"><div class="big">${cardEl(P.card)}</div><div class="ztext">${P.text?`<p class="why">${esc(icon(P.text))}</p>`:''}${zText(P.card)}${payPanel(P.card,P.cost)}</div></div>
    <div class="btns"><button class="ghost" id="payno">Don't play</button><button class="gold" id="payok" ${allocSum()===P.cost?'':'disabled'}>Play</button></div></div></div>`;
  if(P.kind==='buttons')return `<div class="modal"><div class="box">${head}${P.text?`<p>${esc(icon(P.text))}</p>`:''}
    <div class="pbody">${P.card?`<div class="big">${cardEl(P.card)}</div>`:''}${P.card&&!P.cards?`<div class="ztext">${zText(P.card)}</div>`:''}${P.cards?`<div class="row wrap">${P.cards.map(c=>cardEl(c)).join('')}</div>`:''}</div>
    <div class="btns">${P.options.map((o,i)=>`<button class="${o.primary?'gold':'ghost'}" data-opt="${i}">${esc(o.label)}</button>`).join('')}</div></div></div>`;
  const ok=ui.sel.size>=P.min&&ui.sel.size<=P.max;
  const lab=c=>P.stat==='hpleft'?`${stat(c,'hp')-c.dmg} HP left`:P.stat==='qp'?`${c.d.qp} QP · ${stat(c,'thr')} threat`:P.stat==='eng'?`engagement ${c.d.eng}`:P.stat?`${{w:'WP',a:'ATK',d:'DEF'}[P.stat]} ${stat(c,P.stat)}${isChar(c)?` · ${stat(c,'hp')-c.dmg} HP`:''}`:'';
  return `<div class="modal"><div class="box">${head}${P.text?`<p>${esc(P.text)}</p>`:''}
    <div class="pbody">${P.card?`<div class="big sm">${cardEl(P.card)}</div>`:''}<div class="row wrap picks">${P.cands.map(c=>`<div class="pk">${cardEl(c,{sel:ui.sel.has(c.uid)})}<small>${esc(lab(c))}</small></div>`).join('')}</div></div>
    <div class="btns"><span class="muted">${P.max>1?`${ui.sel.size} selected`:''}</span>${P.min===0?`<button class="ghost" id="none">${P.max>1?'None':'Skip'}</button>`:''}<button class="gold" id="ok" ${ok?'':'disabled'}>Confirm</button></div></div></div>`}
function zText(c){const d=c.d;return `<b class="zn">${esc(d.name)}</b><i>${esc(TYPE_LABEL(d))}${d.sphere?' · '+esc(d.sphere):''}${d.traits?.length?' · '+esc(d.traits.join('. ')):''}</i>
  ${d.kw?`<p><b>${esc(d.kw)}</b></p>`:''}${d.text?`<p>${esc(icon(d.text))}</p>`:''}${d.shadow?`<p class="sh">${esc(icon(d.shadow))}</p>`:''}
  ${G&&isChar(c)?`<p class="cur">Now: WP ${stat(c,'w')} · ATK ${stat(c,'a')} · DEF ${stat(c,'d')} · HP ${stat(c,'hp')-c.dmg}/${stat(c,'hp')}${isHero(c)?` · ${c.res} resources`:''}</p>`:''}
  ${G&&(isEnemy(c)&&enemiesInPlay().includes(c))?`<p class="cur">Now: ATK ${stat(c,'a')} · DEF ${stat(c,'d')} · HP ${stat(c,'hp')-c.dmg}/${stat(c,'hp')} · threat ${stat(c,'thr')}</p>`:''}
  ${!IMPLEMENTED.has(d.name)&&d.back==='player'?'<p class="muted">This card is not automated yet.</p>':''}`}
function zoomBox(){
  const z=ui.zoom;if(!z)return'';const c=z.c||{d:z.d,att:[]};
  const btn=[];let extra='';
  if(z.c&&G&&pending?.kind==='window'){
    if(G.hand.includes(z.c)){
      if(canPlay(z.c)){const cost=costOf(z.c);extra=payPanel(z.c,cost);
        btn.push(`<button class="ghost" id="zclose2">Cancel</button><button class="gold" id="zplay" ${allocSum()===cost?'':'disabled'}>Play</button>`)}
      else btn.push(`<span class="muted">${RESP[N(z.c)]||'This card cannot be played right now.'}</span>`)}
    if(canUse(z.c))btn.push(`<button class="gold" id="zabil">${esc(ABIL[N(z.c)].label)}</button>`)}
  return `<div class="modal" id="zbg"><div class="box zoom"><div class="ph2"><h3>${extra?'Play '+esc(c.d.name)+'?':esc(c.d.name)}</h3><button class="ib" id="zclose" aria-label="Close">✕</button></div>
   <div class="pbody"><div class="big">${z.c?cardEl(z.c):`<div class="slot"><div class="card">${face(c.d)}${imgTag(c.d)}</div></div>`}</div><div class="ztext">${zText(c)}${extra}${!extra&&z.c&&z.c.att?.length?`<p>Attachments: ${z.c.att.map(a=>esc(N(a))).join(', ')}</p>`:''}</div></div>
   <div class="btns">${btn.join('')}</div></div></div>`}
function pileBox(){const p=ui.pile;if(!p||!G)return'';const l={discard:G.discard,ediscard:G.ediscard,victory:G.victory}[p.k];
  return `<div class="modal"><div class="box"><div class="ph2"><h3>${esc(p.title)} · ${l.length}</h3><button class="ib" id="pclose" aria-label="Close">✕</button></div><div class="row wrap picks">${[...l].reverse().map(c=>cardEl(c)).join('')}</div></div></div>`}
const PILES={discard:'Your discard pile',ediscard:'Encounter discard pile',victory:'Victory display'};
const rotateBox=()=>`<div class="rotate"><svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" stroke-width="3"><rect x="20" y="8" width="24" height="44" rx="5"/><path d="M50 40a20 20 0 0 1-14 16M40 52l-4 4 4 4"/></svg><b>Turn your phone sideways to play</b><p>${ui.setup?'Choose the game options in landscape.':'The table needs a landscape screen. Your game is kept as it is.'}</p><button class="ghost" id="rotback">← Scenarios</button></div>`;
const uprightBox=`<div class="upright"><svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" stroke-width="3"><rect x="8" y="20" width="44" height="24" rx="5"/><path d="M40 52a20 20 0 0 0 16-14M52 42l4-4 4 4"/></svg><b>Turn your phone upright</b><p>The menus are made for portrait. The table turns sideways when you start a game.</p></div>`;
function savedGame(){
  if(ui.mode==='manual'&&M)return{mode:'manual',round:M.round,deck:M.deckName,scen:M.scen,live:true};
  try{const cur=localStorage.getItem('mk.current');
    if(cur==='manual'){const m=JSON.parse(localStorage.getItem('mk.msave')||'null');if(m)return{mode:'manual',round:m.round,deck:m.deckName,scen:m.scen,save:m}}
}catch(e){}
  return null}
function setupBox(){
  const s=ui.setup;if(!s)return'';
  const seg=(label,key,opts,val)=>`<div class="fld"><label>${label}</label><div class="seg">${opts.map(([v,t,ok])=>`<button class="${v===val?'on':''}" ${ok?`data-${key}="${v}"`:'disabled'}>${t}</button>`).join('')}</div></div>`;
  if(s.step===0){const g=savedGame();return `<div class="modal"><div class="box sm setup"><div class="ph2"><h3>${esc(s.scen)}</h3><button class="ib" id="scx" aria-label="Close">✕</button></div>
    <p>A game is in progress: ${esc(g.scen.name)}${g.scen.diff&&g.scen.diff!=='Normal'?' ('+esc(g.scen.diff)+')':''}, round ${Math.max(1,g.round)}, 1 player, ${esc(g.deck)}${g.save&&g.save.camp||M&&M.camp&&g.live?' · campaign':''}.</p>
    <div class="btns"><button class="link" id="scx2">← Scenarios</button><button class="ghost" id="snew">New game</button><button class="gold" id="scont">Continue</button></div></div></div>`}
  const v=variants(s.scen)||{},canManual=!!SC,cset=campSetFor(s.scen);
  if(s.step===1){const diffs=['Easy','Normal','Nightmare',...(v.Epic?['Epic']:[])];
    return `<div class="modal"><div class="box setup"><div class="ph2"><h3>${esc(s.scen)}</h3><button class="ib" id="scx" aria-label="Close">✕</button></div>
    ${diffRows(s.scen)}${histBlock(s.scen)}<div class="fields">${seg('Players','pl',[[1,'1',1],[2,'2',canManual],[3,'3',0],[4,'4',0]],s.pl||1)}${seg('Difficulty','diff',diffs.map(x=>[x,x,!!v[x]]),s.diff)}${seg('Campaign mode','cm',[['yes','Yes',!!cset],['ex','Expert',0],['no','No',1]],s.cm||'no')}</div>
    ${s.cm==='yes'&&cset?`<div class="fld cpick"><label>Campaign · ${esc(cset.name)}</label><div class="dpick">${campList().filter(c=>c.set===cset.id).map(c=>`<button class="dp ${s.cid==c.id?'on':''}" data-cid="${c.id}">${esc(c.name)}<small>${c.played.filter(x=>x.result==='won').length} of ${cset.scen.length} won · score ${campScore(c)}</small></button>`).join('')}<button class="dp ${!s.cid||s.cid==='new'?'on':''}" data-cid="new">New campaign<small>Starts a new campaign log</small></button></div></div>`:''}
    <p class="muted">${s.cm==='yes'?'Campaign: the campaign card is added next to the quest, your threat penalty is applied, and the boons and burdens you have earned are put in Set aside. When the game ends, press Campaign in the bottom bar to record it.':'You run the encounter side yourself; the setup on the quest card is done for you where possible.'}</p><div class="btns"><button class="ghost" id="scx2">Cancel</button><button class="gold" id="sc1">Next</button></div></div></div>`}
  const my=deckList(),auto=s.rules==='auto',two=!auto&&s.pl===2,slot=two?s.slot||1:1,cur=slot===2?s.deck2:s.deck;
  const dname=v=>{if(!v)return'not chosen';const[k,x]=v.split(':');return k==='s'?STARTERS[x].name:k==='i'?(s.imps||[])[+x]?.name:deckList()[+x]?.name};
  return `<div class="modal"><div class="box setup"><div class="ph2"><h3>${two?'Choose the decks':'Choose your deck'}</h3><button class="ib" id="scx" aria-label="Close">✕</button></div>
   ${two?`<div class="seg ptabs">${[1,2].map(p=>`<button class="${slot===p?'on':''} p${p}" data-slot="${p}">Player ${p}<small>${esc(dname(p===2?s.deck2:s.deck))}</small></button>`).join('')}</div>`:''}
   <div class="dpick">${Object.entries(STARTERS).map(([k,d])=>{const ok=!auto||k===AUTO_DECK;return `<button class="dp ${cur==='s:'+k?'on':''}" data-dp="s:${k}" ${ok?'':'disabled'}>${esc(d.name.replace('Core Set — ','Core Set: '))}<small>${ok?'Starter deck':'Not automated'}</small></button>`}).join('')}
   ${my.map((d,i)=>{const ok=!auto||deckAuto(d);return `<button class="dp ${cur==='m:'+i?'on':''}" data-dp="m:${i}" ${ok?'':'disabled'}>${esc(d.name)}<small>Custom · ${deckSize(d)} cards${ok?'':' · not automated'}</small></button>`}).join('')}
   ${(s.imps||[]).map((d,i)=>`<button class="dp ${cur==='i:'+i?'on':''}" data-dp="i:${i}">${esc(d.name)}<small>Imported · ${deckSize(d)} cards</small></button>`).join('')}</div>
   ${auto?'':`<div class="imp"><label for="rdb">Load a deck from RingsDB: paste a link, or the deck's text export</label><textarea id="rdb" rows="3" placeholder="https://ringsdb.com/decklist/view/…">${esc(s.rdb||'')}</textarea>
     <div class="btns"><label class="chk"><input type="checkbox" id="rdbsave" ${s.rdbSave?'checked':''}> Save to my decks</label><button class="ghost" id="rdbload">${s.loading?'Loading…':'Load deck'}</button></div>${s.msg?`<p class="${s.msgBad?'bad':'muted'}">${esc(s.msg)}</p>`:''}</div>`}
   <div class="btns"><button class="ghost" id="scx2">Cancel</button><button class="gold" id="sc2" ${s.deck&&(!two||s.deck2)&&!s.starting?'':'disabled'}>${s.starting?'Loading cards…':'Start'}</button></div></div></div>`}

// ---------- RingsDB import ----------
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
let NAMEIDX=null;
function nameIndex(){if(NAMEIDX)return NAMEIDX;const byNP={},byN={};
  for(const[id,v]of Object.entries(MC)){const d=v[0];if(d.back!=='player')continue;byNP[norm(d.name)+'|'+norm(d.pack)]=id;(byN[norm(d.name)]=byN[norm(d.name)]||[]).push(id)}
  return NAMEIDX={byNP,byN}}
function toDeck(name,rows){const ix=nameIndex(),heroes=[],cards={},missing=[];
  for(const r of rows){const id=ix.byNP[norm(r.name)+'|'+norm(r.pack)]||(ix.byN[norm(r.name)]||[])[0];
    if(!id){missing.push(r.name);continue}
    if(mdef(id).type==='Hero'&&heroes.length<4&&!heroes.includes(id))heroes.push(id);else cards[id]=(cards[id]||0)+r.qty}
  return{name:name||'Imported deck',heroes,cards:Object.entries(cards),missing}}
let RCARDS=null;
async function importDeck(txt){
  await needCards();txt=txt.trim();
  const m=txt.match(/ringsdb\.com\/(?:[a-z]{2}\/)?(decklist|deck)\/(?:view\/)?(\d+)/i);
  if(m){const kind=m[1].toLowerCase()==='decklist'?'decklist':'deck';
    let dj;try{dj=await loadJSON(`https://ringsdb.com/api/public/${kind}/${m[2]}`);RCARDS=RCARDS||await loadJSON('https://ringsdb.com/api/public/cards/')}
    catch(e){throw new Error("RingsDB didn't let this page load the link. On RingsDB open the deck, choose Download → Text, and paste that text here instead.")}
    const byCode=Object.fromEntries(RCARDS.map(c=>[c.code,c]));
    const rows=Object.entries(dj.slots||{}).map(([code,q])=>({name:byCode[code]?.name,pack:byCode[code]?.pack_name,qty:q})).filter(r=>r.name);
    return toDeck(dj.name,rows)}
  const lines=txt.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);const rows=[];let name=null;
  for(const l of lines){const x=l.match(/^(\d+)\s*x\s+(.+?)(?:\s*\(([^)]+)\))?\s*$/i);if(x)rows.push({qty:+x[1],name:x[2].trim(),pack:x[3]||''});else if(!name&&!/\(\d+\)$/.test(l))name=l}
  if(!rows.length)throw new Error('No cards found. Paste a RingsDB link or lines such as "3x Gandalf (Core Set)".');
  return toDeck(name,rows)}

// update the page in place so card images that are already shown are kept (no reload, no flicker)
const keyOf=n=>n.nodeType===1?(n.getAttribute('data-k')||n.getAttribute('data-uid')||n.id||null):null;
function patchChildren(a,b){
  const old=[...a.childNodes],byKey=new Map();for(const n of old){const k=keyOf(n);if(k&&!byKey.has(k))byKey.set(n.nodeName+'#'+k,n)}
  const used=new Set();let i=0;
  for(const nb of[...b.childNodes]){
    const k=keyOf(nb);let na=k?byKey.get(nb.nodeName+'#'+k):null;
    if(na&&used.has(na))na=null;
    if(!na){const c=a.childNodes[i];if(c&&!used.has(c)&&!keyOf(c)&&!k&&c.nodeName===nb.nodeName)na=c}
    if(na){used.add(na);if(a.childNodes[i]!==na)a.insertBefore(na,a.childNodes[i]||null);patchNode(na,nb)}
    else{a.insertBefore(nb,a.childNodes[i]||null);used.add(nb)}
    i++}
  while(a.childNodes.length>i)a.removeChild(a.lastChild)}
function patchNode(a,b){
  if(a.nodeType===3||a.nodeType===8){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return}
  for(const at of[...a.attributes])if(!b.hasAttribute(at.name))a.removeAttribute(at.name);
  for(const at of[...b.attributes])if(a.getAttribute(at.name)!==at.value)a.setAttribute(at.name,at.value);
  if((a.tagName==='INPUT'||a.tagName==='TEXTAREA')&&document.activeElement!==a&&a.value!==b.value)a.value=b.value;
  if(a.tagName==='INPUT'&&a.type==='checkbox')a.checked=b.hasAttribute('checked');
  patchChildren(a,b)}
function patchHTML(el,html){const t=document.createElement('template');t.innerHTML=html;patchChildren(el,t.content)}
H.render=function(){
  queueMicrotask(()=>{const open=!!document.querySelector('#app .modal');document.documentElement.classList.toggle('lock',open)});
  const r=route(),app=$('#app');
  const body=r==='table'?(ui.mode==='manual'?mboard():board()):r==='decks'?pageDecks():r==='builder'?pageBuilder():r==='campaigns'?pageCampaigns():r==='account'?pageAccount():r==='library'?pageLibrary():pagePlay();
  const y=window.scrollY;
  app.className=(r==='table'?'is-board ':'')+(r==='table'&&desk()?'desk ':'')+(r==='table'||ui.setup?'need-land':'');
  patchHTML(app,(r==='table'?'':nav())+body+(ui.mode==='manual'&&r==='table'?'':pileBox()+zoomBox())+setupBox()+histDeckBox()+rotateBox()+(r==='table'?'':uprightBox)+(r==='play'&&!ui.setup?offAskBox():'')+offProgress());
  if(r!=='table')window.scrollTo(0,y);
  const q=$('#q');if(q&&ui.focusQ){q.focus();q.setSelectionRange(q.value.length,q.value.length)}
  if(r==='table')requestAnimationFrame(()=>{fitTable();if(!document.querySelector('#app .modal')&&pinHov())hov.dataset.pin='1';else if(hov.dataset.pin){hov.dataset.pin='';hov.className=''}});else app.style.removeProperty('--ch');
};
// shrink the cards when they do not fit inside their zones (other browsers, zoom levels, window sizes)
function fitTable(){const app=$('#app');app.style.removeProperty('--ch');
  for(let i=0;i<4;i++){let over=0,ch=0;
    for(const z of app.querySelectorAll('.zone,.hand')){const zr=z.getBoundingClientRect();if(!zr.height)continue;const lab=z.querySelector(':scope>label'),top=zr.top+(lab?lab.getBoundingClientRect().height-2:0);
      for(const c of z.querySelectorAll('.card,.pile')){if(c.closest('.slot.exh,.att,.shd,.modal,.mullbox'))continue;const r=c.getBoundingClientRect();if(!r.height)continue;ch=Math.max(ch,r.height);
        over=Math.max(over,r.bottom-(zr.bottom-3),top-r.top)}}
    if(over<=0.5||!ch)return;
    app.style.setProperty('--ch',Math.max(56,Math.floor(ch-over-1))+'px')}}
let lastDeck=null;
H.save=()=>{try{localStorage.setItem('mk.save',JSON.stringify({scen:AUTO_SCEN,deck:lastDeck,round:G.round,state:saveState()}));localStorage.setItem('mk.current','auto')}catch(e){}};
const clearSave=()=>{try{localStorage.removeItem('mk.save');localStorage.removeItem('mk.msave');localStorage.removeItem('mk.current')}catch(e){}};
function startManual(sc,deck,camp){ui.setup.starting=true;H.render();
  needCards().then(()=>{clearSave();ui.setup=null;ui.mode='manual';ui.mmull=1;ui.hand=false;ui.log=false;ui.mpick=null;ui.mzoom=null;MH=[];mNew(sc,deck,camp);mSave();location.hash='table';H.render();setTimeout(cacheGameImages,1500)})
    .catch(()=>{ui.setup.starting=false;ui.setup.msg='Could not load the card data. Check your connection and try again.';ui.setup.msgBad=true;H.render()})}
function startWith(deck){ui.mode='auto';clearSave();lastDeck=deck;ui.setup=null;ui.hand=false;ui.log=false;newGame(deck);location.hash='table';H.render();runGame();setTimeout(cacheGameImages,1500)}
function openZoom(c){ui.zoom={c};if(G&&G.hand.includes(c)&&pending?.kind==='window'&&canPlay(c))ui.alloc=Object.fromEntries(defaultAlloc(c,costOf(c)));H.render()}
function bump(uid,d,cost,c){const h=payers(c).find(x=>x.uid===+uid);if(!h)return;const n=(ui.alloc[uid]||0)+d;if(n<0||n>h.res||allocSum()+d>cost)return;ui.alloc[uid]=n}

document.addEventListener('input',e=>{if(e.target.id==='q'){ui.q=e.target.value;ui.focusQ=true;H.render();ui.focusQ=false}if(e.target.id==='bname')ui.build.name=e.target.value;if(e.target.id==='bq'){ui.bq=e.target.value;H.render();const b=document.getElementById('bq');if(b){b.focus();b.setSelectionRange(b.value.length,b.value.length)}}});
document.addEventListener('click',e=>{
  if(ui.mrand&&Date.now()-ui.mrand.t>600&&!e.target.closest('.pmenu')){ui.mrand=null;setTimeout(()=>H.render(),0)}
  if(ui.phm&&!e.target.closest('.phmenu')){ui.phm=null;H.render();return}
  if(ui.mcm&&!e.target.closest('.cmenu')){const cd=e.target.closest('[data-uid]'),same=!cd||cd.closest('.modal')||+cd.dataset.uid===ui.mcm.uid;ui.mcm=null;if(same){H.render();return}}
  if(ui.mpm&&!e.target.closest('.pmenu')){const pl=e.target.closest('[data-mpile]'),same=!pl||pl.dataset.mpile===ui.mpm.k;ui.mpm=null;if(same){H.render();return}}
  if(ui.more&&!e.target.closest('.more,#tmore')){ui.more=false;H.render();if(!e.target.closest('button,[data-uid],.pile'))return}
  const t=e.target.closest('button,[data-uid],[data-def],[data-deck],[data-my],[data-mpile],.pile,#zbg');if(!t)return;
  const id=t.id,P=pending;
  if(id==='tmore'){if(ui.log){ui.log=false;ui.more=false}else ui.more=!ui.more;return H.render()}
  if(id==='tlog'){ui.log=!ui.log;ui.more=false;return H.render()}
  if(ui.more){ui.more=false;H.render();if(!t.closest('.more'))return}
  if(route()==='table'&&ui.mode==='manual'&&M&&mClick(e,t))return;
  if(t.dataset.rules){ui.setup.rules=t.dataset.rules;if(t.dataset.rules==='auto')ui.setup.pl=1;if(t.dataset.rules==='auto')ui.setup.diff='Normal';ui.setup.deck=t.dataset.rules==='auto'?'s:'+AUTO_DECK:ui.setup.deck;return H.render()}
  if(t.dataset.diff){ui.setup.diff=t.dataset.diff;return H.render()}
  if(t.dataset.pl){ui.setup.pl=+t.dataset.pl;if(ui.setup.pl===2)ui.setup.rules='manual';return H.render()}
  if(t.dataset.slot){ui.setup.slot=+t.dataset.slot;return H.render()}
  if(id==='rdbload'){const s=ui.setup;s.rdb=(document.getElementById('rdb')||{}).value||'';s.rdbSave=!!(document.getElementById('rdbsave')||{}).checked;s.loading=true;s.msg='';H.render();
    importDeck(s.rdb).then(d=>{s.loading=false;if(!d.heroes.length&&!d.cards.length)throw new Error('None of those cards were found.');
      s.imps=(s.imps||[]).concat([d]);const sel='i:'+(s.imps.length-1);if(s.pl===2&&(s.slot||1)===2)s.deck2=sel;else s.deck=sel;s.msgBad=false;s.msg=`Loaded ${d.name}: ${d.heroes.length} heroes, ${deckSize(d)} cards.${d.missing.length?' Not found: '+d.missing.slice(0,6).join(', ')+(d.missing.length>6?'…':''):''}`;
      if(s.rdbSave){const l=deckList();l.push({name:d.name,heroes:d.heroes,cards:d.cards});saveDecks(l)}H.render()})
      .catch(err=>{s.loading=false;s.msgBad=true;s.msg=err.message||String(err);H.render()});return}
  if(id==='b-auto'||id==='b-all'){ui.bAll=id==='b-all';return H.render()}
  if(t.dataset.ed){ui.open[t.dataset.ed]=!ui.open[t.dataset.ed];return H.render()}
  if(t.dataset.scen){const sn=t.dataset.scen,v=variants(sn)||{};ui.setup={step:savedGame()?0:1,scen:sn,rules:'manual',diff:v.Normal?'Normal':Object.keys(v)[0],deck:'s:'+AUTO_DECK};return H.render()}
  if(t.dataset.cm){ui.setup.cm=t.dataset.cm;return H.render()}
  if(t.dataset.cid){ui.setup.cid=t.dataset.cid;return H.render()}
  if(t.dataset.cnext){const c=campList().find(x=>x.id==t.dataset.cnext),cs=c&&CP.sets.find(x=>x.id===c.set);if(!cs)return;const won=new Set(c.played.filter(x=>x.result==='won').map(x=>x.scen));const nx=cs.scen.find(x=>!won.has(x))||cs.scen[cs.scen.length-1];
    const v=variants(nx)||{};ui.setup={step:savedGame()?0:1,scen:nx,rules:'manual',diff:c.diff||(v.Normal?'Normal':Object.keys(v)[0]),cm:'yes',cid:String(c.id),pl:c.np||1,deck:'s:'+AUTO_DECK};location.hash='play';return H.render()}
  if(t.dataset.cdel){if(ui.cdelArm!==t.dataset.cdel){ui.cdelArm=t.dataset.cdel;return H.render()}saveCamps(campList().filter(c=>c.id!=t.dataset.cdel));ui.cdelArm=null;return H.render()}
  if(id==='rotback'){ui.setup=null;location.hash='play';return H.render()}
  if(id==='snew'){ui.setup.step=1;return H.render()}
  if(id==='scont'){const g=savedGame();ui.setup=null;
    if(g&&g.live){ui.mode=g.mode;location.hash='table';return H.render()}
    if(g&&g.mode==='manual'){needCards().then(()=>{M=g.save;for(const k in MZ)if(!M.z[k])M.z[k]=[];M.np=M.np||1;M.ap=M.ap||1;M.first=M.first||1;M.threat2=M.threat2||0;UID=Math.max(0,...mAll().map(c=>c.uid))+1;MH=[];ui.mode='manual';ui.mpick=null;ui.mzoom=null;ui.hand=false;location.hash='table';H.render();setTimeout(cacheGameImages,1500)});return}
    return}
  if(id==='scx'||id==='scx2'){ui.setup=null;return H.render()}
  if(id==='sc1'){ui.setup.step=2;return H.render()}
  if(t.dataset.dp){const s=ui.setup;if(s.pl===2&&s.rules==='manual'&&(s.slot||1)===2)s.deck2=t.dataset.dp;else{s.deck=t.dataset.dp;if(s.pl===2&&s.rules==='manual'&&!s.deck2)s.slot=2}return H.render()}
  if(id==='sc2'){const s=ui.setup,pick=x=>{const[k,v]=x.split(':');return k==='s'?{name:STARTERS[v].name,heroes:STARTERS[v].heroes,cards:STARTERS[v].cards}:k==='i'?s.imps[+v]:deckList()[+v]};const d=pick(s.deck);
    const decks=s.pl===2&&s.deck2?[d,pick(s.deck2)]:[d];
    const vv=variants(s.scen)||{};let sc=vv[s.diff]||vv.Normal||Object.values(vv)[0];let camp=null;
    const cset=s.cm==='yes'&&campSetFor(s.scen);
    if(cset){const sv=CP.cv[s.scen]&&(CP.cv[s.scen][s.diff]||CP.cv[s.scen].Normal);if(sv)sc={...sc,k:sv.k,g:sv.g};
      const l=campList();camp=l.find(c=>String(c.id)===String(s.cid));
      if(!camp){camp={id:Date.now(),set:cset.id,name:`${cset.name} campaign`,created:new Date().toISOString().slice(0,10),np:decks.length,diff:s.diff,decks:decks.map(x=>x.name),played:[],fallen:[],penalty:0,earned:[],notes:''};l.push(camp);saveCamps(l)}}
    return startManual(sc,decks,camp)}
  if(t.dataset.deck){ui.deckView=STARTERS[t.dataset.deck];window.scrollTo(0,0);return H.render()}
  if(t.dataset.my){ui.deckView=deckList()[+t.dataset.my];window.scrollTo(0,0);return H.render()}
  if(id==='back'){ui.deckView=null;return H.render()}
  if(t.dataset.inc||t.dataset.dec){const did=t.dataset.inc||t.dataset.dec,d=mdef(did),b=ui.build,inc=!!t.dataset.inc;
    if(d.type==='Hero'){if(inc&&!b.heroes.includes(did)&&b.heroes.length<3)b.heroes.push(did);if(!inc)b.heroes=b.heroes.filter(x=>x!==did)}
    else{const lim=d.name==='The Red Arrow'?1:3;b.cards[did]=Math.max(0,Math.min(lim,(b.cards[did]||0)+(inc?1:-1)));if(!b.cards[did])delete b.cards[did]}
    return H.render()}
  if(id==='bsave'){const b=ui.build,l=deckList();l.push({name:b.name||'Deck',heroes:b.heroes,cards:Object.entries(b.cards)});saveDecks(l);ui.build=null;location.hash='decks';ui.deckView=null;return H.render()}
  if(id==='bclear'){ui.build=null;return H.render()}
  if(t.dataset.pinc||t.dataset.pdec){const c=P&&P.kind==='pay'?P.card:ui.zoom&&ui.zoom.c,cost=P&&P.kind==='pay'?P.cost:costOf(c);
    bump(t.dataset.pinc||t.dataset.pdec,t.dataset.pinc?1:-1,cost,c);return H.render()}
  if(t.dataset.def&&!e.target.closest('.qty')){ui.zoom={d:mdef(t.dataset.def)};return H.render()}
  if(id==='zclose'||id==='zclose2'||(id==='zbg'&&e.target===t)){ui.zoom=null;return H.render()}
  if(id==='zplay'){const c=ui.zoom.c;return resolve({type:'play',c,alloc:allocArr()})}
  if(id==='zabil'){const c=ui.zoom.c;return resolve({type:'abil',c})}
  if(id==='payok'&&P)return resolve(allocArr());
  if(id==='payno'&&P)return resolve(null);
  if(id==='pass')return resolve('pass');
  if(id==='tlog'){ui.log=!ui.log;return H.render()}
  if(id==='thand'){ui.hand=!ui.hand;return H.render()}
  if(id==='min'){ui.min=true;return H.render()}
  if(id==='unmin'){ui.min=false;return H.render()}
  if(id==='again')return startWith(lastDeck);
  if(id==='pclose'){ui.pile=null;return H.render()}
  if(t.dataset.opt!=null&&P)return resolve(P.options[+t.dataset.opt].value);
  if(id==='none'&&P)return resolve([]);
  if(id==='ok'&&P)return resolve(P.cands.filter(c=>ui.sel.has(c.uid)));
  if(t.dataset.uid){const c=find(t.dataset.uid);if(!c)return;
    if(t.closest('.pile')&&!t.closest('.modal')){const k=t.closest('.pile').dataset.pile;if(PILES[k]){ui.pile={k,title:PILES[k]};return H.render()}}
    if(P&&P.kind==='pick'&&(P.inline||!ui.min)&&P.cands.includes(c)&&(P.inline?!t.closest('.modal'):!!t.closest('.modal'))){
      if(ui.sel.has(c.uid))ui.sel.delete(c.uid);else{if(P.max===1)ui.sel.clear();if(ui.sel.size<P.max)ui.sel.add(c.uid)}return H.render()}
    if(t.closest('.zoom'))return;
    return openZoom(c)}
  if(t.classList.contains('pile')&&G){const k=t.dataset.pile,l={discard:G.discard,ediscard:G.ediscard,victory:G.victory}[k];if(l&&l.length){ui.pile={k,title:PILES[k]};return H.render()}}
});
// hover preview (only on screens with a mouse)
const hov=document.createElement('div');hov.id='hov';document.body.appendChild(hov);
const fineMQ=matchMedia('(hover:hover) and (pointer:fine)');
// the card preview follows the pointer actually being used: a mouse or trackpad on an iPad counts, a finger does not
let lastPtr='';['pointerdown','pointermove'].forEach(ev=>document.addEventListener(ev,e=>{lastPtr=e.pointerType},true));
const fine={get matches(){return lastPtr?lastPtr==='mouse'||lastPtr==='pen'&&fineMQ.matches:fineMQ.matches}};
function showHov(cd,left,k){if(hov.dataset.k!==k){hov.innerHTML=`<div class="card ${cd.type==='Quest'?'wide':''}">${face(cd)}${imgTag(cd)}</div>`;hov.dataset.k=k}
  hov.className='on '+(left?'l':'r')+(cd.type==='Quest'?' w':'')}
// the card you clicked stays shown on the side while its menu is open
function pinHov(){const c=ui.mcm&&route()==='table'&&M&&mFind(ui.mcm.uid);if(!c||!fine.matches||c.down)return false;
  const el=document.querySelector(`.board [data-uid="${c.uid}"]`),r=el&&el.getBoundingClientRect(),left=!!r&&r.left+r.width/2>innerWidth*.55;
  showHov(mcd(c),left,'u'+c.uid+':'+(c.side||0));return true}
const hideHov=()=>{if(!pinHov())hov.className=''};
document.addEventListener('mouseover',e=>{
  if(!fine.matches)return;
  const t=e.target.closest('[data-uid],[data-def]');if(!t)return hideHov();
  const c=t.dataset.uid?find(t.dataset.uid):{d:mdef(t.dataset.def)};
  const cd=c&&(c.d||(M&&mFind(c.uid)&&mcd(c)));
  if(!cd||(c.d?t.classList.contains('shd')&&!c.up:c.down))return hideHov();
  const r=t.getBoundingClientRect(),left=r.left+r.width/2>innerWidth*.55;
  showHov(cd,left,(t.dataset.uid?'u'+t.dataset.uid+':'+((c&&c.side)||0):'d'+t.dataset.def))});
document.addEventListener('mousedown',hideHov);
document.addEventListener('mouseleave',hideHov);
let rz;window.addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{$('#app').style.removeProperty('--ch');route()==='table'&&H.render()},120)});
window.addEventListener('hashchange',()=>{ui.more=false;if(location.hash!=='#decks')ui.deckView=null;if(location.hash!=='#library')ui.libView=null;ui.zoom=null;ui.mzoom=null;ui.mpileView=null;ui.mpm=null;ui.mcm=null;ui.phm=null;H.render()});

// keep the table still: no pinch zoom, no double-tap zoom
{const onTable=()=>route()==='table';
 for(const ev of['gesturestart','gesturechange'])document.addEventListener(ev,e=>{if(onTable())e.preventDefault()},{passive:false});
 document.addEventListener('touchmove',e=>{if(onTable()&&e.touches.length>1)e.preventDefault()},{passive:false});
 let lastT=0;document.addEventListener('touchend',e=>{if(!onTable())return;const n=Date.now();if(n-lastT<300&&!e.target.closest('button,input,textarea'))e.preventDefault();lastT=n},{passive:false});}

// tell the player when a newer version of the page has been published
{const VER='/*VER*/';
 const check=()=>fetch(location.pathname+'?nocache='+Date.now(),{cache:'no-store'}).then(r=>r.text()).then(t=>{const m=t.match(/const VER='([^']+)'/);
   if(m&&m[1]!==VER&&!document.getElementById('newver')){const d=document.createElement('button');d.id='newver';d.textContent='A new version is ready — tap to update';d.onclick=()=>location.replace(location.pathname+'?v='+m[1]+location.hash);document.body.appendChild(d)}}).catch(()=>{});
 if(location.protocol.startsWith('http')){setTimeout(check,3000);setInterval(check,120000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})}}

// offline: register the service worker and save the images of the game being played
const offline={ready:false};
if('serviceWorker' in navigator&&location.protocol==='https:'||location.hostname==='localhost'){
  try{navigator.serviceWorker.register('sw.js').then(()=>{offline.ready=true}).catch(()=>{});
    navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='images-cached'&&e.data.n){offline.msg=`${e.data.total} card images saved for offline play.`}})}catch(e){}}
function cacheGameImages(){
  try{const sw=navigator.serviceWorker&&navigator.serviceWorker.controller;if(!sw)return;
    const ids=new Set();
    if(ui.mode==='manual'&&M)for(const c of mAll())ids.add(c.id+'|'+(c.side||0)+'|'+(MC&&MC[c.id]?MC[c.id].length:1));
    else if(G)for(const c of[...G.heroes,...G.allies,...G.hand,...G.deck,...G.edeck,...G.staging])ids.add(c.id+'|0|'+(Array.isArray(CARDS[c.id])?CARDS[c.id].length:1));
    const urls=new Set(Object.values(BACKS));
    for(const k of ids){const[id,,n]=k.split('|');for(let s=0;s<+n;s++){const d=mdef(id,s);if(d&&d.img)urls.add(IMGBASE+d.img)}}
    if(ui.mode!=='manual')for(const[id]of PTM){const x=CARDS[id];for(const d of(Array.isArray(x)?x:[x]))if(d&&d.img)urls.add(IMGBASE+d.img)}
    sw.postMessage({type:'cache-images',urls:[...urls]})}catch(e){}}

// ---------- offline card images ----------
const OFF={busy:false,done:0,total:0,saved:null,all:0,player:0,usage:null,err:0};
const IMGCACHE='mk-img-v1',AVG_MB=0.08;
const canOffline=()=>'caches' in window&&(location.protocol==='https:'||location.hostname==='localhost');
function imgLists(){const all=new Set(),pl=new Set();for(const v of Object.values(MC||{}))for(const d of v)if(d.img){const u=IMGBASE+d.img;all.add(u);if(v[0].back==='player')pl.add(u)}for(const u of Object.values(BACKS)){all.add(u);pl.add(u)}return{all:[...all],player:[...pl]}}
async function offStatus(){if(!canOffline())return;await needCards();const L=imgLists();const c=await caches.open(IMGCACHE);const keys=new Set((await c.keys()).map(r=>r.url));
  OFF.all=L.all.length;OFF.player=L.player.length;OFF.savedAll=L.all.filter(u=>keys.has(u)).length;OFF.savedPl=L.player.filter(u=>keys.has(u)).length;
  try{const e=await navigator.storage.estimate();OFF.usage=e.usage;OFF.quota=e.quota}catch(e){}H.render();return{L,keys}}
// a normal (CORS) download keeps the real file size; an opaque one is only a fallback
const getImg=u=>fetch(u,{mode:'cors',credentials:'omit'}).then(r=>r.ok?r:Promise.reject()).catch(()=>fetch(u,{mode:'no-cors'}));
async function offDownload(which){OFF.full=false;
  if(OFF.busy||!canOffline())return;OFF.busy=true;OFF.err=0;ui.offAsk=false;try{localStorage.setItem('mk.offAsked','1')}catch(e){}
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
  const{L,keys}=await offStatus();const list=(which==='all'?L.all:L.player).filter(u=>!keys.has(u));
  OFF.total=list.length;OFF.done=0;OFF.which=which;H.render();
  const c=await caches.open(IMGCACHE);let i=0;
  const worker=async()=>{while(OFF.busy&&i<list.length){const u=list[i++];try{const r=await getImg(u);if(r&&(r.ok||r.type==='opaque'))await c.put(u,r);else OFF.err++}catch(e){OFF.err++;if(e&&e.name==='QuotaExceededError'){OFF.busy=false;OFF.full=true}}OFF.done++;if(OFF.done%10===0||OFF.done===OFF.total)renderOff()}};
  await Promise.all(Array.from({length:6},worker));const stopped=OFF.done<OFF.total;OFF.busy=false;OFF.msg=OFF.full?'Download stopped: no more space on this device.':stopped?`Download paused at ${OFF.done} of ${OFF.total}. Resume it from the bottom of the Play page.`:`Done: ${OFF.done-OFF.err} card images saved for offline play.${OFF.err?' '+OFF.err+' failed and will be retried next time.':''}`;await offStatus()}
let offT=0;function renderOff(){const n=Date.now();if(n-offT>400){offT=n;H.render()}}
const mb=n=>n>=1024?(n/1024).toFixed(1)+' GB':Math.round(n)+' MB';
function offlinePanel(){
  if(!canOffline())return'';
  const st=OFF.all?`${OFF.savedAll} of ${OFF.all} card images saved${OFF.usage!=null?` · using ${mb(OFF.usage/1048576)} on this device`:''}`:'Checking…';
  const prog=OFF.busy?`<div class="offbar"><i style="width:${OFF.total?Math.round(OFF.done/OFF.total*100):0}%"></i></div><p class="muted">Downloading ${OFF.done} of ${OFF.total}${OFF.err?` · ${OFF.err} failed (will retry next time)`:''}. Keep the app open.</p>`:OFF.full?'<p class="bad">This device has no more space for card images. The ones saved so far will work offline.</p>':'';
  const restAll=Math.max(0,OFF.all-(OFF.savedAll||0)),restPl=Math.max(0,OFF.player-(OFF.savedPl||0));
  return `<section class="offp"><h2>Offline play</h2><p class="muted">${st}. The game and card texts always work offline; images you have not saved show as text cards.</p>${prog}
   <div class="btns">${OFF.busy?'<button class="ghost" id="off-stop">Pause</button>':`${restPl?`<button class="ghost" id="off-pl">Player cards · ${restPl} images, about ${mb(restPl*AVG_MB)}</button>`:''}${restAll?`<button class="gold" id="off-all">All cards · ${restAll} images, about ${mb(restAll*AVG_MB)}</button>`:'<span class="muted">All card images are saved.</span>'}`}</div></section>`}
function offProgress(){
  if(OFF.busy){const pc=OFF.total?Math.round(OFF.done/OFF.total*100):0;
    return `<div class="offdl" role="status"><div><b>Downloading card images</b><span>${OFF.done} of ${OFF.total} · ${pc}%${OFF.err?` · ${OFF.err} failed`:''}</span></div><div class="offbar"><i style="width:${pc}%"></i></div><button class="ghost sm" id="off-stop">Pause</button></div>`}
  if(OFF.msg)return `<div class="offdl done" role="status"><div><b>${esc(OFF.msg)}</b></div><button class="ghost sm" id="off-ok">OK</button></div>`;
  return''}
function offAskBox(){
  if(!ui.offAsk||OFF.busy||!OFF.all)return'';const restAll=OFF.all-(OFF.savedAll||0),restPl=OFF.player-(OFF.savedPl||0);
  return `<div class="modal"><div class="box sm"><div class="ph2"><h3>Play offline?</h3></div>
   <p>To play without internet, the card images need to be saved on this device. The game itself and the card texts already work offline.</p>
   <div class="dpick"><button class="dp" id="off-all2">All cards<small>${restAll} images · about ${mb(restAll*AVG_MB)}</small></button><button class="dp" id="off-pl2">Only player cards<small>${restPl} images · about ${mb(restPl*AVG_MB)} · encounter images saved as you play</small></button></div>
   <p class="muted">Sizes are estimates. You can change this later at the bottom of the Play page.</p>
   <div class="btns"><button class="ghost" id="off-no">Not now</button></div></div></div>`}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const id=t.id;
  if(id==='off-all'||id==='off-all2'){offDownload('all');H.render()}else if(id==='off-pl'||id==='off-pl2'){offDownload('player');H.render()}
  else if(id==='off-stop'){OFF.busy=false;H.render()}else if(id==='off-ok'){OFF.msg=null;H.render()}else if(id==='off-no'){ui.offAsk=false;try{localStorage.setItem('mk.offAsked','1')}catch(e){}H.render()}});
if(canOffline())setTimeout(()=>offStatus().then(()=>{let asked=null;try{asked=localStorage.getItem('mk.offAsked')}catch(e){}if(!asked&&OFF.savedAll<OFF.all*0.9){ui.offAsk=true;H.render()}}).catch(()=>{}),1200);
