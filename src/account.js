// ===== Account: the same Firebase account as ASOIAF SIM (username + password) =====
// Decks, campaigns and the game in progress are kept under users/<uid>/d/mk_* in the
// asoiafsim Realtime Database, so they follow you to every device. Uses the Firebase REST API.
const FB={key:'AIzaSyD-70C0eHiS7-Gdk5qny6sySLChki74sQc',db:'https://asoiafsim-default-rtdb.europe-west1.firebasedatabase.app',dom:'@asoiafsim.app'};
const SYNC={'mk_decks':'mk.decks','mk_camps':'mk.camps','mk_msave':'mk.msave','mk_hist':'mk.hist'};
const ACC={st:'',msg:'',busy:false};
const accGet=()=>{try{return JSON.parse(localStorage.getItem('mk.acc')||'null')}catch(e){return null}};
const accPut=a=>{try{a?localStorage.setItem('mk.acc',JSON.stringify(a)):localStorage.removeItem('mk.acc')}catch(e){}};
const ukey=u=>String(u||'').trim().toLowerCase();
const FBERR={EMAIL_EXISTS:'That name is already taken.',EMAIL_NOT_FOUND:'No account with that name.',INVALID_PASSWORD:'Wrong password.',INVALID_LOGIN_CREDENTIALS:'Wrong name or password.',
  USER_DISABLED:'This account is disabled.',TOO_MANY_ATTEMPTS_TRY_LATER:'Too many attempts. Try again later.',WEAK_PASSWORD:'The password needs at least 6 characters.',
  API_KEY_HTTP_REFERRER_BLOCKED:'The Firebase project does not allow this website yet (API key restriction). Add brunorosa1440.github.io to the allowed websites of the API key.'};
async function fbAuth(path,body){
  const r=await fetch(`https://identitytoolkit.googleapis.com/v1/${path}?key=${FB.key}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));
  if(!r.ok){const c=(j.error&&j.error.message||'ERROR').split(' ')[0];const d=(j.error&&j.error.details||[]).map(x=>x.reason).join(' ');throw new Error(FBERR[c]||FBERR[d]||('Firebase: '+c))}
  return j}
async function accToken(){
  const a=accGet();if(!a)throw new Error('Not signed in.');
  if(a.idToken&&a.exp>Date.now()+60000)return a;
  const r=await fetch(`https://securetoken.googleapis.com/v1/token?key=${FB.key}`,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.refreshToken)});
  const j=await r.json();if(!r.ok)throw new Error('Your session expired. Sign in again.');
  Object.assign(a,{idToken:j.id_token,refreshToken:j.refresh_token,exp:Date.now()+(+j.expires_in)*1000});accPut(a);return a}
async function dbReq(method,path,body){
  const a=await accToken();
  const r=await fetch(`${FB.db}/${path}.json?auth=${a.idToken}`,{method,headers:{'content-type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
  if(!r.ok){const t=await r.text();throw new Error(/permission/i.test(t)?'The database refused the request (permission denied).':'Database error '+r.status)}
  const t=await r.text();return t?JSON.parse(t):null}
function signedIn(a){accPut({uid:a.localId,name:a.name,idToken:a.idToken,refreshToken:a.refreshToken,exp:Date.now()+(+a.expiresIn)*1000})}
async function accRegister(name,pw){
  try{return await accRegister0(name,pw)}catch(e){
    if(e.message!==FBERR.EMAIL_EXISTS)throw e;
    // the name already exists (an ASOIAF SIM account): just sign in with it
    try{await accLogin(name,pw);ACC.msg='';return}catch(e2){
      throw new Error('This name already has an account (from ASOIAF SIM). Use the Sign in tab with the same password you use there.')}}}
async function accRegister0(name,pw){
  const k=ukey(name);if(!/^[a-z0-9_.-]{3,20}$/.test(k))throw new Error('Use 3 to 20 letters, numbers, dots, dashes or underscores.');
  if(String(pw).length<6)throw new Error(FBERR.WEAK_PASSWORD);
  const taken=await fetch(`${FB.db}/unames/${k}.json`).then(r=>r.json()).catch(()=>null);if(taken)throw new Error(FBERR.EMAIL_EXISTS);
  const j=await fbAuth('accounts:signUp',{email:k+FB.dom,password:pw,returnSecureToken:true});
  signedIn({...j,name:String(name).trim().slice(0,20)});
  await dbReq('PUT','unames/'+k,{uid:j.localId,n:String(name).trim().slice(0,20)});
  await dbReq('PUT',`users/${j.localId}/p`,{n:String(name).trim().slice(0,20),k,t:Date.now()});
  await accSync(true)}
async function accLogin(id,pw){
  id=String(id||'').trim();const email=id.includes('@')?id:ukey(id)+FB.dom;
  const j=await fbAuth('accounts:signInWithPassword',{email,password:pw,returnSecureToken:true});
  signedIn({...j,name:id.includes('@')?id:id});
  try{const p=await dbReq('GET',`users/${j.localId}/p`);if(p&&p.n){const a=accGet();a.name=p.n;accPut(a)}}catch(e){}
  await accSync(true)}
function accLogout(){accPut(null);ACC.msg='Signed out. Your decks stay on this device.';H.render()}
// merge what is on this device with what is in the account
function mergeKey(k,loc,rem){
  if(rem==null)return loc;if(loc==null)return rem;
  try{const L=JSON.parse(loc),R=JSON.parse(rem);
    if(k==='mk_decks'){const seen=new Set(),out=[];for(const d of[...R,...L]){const s=JSON.stringify(d);if(!seen.has(s)){seen.add(s);out.push(d)}}return JSON.stringify(out)}
    if(k==='mk_camps'){const by=new Map();for(const c of[...R,...L]){const o=by.get(String(c.id));if(!o||(c.played||[]).length>(o.played||[]).length)by.set(String(c.id),c)}return JSON.stringify([...by.values()])}
    if(k==='mk_hist'){const by=new Map();for(const h of[...R,...L])by.set(String(h.id),h);return JSON.stringify([...by.values()].sort((a,b)=>a.id-b.id))}
    if(k==='mk_msave')return (R.savedAt||0)>(L.savedAt||0)?rem:loc}catch(e){}
  return rem}
async function accSync(first){
  const a=accGet();if(!a||!navigator.onLine)return;ACC.busy=true;ACC.st='Syncing…';H.render();
  try{const rem=(await dbReq('GET',`users/${a.uid}/d`))||{};const up={};
    for(const[k,ls]of Object.entries(SYNC)){const loc=localStorage.getItem(ls),v=first?mergeKey(k,loc,rem[k]):(rem[k]!=null&&loc==null?rem[k]:loc);
      if(v!=null&&v!==loc)localStorage.setItem(ls,v);if(v!=null&&v!==rem[k])up['d/'+k]=v}
    if(Object.keys(up).length){up.t=Date.now();await dbReq('PATCH',`users/${a.uid}`,up)}
    if(first&&localStorage.getItem('mk.msave')&&!localStorage.getItem('mk.current'))localStorage.setItem('mk.current','manual');
    ACC.st='Synced '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});ACC.msg=''}
  catch(e){ACC.st='Not synced';ACC.msg=e.message||String(e)}
  ACC.busy=false;H.render()}
// push a changed key a few seconds after it changes
const accDirty=new Set();let accTimer=0;
function accChanged(ls){const k=Object.keys(SYNC).find(x=>SYNC[x]===ls);if(!k||!accGet())return;accDirty.add(k);clearTimeout(accTimer);accTimer=setTimeout(accFlush,ls==='mk.msave'?8000:1500)}
async function accFlush(){const a=accGet();if(!a||!accDirty.size||!navigator.onLine)return;const up={t:Date.now()};
  for(const k of accDirty){const v=localStorage.getItem(SYNC[k]);if(v!=null&&v.length<390000)up['d/'+k]=v}accDirty.clear();
  try{await dbReq('PATCH',`users/${a.uid}`,up);ACC.st='Synced '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}catch(e){ACC.st='Not synced';ACC.msg=e.message}}
{const si=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){si.call(this,k,v);if(this===window.localStorage&&Object.values(SYNC).includes(k))accChanged(k)}}
window.addEventListener('online',()=>accSync(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden)accFlush()});
function pageAccount(){
  const a=accGet(),art=!/^https?:$/.test(location.protocol)||/claude/.test(location.hostname);
  const note=`<p class="muted">This is the same account as <b>ASOIAF SIM</b>: if you already have one there, sign in with the same name and password. Your decks, campaigns and the game in progress are saved in it and appear on every device where you sign in.</p>`;
  if(a)return `<main class="page"><h1>Account</h1><p class="lede">Signed in as <b>${esc(a.name||'')}</b>.</p>${note}
    <p>${esc(ACC.st||'')}</p>${ACC.msg?`<p class="bad">${esc(ACC.msg)}</p>`:''}
    <div class="btns" style="justify-content:flex-start"><button class="gold" id="acc-sync" ${ACC.busy?'disabled':''}>Sync now</button><button class="ghost" id="acc-out">Sign out</button></div></main>`;
  const tab=ui.accTab||'in';
  return `<main class="page"><h1>Account</h1>${note}
   <div class="seg tabs"><button class="${tab==='in'?'on':''}" id="acc-tin">Sign in</button><button class="${tab==='up'?'on':''}" id="acc-tup">Create account</button></div>
   <form class="accf" id="accf"><label for="acc-n">${tab==='in'?'Name (or email)':'Name'}</label><input id="acc-n" autocomplete="username" autocapitalize="none" spellcheck="false" required>
    <label for="acc-p">Password</label><input id="acc-p" type="password" autocomplete="${tab==='in'?'current-password':'new-password'}" required minlength="6">
    ${tab==='up'?'<p class="muted">3 to 20 letters, numbers, dots, dashes or underscores. To add a recovery email, use the account settings in ASOIAF SIM.</p>':''}
    ${ACC.msg?`<p class="bad">${esc(ACC.msg)}</p>`:''}${art?'<p class="bad">Accounts only work on the game website (brunorosa1440.github.io/mirkwood-lcg).</p>':''}
    <button class="gold" type="submit" ${ACC.busy?'disabled':''}>${ACC.busy?'Please wait…':tab==='in'?'Sign in':'Create account'}</button></form></main>`}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const id=t.id;
  if(id==='acc-tin'||id==='acc-tup'){ui.accTab=id==='acc-tin'?'in':'up';ACC.msg='';H.render()}
  else if(id==='acc-sync')accSync(true);else if(id==='acc-out')accLogout()});
document.addEventListener('submit',e=>{if(e.target.id!=='accf')return;e.preventDefault();
  const n=document.getElementById('acc-n').value,p=document.getElementById('acc-p').value;ACC.busy=true;ACC.msg='';H.render();
  (ui.accTab==='up'?accRegister(n,p):accLogin(n,p)).then(()=>{ACC.busy=false;H.render()}).catch(err=>{ACC.busy=false;ACC.msg=err.message||String(err);H.render()})});
if(accGet())setTimeout(()=>accSync(false),1500);
