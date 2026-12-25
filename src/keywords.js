// ===== Keywords glossary (short explanations written for this game) =====
// [name, explanation, pattern used to find it on the cards of the current game]
const KW=[
 ['Aflame X','At the end of each round this location takes damage; when its damage reaches X it is destroyed (discarded).',/\bAflame\b/],
 ['Ambush','When this enemy enters play, each player, in turn order, makes an engagement check against it.',/\bAmbush\b/],
 ['Archery X','At the start of the combat phase, the players must deal X damage among the characters they control. Defense does not reduce it.',/\bArchery\b/],
 ['Assault','During the marked quest stage, player effects cannot place progress, and failing the quest damages the city instead of only raising threat.',/\bAssault\b/],
 ['Battle','Characters committed to this quest count their Attack instead of their Willpower.',/\bBattle\b/],
 ['Boarding X','When this ship enemy engages a player from the staging area, the top X cards of the Corsair deck also come into play engaged with that player.',/\bBoarding\b/],
 ['Burn X','The Burn damage is dealt to Lake-town; characters may take some of it instead.',/\bBurn \d/],
 ['Capture X','Each player puts the top X cards of their captured deck under this card; they are freed when it leaves play.',/\bCapture\b/],
 ['Deep','After you travel here, this location is replaced by the top card of the Caves deck.',/\bDeep\b/],
 ['Defense','If the players fail to quest, place progress on the quest instead of raising their threat.',/\bDefense\.\s/],
 ['Devoted','You may play this ally without the matching sphere if each hero you control shares a trait with it.',/\bDevoted\b/],
 ['Dire','The elimination threat becomes 99 and threat can be reduced by at most 1 per round.',/\bDire\b/],
 ['Discover X','Look at the top X encounter cards: attach a Loot objective found there and reveal a Hazard.',/\bDiscover\b/],
 ['Doomed X','When this card is revealed or played, each player raises their threat by X.',/\bDoomed\b/],
 ['Encounter (player card)','A player card with the encounter back: set aside (up to 3), it costs nothing and is shuffled into the encounter deck by card effects; removed from the game when it leaves play.',/\bEncounter\.\s/],
 ['Exploration','Players move across a fixed map of locations; you travel only to a location next to the active one.',/\bExploration\b/],
 ['Grapple','This enemy attaches to a location, cannot be engaged and adds 2 threat to that location while attached.',/\bGrapple\b/],
 ['Guarded','When this objective enters the staging area, attach the next encounter card to it. You can only claim it after that card has left play.',/\bGuarded\b/],
 ['Guarded (X)','Discard cards from the encounter deck until one of type X appears and attach this card to it; otherwise it works like Guarded.',/\bGuarded \(/],
 ['Haven','While this is the active location, the players skip the encounter and combat phases.',/\bHaven\b/],
 ['Hide X','Hide test: discard X encounter cards and compare their threat to the committed Willpower; fail and the effect happens.',/\bHide \d/],
 ['Hinder','This enemy does not attack: instead the defending player removes progress from the quest or the active location.',/\bHinder\b/],
 ['Indestructible','This enemy cannot be destroyed by damage.',/\bIndestructible\b/],
 ['Investigate X','Look at the top X cards of the Investigation deck, then return them in the same order.',/\bInvestigate\b/],
 ['Loot','Loot objectives only come into play through Discover; if revealed from the encounter deck they are discarded.',/\bLoot\b/],
 ['Looter','After it engages you, this enemy takes a random card from your hand and the top X cards of your deck into its loot pile.',/\bLooter\b/],
 ['Massive','This enemy stays in the staging area, is engaged with every player and attacks each of them.',/\bMassive\b/],
 ['Mire X','Resource tokens build up on this location each round; at X tokens it is discarded.',/\bMire\b/],
 ['Opportunity X','Tokens are placed and removed each round; when none remain the location is discarded.',/\bOpportunity\b/],
 ['Peril','Only the player who revealed it resolves this card, without help or discussion from the others.',/\bPeril\b/],
 ['Permanent','Stays attached to one hero for the whole campaign; removed if that hero leaves play.',/\bPermanent\b/],
 ['Phantom','Damage from this enemy\'s attack is cancelled; the defending player raises their threat by that amount instead.',/\bPhantom\b/],
 ['Pillage X','After this enemy attacks, the defending player discards the top X cards of their deck.',/\bPillage\b/],
 ['Prowl X','When revealed, the players discard X resources from their heroes\' pools.',/\bProwl\b/],
 ['Race','Quest stages cannot be defeated outside the quest phase and remain in play after being defeated.',/\bRace\b/],
 ['Ranged','The character may exhaust to attack an enemy engaged with another player.',/\bRanged\b/],
 ['Regenerate X','At the start of each round this enemy heals X damage.',/\bRegenerate\b/],
 ['Restricted','A character can have at most 2 Restricted attachments; if a third is attached, discard one.',/\bRestricted\b/],
 ['Sack X','Draw X sack cards and resolve their "when sacked" effects.',/\bSack\b/],
 ['Safe','Travelling here returns the enemies engaged with you to the staging area; at the end of the quest phase it goes to the victory display.',/\bSafe\b/],
 ['Sailing','Each quest phase a sailing test moves the heading on or off course, based on the "on course" symbols revealed.',/\bSailing\b/],
 ['Scour','On its own it does nothing; the effect after it resolves when a "scour" effect is triggered.',/\bScour\b/],
 ['Searches X','When this location leaves play, reveal the top X cards of the out-of-play deck and add the enemies to the staging area.',/\bSearches\b/],
 ['Secrecy X','While your threat is 20 or less, this card costs X less to play from your hand.',/\bSecrecy\b/],
 ['Sentinel','The character may exhaust to defend an attack made against another player.',/\bSentinel\b/],
 ['Siege','Characters committed to this quest count their Defense instead of their Willpower.',/\bSiege\b/],
 ['Spectral','Characters attacking this enemy use their Willpower instead of their Attack.',/\bSpectral\b/],
 ['Surge','After this card is revealed, reveal 1 more encounter card (once for each Surge).',/\bSurge\b/],
 ['Time X','Put X time counters here; remove 1 each refresh phase; when the last is removed, the effect happens.',/\bTime \d/],
 ['Toughness X','Each time this enemy is dealt damage, it takes X less.',/\bToughness\b/],
 ['Track','After travelling, discard X cards; if an "On Track" card appears, flip the Search objective to On Track.',/\bTrack\b/],
 ['Uncharted','These locations enter on their Lost Island side and have no quest points.',/\bUncharted\b/],
 ['Underworld X','Put X cards from the Underworld deck under this location; when it leaves play they are revealed into the staging area.',/\bUnderworld\b/],
 ['Vast','To travel here you must exhaust a Mount or a hero; Mounts add extra progress.',/\bVast\b/],
 ['Venom / Poison','Damage from a Venom enemy also gives the character poison; when its poison equals its hit points it falls unconscious.',/\bVenom\b|\bPoison/],
 ['Victory X','When this card is defeated or explored it goes to the victory display and is worth X victory points (lower score is better).',/\bVictory\b/],
 ['Villagers X','Put X Villager tokens on the location or quest; they are not resources.',/\bVillagers\b/],
];
function kwInGame(){if(!M)return null;const set=new Set(),zs=Object.values(M.z).flat(),txt=[];
  const add=c=>{(MC[c.id]||[]).forEach(f=>txt.push((f.kw||'')+' '+(f.text||'')+' '+(f.shadow||'')));(c.att||[]).forEach(add);(c.shadow||[]).forEach(add)};zs.forEach(add);
  const all=txt.join(' \n ');KW.forEach(([n,,re])=>{if(re.test(all))set.add(n)});return set}
function mKwBox(){const k=ui.kw;if(!k)return'';const inGame=k.only?kwInGame():null,q=norm(k.q||'');
  const list=KW.filter(([n,d])=>(!inGame||inGame.has(n))&&(!q||norm(n+' '+d).includes(q)));
  return `<div class="kwbox ${k.min?'min':''}" role="dialog" aria-label="Keywords"><div class="kwh"><b>Keywords</b><button class="ib" id="kw-min" aria-label="${k.min?'Expand':'Minimise'}">${k.min?'▢':'–'}</button><button class="ib" id="kw-x" aria-label="Close">✕</button></div>
   ${k.min?'':`<input id="kw-q" type="search" placeholder="Search the keywords…" value="${esc(k.q||'')}" autocomplete="off"><label class="chk"><input type="checkbox" id="kw-only" ${k.only?'checked':''}> Only this game's keywords</label>
   <div class="kwl">${list.length?list.map(([n,d])=>`<details ${k.open===n?'open':''} data-kw="${esc(n)}"><summary>${esc(n)}</summary><p>${esc(d)}</p></details>`).join(''):`<p class="muted">${inGame?'None of these keywords are on the cards of this game. Untick the box to see them all.':'Nothing found.'}</p>`}</div>`}</div>`}
document.addEventListener('click',e=>{const t=e.target.closest('#kw-open,#kw-x,#kw-min');if(!t)return;
  if(t.id==='kw-open'){ui.kw=ui.kw?null:{q:'',only:true};if(ui.kw)ui.faq=null;ui.more=false}else if(t.id==='kw-x')ui.kw=null;else ui.kw.min=!ui.kw.min;H.render()});
document.addEventListener('input',e=>{if(e.target.id!=='kw-q'||!ui.kw)return;ui.kw.q=e.target.value;H.render();const b=document.getElementById('kw-q');if(b){b.focus();b.setSelectionRange(b.value.length,b.value.length)}});
document.addEventListener('change',e=>{if(e.target.id==='kw-only'&&ui.kw){ui.kw.only=e.target.checked;H.render()}});
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.kw&&ui.kw){if(d.open)ui.kw.open=d.dataset.kw;else if(ui.kw.open===d.dataset.kw)ui.kw.open=null}},true);
// ===== FAQ: questions and answers about cards, phases and rules (filled in over time) =====
// Each entry: {q:'question or title', a:'answer', tags:['card names, phases… used by the search']}
const FAQ=[
 {q:'Adding a card to the staging area: does "When Revealed" trigger?',a:'No. Searching for a card and adding it to the staging area does not activate its When Revealed effect.\nExample: adding Ungoliant\'s Spawn to the staging area does not trigger its When Revealed effect.\nA card only counts as "revealed" if the effect putting it into play actually uses a form of the word "reveal". When a quest or card effect tells you to search for a Spider and add it to the staging area, the card is simply added: its When Revealed effect is not resolved.',
  tags:['When Revealed','reveal','staging area','search','setup','Ungoliant\'s Spawn','Spider','encounter deck']},
 {q:'Entangling Nets',a:'• Engagement still happens: once attached, the enemy still engages during the encounter phase (engagement checks) or through engagement effects, unless another card effect prevents it.\n• Stays attached in combat: the net remains on the enemy after it engages, giving it -2 Attack and -2 Defense during combat.',
  tags:['Entangling Nets','card','attachment','engagement','engagement checks','encounter phase','combat','enemy']},
];
function mFaqBox(){const k=ui.faq;if(!k)return'';const q=norm(k.q||'');
  const list=FAQ.filter(f=>!q||norm(f.q+' '+f.a+' '+(f.tags||[]).join(' ')).includes(q));
  return `<div class="kwbox ${k.min?'min':''}" role="dialog" aria-label="FAQ"><div class="kwh"><b>FAQ</b><button class="ib" id="faq-min" aria-label="${k.min?'Expand':'Minimise'}">${k.min?'▢':'–'}</button><button class="ib" id="faq-x" aria-label="Close">✕</button></div>
   ${k.min?'':`<input id="faq-q" type="search" placeholder="Search by card, phase or rule…" value="${esc(k.q||'')}" autocomplete="off">
   <div class="kwl">${list.length?list.map((f,i)=>`<details ${k.open===f.q?'open':''} data-faq="${esc(f.q)}"><summary>${esc(f.q)}</summary><p>${esc(f.a).replace(/\n/g,'<br>')}</p>${f.tags&&f.tags.length?`<p class="kwtags">${f.tags.map(esc).join(' · ')}</p>`:''}</details>`).join(''):`<p class="muted">${FAQ.length?'Nothing found.':'No questions yet. They will be added here over time.'}</p>`}</div>`}</div>`}
document.addEventListener('click',e=>{const t=e.target.closest('#faq-open,#faq-x,#faq-min');if(!t)return;
  if(t.id==='faq-open'){ui.faq=ui.faq?null:{q:''};if(ui.faq)ui.kw=null;ui.more=false}else if(t.id==='faq-x')ui.faq=null;else ui.faq.min=!ui.faq.min;H.render()});
document.addEventListener('input',e=>{if(e.target.id!=='faq-q'||!ui.faq)return;ui.faq.q=e.target.value;H.render();const b=document.getElementById('faq-q');if(b){b.focus();b.setSelectionRange(b.value.length,b.value.length)}});
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.faq&&ui.faq){if(d.open)ui.faq.open=d.dataset.faq;else if(ui.faq.open===d.dataset.faq)ui.faq.open=null}},true);
