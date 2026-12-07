// ===== Deck database: every published decklist of RingsDB, copied into this site every day =====
const LIB={idx:null,full:null,res:null,page:0,tried:false,searching:false,err:'',loading:false,years:{},q:'',msg:'',open:true,packsBox:false,
  f:{sphere:'',core:3,top:'=',thr:'',used:[],unused:[],author:'',name:'',sort:'new',desc:false}};
try{LIB.packs=JSON.parse(localStorage.getItem('mk.libpacks')||'null')}catch(e){LIB.packs=null}
const SPHS=['Leadership','Lore','Spirit','Tactics','Neutral','Baggins','Fellowship'];
const PER=12;
function libPrep(x){const m=id=>(MC[id]||[{}])[0];x.hn=x.heroes.map(id=>norm(m(id).name||''));x.hs=x.heroes.map(id=>m(id).sphere||'');x.hp=x.heroes.map(id=>m(id).pack||'');x.hc=x.heroes.map(id=>m(id).cost||0);
  x.cards=x.cards||[];x.coreq=x.coreq||[];x.cn=x.cards.map(id=>norm(m(id).name||''));x.cs=x.cards.map(id=>m(id).sphere||'');x.cp=x.cards.map(id=>m(id).pack||'');return x}
// on opening the page only the newest decks are loaded (a small file); everything else only when you press Search
async function libLoad(){if(LIB.idx||LIB.loading||LIB.tried)return;LIB.loading=true;LIB.tried=true;LIB.err='';
  try{await needCards();let x;try{x=await loadJSON('data/decklists/recent.json')}catch(e){x=await loadJSON('data/decklists/index.json');LIB.full=libPrep(x)}
    LIB.idx=libPrep(x)}
  catch(e){LIB.err=navigator.onLine?'The deck database is not ready yet. The first copy from RingsDB is being made; come back in about an hour.':'The deck database needs internet the first time you open it.'}
  LIB.loading=false;H.render()}
async function libSearch(){if(LIB.searching)return;LIB.searching=true;LIB.err2='';H.render();
  try{if(!LIB.full)LIB.full=libPrep(await loadJSON('data/decklists/index.json'));LIB.res=libRows(LIB.full);LIB.page=0}
  catch(e){LIB.err2='Could not load all the decks. Check your internet connection and try again.'}
  LIB.searching=false;H.render();const r=document.querySelector('.libres');if(r)r.scrollIntoView({block:'start',behavior:'smooth'})}
// a small, safe Markdown reader for RingsDB descriptions (all HTML is shown as text)
function libMd(md){const codes=LIB.rcards||{};
  // a few plain formatting tags written as HTML are kept; any other tag (scripts, images…) is dropped
  const tags=h=>h.replace(/&lt;(\/?)(b|i|strong|em|u|br|hr|p|ul|ol|li|h[1-6]|blockquote)(?:\s[^&]*?)?\s*\/?&gt;/gi,(m,c,t)=>{t=t.toLowerCase();if(/^h[12]$/.test(t))t='h3';return `<${c}${t}>`})
    .replace(/&lt;\/?[a-z][^&]*?&gt;/gi,'');
  const inl=t=>tags(esc(t)).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,txt,url)=>{const c=url.match(/\/card\/(\d{5})/);
      if(c){const id=(codes[c[1]]&&codes[c[1]][4]||'').toLowerCase();return MC[id]?`<a class="clink" data-def="${id}">${txt}</a>`:`<b>${txt}</b>`}
      const u=url.replace(/&amp;/g,'&');const href=/^https?:/.test(u)?u:/^\//.test(u)?'https://ringsdb.com'+u:'';return href?`<a href="${esc(href)}" target="_blank" rel="noopener">${txt}</a>`:txt})
    .replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/__([^_]+)__/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<i>$2</i>').replace(/(^|\W)_([^_\n]+)_(?=\W|$)/g,'$1<i>$2</i>');
  const out=[];let list=null,para=[];const flush=()=>{if(para.length){out.push('<p>'+para.map(inl).join('<br>')+'</p>');para=[]}if(list){out.push(`<${list.t}>`+list.i.map(x=>'<li>'+inl(x)+'</li>').join('')+`</${list.t}>`);list=null}};
  for(const raw of String(md).replace(/\r/g,'').split('\n')){const l=raw.trimEnd();let m;
    if(!l.trim()){flush();continue}
    if((m=l.match(/^\s{0,3}(#{1,6})\s+(.*)$/))){flush();const n=Math.min(6,m[1].length+2);out.push(`<h${n}>${inl(m[2])}</h${n}>`);continue}
    if(/^\s*([-*_])\s*\1\s*\1[\s\1]*$/.test(l)){flush();out.push('<hr>');continue}
    if((m=l.match(/^\s*>\s?(.*)$/))){flush();out.push('<blockquote>'+inl(m[1])+'</blockquote>');continue}
    if((m=l.match(/^\s*([-*+•])\s+(.*)$/))||(m=l.match(/^\s*(\d+)[.)]\s+(.*)$/))){const t=/\d/.test(m[1])?'ol':'ul';if(para.length){const p=para;para=[];out.push('<p>'+p.map(inl).join('<br>')+'</p>')}
      if(!list||list.t!==t){if(list)flush();list={t,i:[]}}list.i.push(m[2]);continue}
    if(list)flush();para.push(l)}
  flush();return out.join('')}
async function libOpen(id,date){const y=date.slice(0,4);ui.libView={loading:true};H.render();
  try{const list=LIB.years[y]||(LIB.years[y]=await loadJSON(`data/decklists/${y}.json`)),d=list.find(x=>x.i===id);
    LIB.descs=LIB.descs||{};let md='';if(d.ds!==0){try{const dy=LIB.descs[y]||(LIB.descs[y]=await loadJSON(`data/decklists/desc/${y}.json`));md=dy[String(id)]||''}catch(e){}}
    if(md&&!LIB.rcards){try{LIB.rcards=await loadJSON('data/decklists/cards_ringsdb.json')}catch(e){LIB.rcards={}}}
    const ok=c=>!String(c).startsWith('r:')&&MC[c];const miss=d.h.filter(c=>!ok(c)).length+d.s.filter(([c])=>!ok(c)).length;
    ui.libView={src:d,miss,md,deck:{name:d.n,heroes:d.h.filter(ok),cards:d.s.filter(([c])=>ok(c))}}}
  catch(e){ui.libView={err:'Could not open this deck. Check your internet connection.'}}
  window.scrollTo(0,0);H.render()}
function libActive(){const f=LIB.f;return [f.sphere,f.core<3,f.thr!=='',f.used.length,f.unused.length,f.author,f.name,f.desc,LIB.packs].filter(Boolean).length}
function libRows(x){const f=LIB.f,words=LIB.q.trim().toLowerCase().split(/\s+/).filter(Boolean).map(norm).filter(Boolean);
  const au=norm(f.author),nm=norm(f.name),thr=f.thr===''?null:+f.thr,allow=LIB.packs&&new Set(LIB.packs);
  const r=x.decks.filter(([,n,u,,,hs,t,ds,cs=[]])=>{
    if(words.length){const hay=norm(n)+' '+norm(u)+' '+hs.map(h=>x.hn[h]).join(' ');if(!words.every(w=>hay.includes(w)))return false}
    if(au&&!norm(u).includes(au))return false;if(nm&&!norm(n).includes(nm))return false;if(f.desc&&!ds)return false;
    if(thr!=null){const tt=t||hs.reduce((a,h)=>a+x.hc[h],0);if(f.top==='='?tt!==thr:f.top==='<'?tt>=thr:tt<=thr)return false}
    if(f.sphere&&!hs.some(h=>x.hs[h]===f.sphere)&&!cs.some(c=>x.cs[c>>3]===f.sphere))return false;
    if(f.core<3&&cs.some(c=>{const q=x.coreq[c>>3];return q&&(c&7)+1>q*f.core}))return false;
    if(f.used.length||f.unused.length){const has=g=>hs.some(h=>g.ids.has(x.heroes[h]))||cs.some(c=>g.ids.has(x.cards[c>>3]));
      if(!f.used.every(has))return false;if(f.unused.some(has))return false}
    if(allow&&(hs.some(h=>!allow.has(x.hp[h]))||cs.some(c=>!allow.has(x.cp[c>>3]))))return false;
    return true});
  const S={new:(a,b)=>a[3]<b[3]?1:-1,old:(a,b)=>a[3]>b[3]?1:-1,liked:(a,b)=>b[4]-a[4],name:(a,b)=>a[1].localeCompare(b[1])};
  return f.sort==='new'?r:r.sort(S[f.sort])}
function libPacks(){const seen=new Set(),out=[];for(const v of Object.values(MC)){const d=v[0];if(d.back==='player'&&d.pack&&!seen.has(d.pack)){seen.add(d.pack);out.push(d.pack)}}return out}
// card suggestions: one entry per card version (name + type + sphere), like RingsDB
function libGroups(){if(LIB.groups)return LIB.groups;const m=new Map();
  for(const[id,v]of Object.entries(MC)){const d=v[0];if(d.back!=='player'||!d.name)continue;const k=norm(d.name)+'|'+d.type+'|'+(d.sphere||'');
    if(!m.has(k))m.set(k,{l:d.name,t:d.type,sp:d.sphere||'Neutral',n:norm(d.name),ids:new Set()});m.get(k).ids.add(id)}
  return LIB.groups=[...m.values()].sort((a,b)=>a.l.localeCompare(b.l)||(a.t==='Hero'?-1:1))}
function libSuggest(q){const n=norm(q);if(n.length<2)return[];const g=libGroups();
  return[...g.filter(x=>x.n.startsWith(n)),...g.filter(x=>!x.n.startsWith(n)&&x.n.includes(n))].slice(0,8)}
function libAc(k){const a=LIB.ac;if(!a||a.k!==k||!a.items.length)return'';
  return `<div class="acl" role="listbox">${a.items.map((g,i)=>`<button type="button" class="${i===a.sel?'on':''}" data-lac="${i}" role="option" style="--sc:${SPH[g.sp]||'#8c8778'}">${coin(g.sp)}<b>${esc(g.l)}</b><i>${esc(g.t)}</i></button>`).join('')}</div>`}
const libChip=(k,g,i)=>`<span class="chipb on" style="--sc:${SPH[g.sp]||'#8c8778'}">${coin(g.sp)} ${esc(g.l)} <small>${esc(g.t)}</small> <button class="cx" data-lrm="${k}:${i}" aria-label="Remove">✕</button></span>`;
function libNames(){if(LIB.names)return LIB.names;const s=new Set();for(const v of Object.values(MC)){const d=v[0];if(d.back==='player')s.add(d.name)}return LIB.names=[...s].sort()}
function libFilters(){const f=LIB.f,chips=(k)=>f[k].map((n,i)=>`<span class="chipb on">${esc(n)} <button class="cx" data-lrm="${k}:${i}" aria-label="Remove">✕</button></span>`).join('');
  const nm=k=>(LIB.names||[]).find(n=>norm(n)===k)||k;
  return `<div class="libf">
   <div class="fld"><label for="lf-sphere">Sphere</label><select id="lf-sphere" data-lf="sphere"><option value="">any</option>${SPHS.map(s=>`<option ${f.sphere===s?'selected':''}>${s}</option>`).join('')}</select></div>
   <div class="fld"><label for="lf-core">Number of Core Sets</label><select id="lf-core" data-lf="core">${[1,2,3].map(n=>`<option ${f.core===n?'selected':''}>${n}</option>`).join('')}</select></div>
   <div class="fld"><label for="lf-thr">Starting threat</label><div class="two"><select data-lf="top" aria-label="Compare">${['=','<','>'].map(o=>`<option ${f.top===o?'selected':''}>${o}</option>`).join('')}</select><input id="lf-thr" data-lf="thr" type="number" inputmode="numeric" value="${esc(f.thr)}" placeholder="any"></div></div>
   <div class="fld"><label for="lf-sort">Sort</label><select id="lf-sort" data-lf="sort">${[['new','Newest'],['old','Oldest'],['liked','Most liked'],['name','Name']].map(([k,l])=>`<option value="${k}" ${f.sort===k?'selected':''}>${l}</option>`).join('')}</select></div>
   <div class="fld w2"><label for="lf-used">Cards used</label><div class="acw"><input id="lf-used" data-lcard="used" placeholder="Enter card name" autocomplete="off" value="${LIB.ac&&LIB.ac.k==='used'?esc(LIB.ac.q):''}">${libAc('used')}</div><div class="chips">${f.used.map((g,i)=>libChip('used',g,i)).join('')}</div></div>
   <div class="fld w2"><label for="lf-unused">Cards not used</label><div class="acw"><input id="lf-unused" data-lcard="unused" placeholder="Enter card name" autocomplete="off" value="${LIB.ac&&LIB.ac.k==='unused'?esc(LIB.ac.q):''}">${libAc('unused')}</div><div class="chips">${f.unused.map((g,i)=>libChip('unused',g,i)).join('')}</div></div>
   <div class="fld"><label for="lf-author">Author name</label><input id="lf-author" data-lf="author" value="${esc(f.author)}" placeholder="Enter author name" autocomplete="off"></div>
   <div class="fld"><label for="lf-name">Decklist name</label><input id="lf-name" data-lf="name" value="${esc(f.name)}" placeholder="Enter text to search in name" autocomplete="off"></div>
   <label class="chk w2"><input type="checkbox" data-lf="desc" ${f.desc?'checked':''}> Require a deck description</label>
   <div class="w2 btns" style="justify-content:flex-start"><button class="ghost" id="lib-packs">Select allowed packs</button><span class="muted">${LIB.packs?`${LIB.packs.length} on, ${libPacks().length-LIB.packs.length} off`:'All packs allowed'}</span>${libActive()?'<button class="ghost" id="lib-clear">Clear filters</button>':''}</div>
</div>`}
function libPacksBox(){const all=libPacks(),on=new Set(LIB.packs||all);
  return `<div class="modal" id="libpbg"><div class="box"><div class="ph2"><h3>Allowed packs</h3><button class="ib" id="lib-px" aria-label="Close">✕</button></div>
   <p class="muted">Only decks that use cards from the packs you tick are shown.</p><div class="btns" style="justify-content:flex-start"><button class="ghost" id="lib-pall">All</button><button class="ghost" id="lib-pnone">None</button></div>
   <div class="packl">${all.map(p=>`<label class="chk"><input type="checkbox" data-lpack="${esc(p)}" ${on.has(p)?'checked':''}> ${esc(p)}</label>`).join('')}</div>
   <div class="btns"><button class="gold" id="lib-px2">Done</button></div></div></div>`}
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
     ${v.md?`<details class="ldesc" open><summary>Description</summary><div class="md">${libMd(v.md)}</div></details>`:'<p class="muted">The author did not write a description for this deck on RingsDB.</p>'}
     ${['Ally','Attachment','Event','Player Side Quest','Contract','Treasure'].filter(t=>groups[t]).map(t=>`<h2>${PLURAL[t]||t} <small>${groups[t].reduce((a,[,q])=>a+q,0)}</small></h2><div class="grid">${groups[t].map(([x,q,id])=>`<div class="tile" data-def="${id}"><div class="card">${face(x)}${imgTag(x)}</div><em class="bd cnt">×${q}</em></div>`).join('')}</div>`).join('')}</main>`}
  if(!LIB.idx){libLoad();return `<main class="page"><h1>Deck database</h1>${LIB.err?`<p class="bad">${esc(LIB.err)}</p><div class="btns" style="justify-content:flex-start"><button class="ghost" id="lib-retry">Try again</button></div>`:'<p class="muted">Loading the newest decks…</p>'}</main>`}
  const x=LIB.res?LIB.full:LIB.idx,r=LIB.res||x.decks,pages=Math.max(1,Math.ceil(r.length/PER)),pg=Math.min(LIB.page,pages-1);
  const rows=r.slice(pg*PER,pg*PER+PER).map(([i,n,u,dt,vt,hs,,ds])=>`<div class="deck" data-lib="${i}" data-libd="${dt}">${heroStrip(hs.map(h=>x.heroes[h]).filter(id=>MC[id]))}<b>${esc(n)}</b><small>${u?esc(u)+' · ':''}${dt} · ♥ ${vt}${ds?' · <span class="hasd">✎ Description</span>':''}</small></div>`).join('');
  const nav=pages>1?`<div class="pager"><button class="ghost" data-lpg="0" ${pg?'':'disabled'} aria-label="First page">«</button><button class="ghost" data-lpg="${pg-1}" ${pg?'':'disabled'} aria-label="Previous page">‹</button><span>Page ${pg+1} of ${pages.toLocaleString('en')}</span><button class="ghost" data-lpg="${pg+1}" ${pg<pages-1?'':'disabled'} aria-label="Next page">›</button><button class="ghost" data-lpg="${pages-1}" ${pg<pages-1?'':'disabled'} aria-label="Last page">»</button></div>`:'';
  const tot=x.total||(LIB.full&&LIB.full.decks.length)||x.decks.length;
  return `<main class="page"><h1>Deck database</h1><p class="lede">${tot.toLocaleString('en')} published decks from RingsDB, kept in this site and updated every day (last update ${esc(x.updated)}).</p>
   <form class="libbar" id="libform"><input id="libq" type="search" placeholder="Deck name, hero or author" value="${esc(LIB.q)}" autocomplete="off" enterkeyhint="search">
    <button class="gold" type="submit" ${LIB.searching?'disabled':''}>${LIB.searching?'Searching…':'Search'}</button>
    <button class="ghost ${LIB.open?'on':''}" type="button" id="lib-ftog" aria-expanded="${LIB.open}">Filters${libActive()?' ('+libActive()+')':''}</button></form>${LIB.open?libFilters():''}${LIB.packsBox?libPacksBox():''}
   ${LIB.err2?`<p class="bad">${esc(LIB.err2)}</p>`:''}
   <div class="libres"><h2>${LIB.res?`${r.length.toLocaleString('en')} deck${r.length===1?'':'s'} found`:'Newest decks'}${LIB.res?' <button class="ghost sm" id="lib-reset">Show newest</button>':''}</h2>
   ${rows?`<div class="decks">${rows}</div>`:'<p class="muted">No decks match. Try fewer filters.</p>'}${nav}</div></main>`}
function libRefocus(id){const b=document.getElementById(id);if(b){b.focus();try{b.setSelectionRange(b.value.length,b.value.length)}catch(e){}}}
function libPick(k,g){if(g&&!LIB.f[k].includes(g))LIB.f[k].push(g);LIB.ac=null;H.render();libRefocus(k==='used'?'lf-used':'lf-unused')}
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='libq'){LIB.q=t.value;return}
  if(t.dataset&&t.dataset.lcard){LIB.ac={k:t.dataset.lcard,q:t.value,items:libSuggest(t.value),sel:0};H.render();libRefocus(t.id);return}
  if(t.dataset&&t.dataset.lf&&t.tagName==='INPUT'&&t.type!=='checkbox')LIB.f[t.dataset.lf]=t.value});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset&&t.dataset.lpack){const all=libPacks(),on=new Set(LIB.packs||all);t.checked?on.add(t.dataset.lpack):on.delete(t.dataset.lpack);LIB.packs=on.size===all.length?null:all.filter(p=>on.has(p));
    try{LIB.packs?localStorage.setItem('mk.libpacks',JSON.stringify(LIB.packs)):localStorage.removeItem('mk.libpacks')}catch(e){}H.render();return}
  if(t.dataset&&t.dataset.lf&&(t.tagName==='SELECT'||t.type==='checkbox')){const k=t.dataset.lf;LIB.f[k]=t.type==='checkbox'?t.checked:k==='core'?+t.value:t.value}});
document.addEventListener('keydown',e=>{const t=e.target;if(!t.dataset)return;
  if(t.dataset.lcard&&LIB.ac&&LIB.ac.items.length&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();const a=LIB.ac;a.sel=(a.sel+(e.key==='ArrowDown'?1:-1)+a.items.length)%a.items.length;H.render();libRefocus(t.id);return}
  if(t.dataset.lcard&&e.key==='Escape'){LIB.ac=null;H.render();return}
  if(e.key!=='Enter')return;
  if(t.dataset.lcard){e.preventDefault();const a=LIB.ac;if(a&&a.k===t.dataset.lcard&&a.items.length&&t.value.trim())libPick(a.k,a.items[a.sel]);else libSearch();return}
  if(t.dataset.lf&&t.tagName==='INPUT'){e.preventDefault();libSearch()}});
document.addEventListener('submit',e=>{if(e.target.id!=='libform')return;e.preventDefault();const q=document.getElementById('libq');if(q)LIB.q=q.value;if(q)q.blur();libSearch()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-lib],[data-libsort],[data-lrm],#lib-back,#lib-add,#lib-more,#lib-ftog,#lib-packs,#lib-px,#lib-px2,#lib-pall,#lib-pnone,#lib-clear,#libpbg,#lib-retry,#lib-reset,[data-lpg],[data-lac]');
  if(LIB.ac&&!(t&&t.dataset.lac)&&!e.target.closest('[data-lcard]')){LIB.ac=null;H.render()}
  if(!t)return;
  if(t.dataset.lac){libPick(LIB.ac.k,LIB.ac.items[+t.dataset.lac]);return}
  if(t.dataset.lpg){LIB.page=+t.dataset.lpg;H.render();const r=document.querySelector('.libres');if(r)r.scrollIntoView({block:'start'});return}
  if(t.id==='lib-retry'){LIB.tried=false;LIB.err='';H.render();return}
  if(t.id==='lib-reset'){LIB.res=null;LIB.page=0;return H.render()}
  if(t.id==='libpbg'){if(e.target===t){LIB.packsBox=false;H.render()}return}
  if(t.id==='lib-ftog'){LIB.open=!LIB.open;return H.render()}
  if(t.id==='lib-packs'){LIB.packsBox=true;return H.render()}
  if(t.id==='lib-px'||t.id==='lib-px2'){LIB.packsBox=false;return H.render()}
  if(t.id==='lib-pall'||t.id==='lib-pnone'){LIB.packs=t.id==='lib-pall'?null:[];try{LIB.packs?localStorage.setItem('mk.libpacks','[]'):localStorage.removeItem('mk.libpacks')}catch(e){}return H.render()}
  if(t.id==='lib-clear'){LIB.f={sphere:'',core:3,top:'=',thr:'',used:[],unused:[],author:'',name:'',sort:LIB.f.sort,desc:false};LIB.ac=null;LIB.packs=null;LIB.q='';try{localStorage.removeItem('mk.libpacks')}catch(e){}return H.render()}
  if(t.dataset.lrm){const[k,i]=t.dataset.lrm.split(':');LIB.f[k].splice(+i,1);return H.render()}
  if(t.dataset.lib)return libOpen(+t.dataset.lib,t.dataset.libd);
  if(t.id==='lib-back'){ui.libView=null;return H.render()}
  if(t.id==='lib-add'&&ui.libView&&ui.libView.deck){const d=ui.libView.deck,l=deckList();l.push({name:d.name,heroes:d.heroes,cards:d.cards,from:'ringsdb:'+ui.libView.src.i});saveDecks(l);ui.libView.added=true;H.render()}});
