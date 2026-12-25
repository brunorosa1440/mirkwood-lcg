#!/bin/sh
# Junta dados, motor e interface num único index.html
cd "$(dirname "$0")"
python3 -c "
sh=open('src/shell.html').read()
import datetime
open('index.html','w').write(sh.replace('/*DATA*/',open('src/data.js').read()).replace('/*ENGINE*/',open('src/engine.js').read()).replace('/*UI*/',open('src/ui.js').read()).replace('/*MANUAL*/',open('src/manual.js').read()).replace('/*ACCOUNT*/',open('src/account.js').read()).replace('/*LIBRARY*/',open('src/library.js').read()).replace('/*KEYWORDS*/',open('src/keywords.js').read()).replace('/*HISTORY*/',open('src/history.js').read()).replace('/*VER*/',datetime.datetime.utcnow().strftime('%Y.%m.%d-%H%M')))"
python3 -c "
import datetime
v=datetime.datetime.now(datetime.UTC).strftime('%Y.%m.%d-%H%M')
open('sw.js','w').write(open('src/sw.js').read().replace('/*VER*/',v))"
# stop if the page script has a syntax error (a blank screen for players)
node -e "const fs=require('fs');const h=fs.readFileSync('index.html','utf8');new Function(h.slice(h.indexOf('<script>')+8,h.lastIndexOf('</script>')))" || { echo "SYNTAX ERROR in the page script: do not publish"; exit 1; }
