// ===== Deck database: every published decklist of RingsDB, copied into this site every day =====
const LIB={idx:null,err:'',loading:false,years:{},q:'',sort:'new',n:60,msg:''};
async function libLoad(){if(LIB.idx||LIB.loading)return;LIB.loading=true;LIB.err='';
  try{await needCards();const x=await loadJSON('data/decklists/index.json');
    x.hn=x.heroes.map(id=>norm((MC[id]||[{}])[0].name||''));LIB.idx=x}
  catch(e){LIB.err=navigator.onLine?'The deck database is not ready yet. The first copy from RingsDB is being made; come back in about an hour.':'The deck database needs internet the first time you open it.'}
  LIB.loading=false;H.render()}
async function libOpen(id,date){const y=date.slice(0,4);ui.libView={loading:true};H.render();
  try{const list=LIB.years[y]||(LIB.years[y]=await loadJSON(`data/decklists/${y}.json`)),d=list.find(x=>x.i===id);
    const ok=c=>!String(c).startsWith('r:')&&MC[c];const miss=d.h.filter(c=>!ok(c)).length+d.s.filter(([c])=>!ok(c)).length;
    ui.libView={src:d,miss,deck:{name:d.n,heroes:d.h.filter(ok),cards:d.s.filter(([c])=>ok(c))}}}
  catch(e){ui.libView={err:'Could not open this deck. Check your internet connection.'}}
  window.scrollTo(0,0);H.render()}
function libRows(){const x=LIB.idx,q=norm(LIB.q),words=LIB.q.trim().toLowerCase().split(/\s+/).filter(Boolean).map(norm).filter(Boolean);
  let r=x.decks;if(words.length)r=r.filter(([,n,u,,,hs])=>{const hay=norm(n)+' '+norm(u)+' '+hs.map(h=>x.hn[h]).join(' ');return words.every(w=>hay.includes(w))});
  if(LIB.sort==='liked')r=[...r].sort((a,b)=>b[4]-a[4]);return r}
function pageLibrary(){
  const v=ui.libView;
  if(v){if(v.loading)return `<main class="page"><p class="muted">Opening the deck…</p></main>`;
    if(v.err)return `<main class="page"><button class="ghost" id="lib-back">← Deck database</button><p class="bad">${esc(v.err)}</p></main>`;
    const d=v.deck,s=v.src,groups={};for(const[id,q]of d.cards){const x=mdef(id);(groups[x.type]=groups[x.type]||[]).push([x,q,id])}
    return `<main class="page"><button class="ghost" id="lib-back">← Deck database</button><h1>${esc(d.name)}</h1>
     <p class="lede">${s.u?'by '+esc(s.u)+' · ':''}${esc(s.d)} · ♥ ${s.v} · ${deckSize(d)} cards · starting threat ${d.heroes.reduce((t,id)=>t+(mdef(id).cost||0),0)}</p>
     ${v.miss?`<p class="muted">${v.miss} card${v.miss>1?'s are':' is'} not in the game yet and ${v.miss>1?'were':'was'} left out.</p>`:''}
     <div class="btns" style="justify-content:flex-start"><button class="gold" id="lib-add" ${v.added?'disabled':''}>${v.added?'Added to your decks ✓':'Add to my decks'}</button><a class="ghost btnl" href="https://ringsdb.com/decklist/view/${s.i}" target="_blank" rel="noopener">Open on RingsDB</a></div>
     ${heroStrip(d.heroes)}
     ${['Ally','Attachment','Event','Player Side Quest','Contract','Treasure'].filter(t=>groups[t]).map(t=>`<h2>${PLURAL[t]||t} <small>${groups[t].reduce((a,[,q])=>a+q,0)}</small></h2><div class="grid">${groups[t].map(([x,q,id])=>`<div class="tile" data-def="${id}"><div class="card">${face(x)}${imgTag(x)}</div><em class="bd cnt">×${q}</em></div>`).join('')}</div>`).join('')}</main>`}
  if(!LIB.idx){libLoad();return `<main class="page"><h1>Deck database</h1>${LIB.err?`<p class="bad">${esc(LIB.err)}</p>`:'<p class="muted">Loading the deck database…</p>'}</main>`}
  const r=libRows(),x=LIB.idx;
  const rows=r.slice(0,LIB.n).map(([i,n,u,dt,vt,hs])=>`<div class="deck" data-lib="${i}" data-libd="${dt}">${heroStrip(hs.map(h=>x.heroes[h]).filter(id=>MC[id]))}<b>${esc(n)}</b><small>${u?esc(u)+' · ':''}${dt} · ♥ ${vt}</small></div>`).join('');
  return `<main class="page"><h1>Deck database</h1><p class="lede">All ${x.decks.length.toLocaleString('en')} published decks from RingsDB, kept in this site and updated every day (last update ${esc(x.updated)}). Open one to add it to your decks.</p>
   <div class="libbar"><input id="libq" type="search" placeholder="Search by deck name, hero or author" value="${esc(LIB.q)}" autocomplete="off">
    <div class="seg"><button class="${LIB.sort==='new'?'on':''}" data-libsort="new">Newest</button><button class="${LIB.sort==='liked'?'on':''}" data-libsort="liked">Most liked</button></div></div>
   <p class="muted">${r.length.toLocaleString('en')} deck${r.length===1?'':'s'}</p>
   <div class="decks">${rows}</div>${r.length>LIB.n?'<div class="btns"><button class="ghost" id="lib-more">Show more</button></div>':''}</main>`}
document.addEventListener('input',e=>{if(e.target.id!=='libq')return;LIB.q=e.target.value;LIB.n=60;H.render();const b=document.getElementById('libq');if(b){b.focus();b.setSelectionRange(b.value.length,b.value.length)}});
document.addEventListener('click',e=>{const t=e.target.closest('[data-lib],[data-libsort],#lib-back,#lib-add,#lib-more');if(!t)return;
  if(t.dataset.lib)return libOpen(+t.dataset.lib,t.dataset.libd);
  if(t.dataset.libsort){LIB.sort=t.dataset.libsort;LIB.n=60;return H.render()}
  if(t.id==='lib-back'){ui.libView=null;return H.render()}
  if(t.id==='lib-more'){LIB.n+=60;return H.render()}
  if(t.id==='lib-add'&&ui.libView&&ui.libView.deck){const d=ui.libView.deck,l=deckList();l.push({name:d.name,heroes:d.heroes,cards:d.cards,from:'ringsdb:'+ui.libView.src.i});saveDecks(l);ui.libView.added=true;H.render()}});
