# Generates data/cards.json and data/scenarios.json (manual mode) from the DragnCards LOTR plugin.
# usage: python3 tools/build_data.py /path/to/dragncards-lotrlcg-plugin   (needs: pip install json5)
import csv,json,sys,re,collections,json5
src=sys.argv[1];out=sys.argv[2] if len(sys.argv)>2 else 'data'
rows=list(csv.DictReader(open(src+'/tsvs/cardDb.tsv'),delimiter='\t'))
num=lambda v: int(v) if v not in (None,'') and str(v).lstrip('-').isdigit() else None
cards={}
for f in rows:
    o={k:v for k,v in {
     'name':f['name'],'img':f['imageUrl'],'type':f['type'],'sphere':f['sphere'] or None,
     'traits':[t.strip() for t in (f['traits'] or '').split('.') if t.strip()],
     'kw':f['keywords'] or None,'unique':f['unique']=='1',
     'cost':num(f['cost']),'eng':num(f['engagementCost']),'thr':num(f['threat']),
     'w':num(f['willpower']),'a':num(f['attack']),'d':num(f['defense']),'hp':num(f['hitPoints']),
     'qp':num(f['questPoints']),'vp':num(f['victoryPoints']),'text':f['text'] or None,'shadow':f['shadow'] or None,
     'back':f['cardBack'],'side':f['side'] or None,'pack':f['packName'] or None}.items() if v not in (None,[],False)}
    cards.setdefault(f['databaseId'],[]).append(o)
json.dump(cards,open(out+'/cards.json','w'),ensure_ascii=False,separators=(',',':'))
CYC=[('Core Set',['Core Set']),('Two-Player Limited Edition Starter',['Two-Player Limited Edition Starter']),
 ('Shadows of Mirkwood',['The Hunt for Gollum','Conflict at the Carrock','A Journey to Rhosgobel','The Hills of Emyn Muil','The Dead Marshes','Return to Mirkwood']),
 ('Dwarrowdelf',['Khazad-dum','The Redhorn Gate','Road to Rivendell','The Watcher in the Water','The Long Dark','Foundations of Stone','Shadow and Flame']),
 ('Against the Shadow',['Heirs of Numenor','The Stewards Fear','The Druadan Forest','Encounter at Amon Din','Assault on Osgiliath','The Blood of Gondor','The Morgul Vale']),
 ('The Ring-maker',['The Voice of Isengard','The Dunland Trap','The Three Trials','Trouble in Tharbad','The Nin-in-Eilph',"Celebrimbor's Secret",'The Antlered Crown']),
 ('Angmar Awakened',['The Lost Realm','The Wastes of Eriador','Escape from Mount Gram','Across the Ettenmoors','The Treachery of Rhudaur','The Battle of Carn Dum','The Dread Realm','Angmar Awakened - Nightmare']),
 ('Dream-chaser',['The Grey Havens','Flight of the Stormcaller','The Thing in the Depths','Temple of the Deceived','The Drowned Ruins','A Storm on Cobas Haven','The City of Corsairs']),
 ('Haradrim',['The Sands of Harad','The Mumakil','Race Across Harad','Beneath the Sands','The Black Serpent','The Dungeons of Cirith Gurat','The Crossings of Poros']),
 ('Ered Mithrin',['The Wilds of Rhovanion','The Withered Heath','Roam Across Rhovanion','Fire in the Night','The Ghost of Framsburg','Mount Gundabad','The Fate of Wilderland']),
 ('Vengeance of Mordor',['A Shadow in the East','Wrath and Ruin','The City of Ulfast','Challenge of the Wainriders','Under the Ash Mountains','The Land of Sorrow','The Fortress of Nurn']),
 ('The Hobbit saga',['The Hobbit - Over Hill and Under Hill','The Hobbit - On the Doorstep']),
 ('The Lord of the Rings saga',['The Black Riders','The Road Darkens','The Treason of Saruman','The Land of Shadow','The Flame of the West','The Mountain of Fire'])]
pack2cyc={p:c for c,ps in CYC for p in ps}
byid={r['databaseId']:r for r in rows}
pb=json5.load(open(src+'/jsons/preBuiltDecks.json'))['preBuiltDecks']
scen=[];seen=set();players={};canon={}
for k,v in pb.items():
    cs=v['cards']
    if any(c['loadGroupId']=='playerNDeck' for c in cs):
        players[k]={'heroes':[c['databaseId'] for c in cs if c['loadGroupId']=='playerNPlay1'],
          'cards':[[c['databaseId'],c['quantity']] for c in cs if c['loadGroupId']=='playerNDeck']};continue
    q=[c for c in cs if c['loadGroupId']=='sharedQuestDeck']
    if not q:continue
    lab=v['label'];diff='Easy' if '(Easy)' in lab else 'Nightmare' if '(Nightmare)' in lab else 'Normal'
    base=re.sub(r"\s*\((Easy|Nightmare|Limited Collector's Edition)\)\s*",'',lab).strip()
    base=re.sub(r'^(Standard|Epic) ','',base) if base.startswith(('Standard ','Epic ')) else base
    if lab.startswith('Epic '):diff='Epic'
    pack=byid.get(q[0]['databaseId'],{}).get('packName','')
    cyc=pack2cyc.get(pack,'Standalone and print-on-demand')
    import unicodedata
    nk=''.join(ch for ch in unicodedata.normalize('NFD',base.lower()) if unicodedata.category(ch)!='Mn')
    nk=re.sub(r'^the ','',nk);nk={"we must away away, ere of day":"we must away, ere break of day","deadman's dike":"deadmen's dike"}.get(nk,nk)
    if diff=='Normal' or nk not in canon:canon[nk]=base
    key=(nk,diff)
    if key in seen:continue
    seen.add(key)
    g=collections.OrderedDict()
    for c in cs:g.setdefault(c['loadGroupId'].replace('shared',''),[]).append([c['databaseId'],c['quantity']])
    scen.append({'k':k,'nk':nk,'name':base,'diff':diff,'cycle':cyc,'pack':pack,'g':g})
for x in scen:x['name']=canon[x.pop('nk')]
order={c:i for i,(c,_) in enumerate(CYC)}
scen.sort(key=lambda s:(order.get(s['cycle'],99),))
json.dump({'scenarios':scen,'players':players},open(out+'/scenarios.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(cards),'cards',len(scen),'scenario variants',len(set((s['cycle'],s['name'].lower()) for s in scen)),'scenarios')

# ---------- campaigns ----------
import unicodedata
def nz(x):
    x=''.join(ch for ch in unicodedata.normalize('NFD',(x or '').lower()) if unicodedata.category(ch)!='Mn')
    x=re.sub(r'^the ','',x);x=x.replace('goldur','guldur');return re.sub(r'[^a-z0-9]','',x)
scnames={}
for s0 in scen:scnames.setdefault(nz(s0['name']),s0['name'])
SETS=[('core','Revised Core Set','CCC.1',None),('dark','The Dark of Mirkwood','CCC.2',None),('angmar','Angmar Awakened','CCC.3',None),
      ('dream','Dream-chaser','CCC.4',None),('ered','Ered Mithrin','CCC.5',None),('hobbit','The Hobbit','CCH.1','The Hobbit saga'),('lotr','The Lord of the Rings','CCL.1','The Lord of the Rings saga')]
camps=[]
# saga scenario versions that include their campaign card
cv={}
for k,v in pb.items():
    cs=v['cards']
    if not any(c['loadGroupId']=='sharedQuestDeck' for c in cs):continue
    if not any(byid.get(c['databaseId'],{}).get('type')=='Campaign' for c in cs):continue
    lab=v['label'];diff='Easy' if '(Easy)' in lab else 'Nightmare' if '(Nightmare)' in lab else 'Normal'
    base=re.sub(r"\s*\((Easy|Nightmare|Limited Collector's Edition)\)\s*",'',lab).strip()
    g=collections.OrderedDict()
    for c in cs:g.setdefault(c['loadGroupId'].replace('shared',''),[]).append([c['databaseId'],c['quantity']])
    cv.setdefault(nz(base),{})[diff]={'k':k,'g':g}
for cid,name,key,saga in SETS:
    cs=pb[key]['cards'];cards=[byid[c['databaseId']] for c in cs]
    order=[];ccard={}
    for c in cs:
        r=byid[c['databaseId']]
        if r['type']=='Campaign':
            n=scnames.get(nz(r['name']),r['name']);order.append(n);ccard[n]=c['databaseId']
    if saga:
        order=[]
        for s0 in scen:
            if s0['cycle']==saga and s0['name'] not in order:order.append(s0['name'])
    pool=[c['databaseId'] for c in cs if byid[c['databaseId']]['type']!='Campaign']
    camps.append({'id':cid,'name':name,'scen':order,'ccard':ccard,'pool':pool})
json.dump({'sets':camps,'cv':{scnames.get(k,k):v for k,v in cv.items()}},open(out+'/campaigns.json','w'),ensure_ascii=False,separators=(',',':'))
print('campaigns',[(c['name'],len(c['scen']),len(c['pool'])) for c in camps],'saga campaign versions',len(cv))
