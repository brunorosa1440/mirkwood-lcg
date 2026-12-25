// ===== Game history: victories and defeats per scenario, with the decks used =====
const histList=()=>{try{return JSON.parse(localStorage.getItem('mk.hist')||'[]')}catch(e){return[]}};
const histSave=l=>{try{localStorage.setItem('mk.hist',JSON.stringify(l))}catch(e){}};
const histFor=name=>histList().filter(h=>h.name===name);
function histTag(name){const l=histFor(name);if(!l.length)return'';const w=l.filter(h=>h.res==='win').length,d=l.length-w;
  return `<span class="rec" title="${w} victor${w===1?'y':'ies'}, ${d} defeat${d===1?'':'s'}">${w?`<b class="w">🏆 ${w}</b>`:''}${d?`<b class="l">✗ ${d}</b>`:''}</span>`}
function histBlock(name){const l=histFor(name);if(!l.length)return'';const wins=l.filter(h=>h.res==='win'),d=l.length-wins.length;
  const fmt=iso=>new Date(iso).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  return `<div class="hist"><p><b>Your record:</b> ${wins.length} victor${wins.length===1?'y':'ies'} · ${d} defeat${d===1?'':'s'}</p>
   ${wins.length?`<ul>${wins.slice().reverse().slice(0,6).map(h=>`<li><span>${fmt(h.date)} · ${esc(h.diff)}${h.round?' · round '+h.round:''}</span>${h.decks.map((dk,i)=>`<button class="link" data-histdeck="${h.id}:${i}">${esc(dk.name)}</button>`).join(' + ')}</li>`).join('')}</ul>`:''}</div>`}
function histDeckBox(){const v=ui.histDeck;if(!v)return'';const d=v.deck,groups={};for(const[id,q]of d.cards){const x=mdef(id);(groups[x.type]=groups[x.type]||[]).push([x,q,id])}
  return `<div class="modal" id="hdbg"><div class="box"><div class="ph2"><h3>${esc(d.name)}</h3><button class="ib" id="hdx" aria-label="Close">✕</button></div>
   <p class="muted">Used to win ${esc(v.scen)} · ${deckSize(d)} cards · starting threat ${d.heroes.reduce((t,id)=>t+(mdef(id).cost||0),0)}</p>
   <div class="btns" style="justify-content:flex-start"><button class="gold" id="hdadd" ${v.added?'disabled':''}>${v.added?'Added to your decks ✓':'Add to my decks'}</button></div>
   ${heroStrip(d.heroes)}${['Ally','Attachment','Event','Player Side Quest'].filter(t=>groups[t]).map(t=>`<h4>${PLURAL[t]||t} <small>${groups[t].reduce((a,[,q])=>a+q,0)}</small></h4><div class="grid">${groups[t].map(([x,q,id])=>`<div class="tile" data-def="${id}"><div class="card">${face(x)}${imgTag(x)}</div><em class="bd cnt">×${q}</em></div>`).join('')}</div>`).join('')}</div></div>`}
// ending a game
function mEndBox(){const e=ui.mend;if(!e)return'';
  if(e.step==='done')return `<div class="modal"><div class="box sm"><div class="ph2"><h3>${e.res==='win'?'Victory!':'Defeat'}</h3><button class="ib" id="me-x" aria-label="Close">✕</button></div>
    <p>The game was saved as a ${e.res==='win'?'victory':'defeat'} for ${esc(M.scen.name)}${M.scen.diff!=='Normal'?' ('+esc(M.scen.diff)+')':''}. You can see it when you choose this scenario.</p>
    <div class="btns">${M.camp?'<button class="ghost" id="me-camp">Record in the campaign</button>':''}<button class="ghost" id="me-x2">Stay at the table</button><button class="gold" id="me-menu">Back to menu</button></div></div></div>`;
  if(e.step==='confirm')return `<div class="modal"><div class="box sm"><div class="ph2"><h3>End the game</h3><button class="ib" id="me-x" aria-label="Close">✕</button></div>
    <p>Mark this game as a <b>${e.res==='win'?'victory':'defeat'}</b>?</p>
    <div class="btns"><button class="ghost" id="me-back">Back</button><button class="${e.res==='win'?'gold':'danger'}" id="me-yes">Yes, mark as ${e.res==='win'?'victory':'defeat'}</button></div></div></div>`;
  return `<div class="modal"><div class="box sm"><div class="ph2"><h3>End the game</h3><button class="ib" id="me-x" aria-label="Close">✕</button></div>
    <p>How did ${esc(M.scen.name)} end?</p>${M.histId?'<p class="muted">This game was already recorded; choosing again replaces that result.</p>':''}
    <div class="btns endch"><button class="gold" data-meres="win">🏆 Victory</button><button class="danger" data-meres="loss">✗ Defeat</button></div>
    <div class="btns"><button class="link" id="me-x2">Cancel, keep playing</button></div></div></div>`}
function mEndRecord(res){const l=histList(),id=M.histId||Date.now();
  const e={id,name:M.scen.name,diff:M.scen.diff||'Normal',date:new Date().toISOString(),res,round:M.round||0,threat:M.threat,np:M.np||1,decks:M.decksUsed||[{name:M.deckName,heroes:[],cards:[]}]};
  const i=l.findIndex(h=>h.id===id);if(i>=0)l[i]=e;else l.push(e);histSave(l);M.histId=id;M.ended=res;
  mLog(`Game ended: ${res==='win'?'victory':'defeat'} (recorded).`);mSave()}
document.addEventListener('click',e=>{const t=e.target.closest('#m-end,[data-meres],#me-yes,#me-back,#me-x,#me-x2,#me-menu,#me-camp,[data-histdeck],#hdx,#hdadd,#hdbg');if(!t)return;
  if(t.id==='hdbg'){if(e.target===t){ui.histDeck=null;H.render()}return}
  e.stopPropagation();const id=t.id;
  if(id==='m-end'){ui.more=false;ui.mend={step:'choose'}}
  else if(t.dataset.meres)ui.mend={step:'confirm',res:t.dataset.meres};
  else if(id==='me-back')ui.mend={step:'choose'};
  else if(id==='me-yes'){mEndRecord(ui.mend.res);ui.mend={step:'done',res:ui.mend.res}}
  else if(id==='me-x'||id==='me-x2')ui.mend=null;
  else if(id==='me-menu'){ui.mend=null;location.hash='play';return}
  else if(id==='me-camp'){ui.mend=null;openCamp()}
  else if(t.dataset.histdeck){const[hid,i]=t.dataset.histdeck.split(':'),h=histList().find(x=>String(x.id)===hid);if(h&&h.decks[+i])ui.histDeck={deck:h.decks[+i],scen:h.name}}
  else if(id==='hdx')ui.histDeck=null;
  else if(id==='hdadd'&&ui.histDeck){const d=ui.histDeck.deck,l=deckList();l.push({name:d.name,heroes:d.heroes,cards:d.cards});saveDecks(l);ui.histDeck.added=true}
  H.render()},true);
