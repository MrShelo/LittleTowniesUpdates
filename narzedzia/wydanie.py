#!/usr/bin/env python3
"""Pełne wydanie Little Townies z czystego źródła.

Użycie (w folderze repo):
  python3 narzedzia/wydanie.py czyste_zrodlo.html "co nowego" --czyste SCIEZKA [--bez-zaciemniania] [--usun-modele mine,mineB]
  (--usun-modele: usuwa stare poprawki z edytora dla modeli przebudowanych w kodzie)

Kolejno:
  1. zachowaj_modele.py  – bierze modele wysłane z edytora z obecnego index.html (działa też na zaciemnionym),
                           pilnuje, żeby wersja była wyższa niż na GitHubie;
  2. podpowiedzi/wstaw.py – wstawia podpowiedzi z arkusza;
  3. zapisuje CZYSTĄ wersję (z modelami i podpowiedziami) pod --czyste – to jest źródło do dalszej pracy,
     NIE trafia do repo;
  4. narzedzia/zaciemnij.js – zaciemnia index.html (pierwszy raz: cd narzedzia && npm install);
  5. wydaj.py – version.json i update.js (z zaciemnionym kodem).
"""
import os, shutil, subprocess, sys

here = os.path.dirname(os.path.abspath(__file__))
repo = os.path.dirname(here)
args = sys.argv[1:]
plain = '--bez-zaciemniania' in args
if plain: args.remove('--bez-zaciemniania')
clean_out = None
drop = None
if '--usun-modele' in args:
    k = args.index('--usun-modele'); drop = args[k + 1]; del args[k:k + 2]
if '--czyste' in args:
    k = args.index('--czyste'); clean_out = os.path.abspath(args[k + 1]); del args[k:k + 2]
if len(args) < 2 or not clean_out:
    sys.exit(__doc__)
src, notes = os.path.abspath(args[0]), args[1]
if os.path.commonpath([clean_out, repo]) == repo:
    sys.exit('Czystej wersji nie zapisuj w folderze repo – trafiłaby na GitHuba.')

def run(*cmd):
    r = subprocess.run(cmd, cwd=repo, capture_output=True, text=True)
    sys.stdout.write(r.stdout)
    if r.returncode: sys.exit(r.stderr or r.stdout or f'błąd: {cmd}')

os.chdir(repo)
run(sys.executable, 'zachowaj_modele.py', src, *(['--usun', drop] if drop else []))
run(sys.executable, os.path.join('podpowiedzi', 'wstaw.py'), 'index.html')
shutil.copyfile('index.html', clean_out)
print('czysta wersja ->', clean_out)
if not plain:
    tmp = 'index.zaciemniony.tmp'
    run('node', os.path.join('narzedzia', 'zaciemnij.js'), 'index.html', tmp)
    os.replace(tmp, 'index.html')
run(sys.executable, 'wydaj.py', notes)
