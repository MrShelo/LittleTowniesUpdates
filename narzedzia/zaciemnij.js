#!/usr/bin/env node
/* Little Townies – zaciemnianie kodu gry przed wydaniem.
   Użycie: node narzedzia/zaciemnij.js wejscie.html wyjscie.html
   (w folderze narzedzia raz: npm install)

   Co robi:
   - główny skrypt gry i skrypt ekranu ładowania: lekka obfuskacja (bez spacji i komentarzy,
     skrócone nazwy lokalne) + ochrona przed debugowaniem (debugger w pętli przy otwartych DevTools);
   - NIE rusza: skryptu startowego z window.LT_VERSION (samoaktualizacja szuka go regexem),
     bibliotek three.js, dźwięków, podpowiedzi (wstaw.py) ani tłumaczeń;
   - blok modeli (znaczniki LT-MODELS … LT-MODELS-END) przenosi do osobnego, jawnego skryptu
     (id="lt-models"), żeby edytor modeli i zachowaj_modele.py dalej go znajdowały.
   Nazwy globalne i nazwy własności zostają, więc skrypty dalej się widzą nawzajem,
   a edytor modeli dalej rozmawia z grą przez window.__ltModelAPI. */
const fs = require('fs');
const JO = require('javascript-obfuscator');

const [, , inp, out] = process.argv;
if (!inp || !out) { console.error('Użycie: node zaciemnij.js wejscie.html wyjscie.html'); process.exit(2); }
let html = fs.readFileSync(inp, 'utf8');
if (html.includes('<script id="lt-models">')) { console.error('Ten plik jest już zaciemniony – podaj czyste źródło.'); process.exit(1); }

/* 1. blok modeli -> osobny jawny skrypt */
const MR = /\/\*LT-MODELS\*\/[\s\S]*?\/\*LT-MODELS-END\*\//;
const mm = html.match(MR);
if (!mm) { console.error('Brak bloku /*LT-MODELS*/ w pliku.'); process.exit(1); }
const modelsBlock = mm[0];
html = html.replace(MR, () => 'window.__LT_MODEL_OVR');

/* 2. które skrypty zaciemnić */
const BASE = {
  compact: true, simplify: true, identifierNamesGenerator: 'mangled',
  renameGlobals: false, renameProperties: false, stringArray: false,
  controlFlowFlattening: false, deadCodeInjection: false, numbersToExpressions: false,
  splitStrings: false, transformObjectKeys: false, unicodeEscapeSequence: false,
  selfDefending: false, disableConsoleOutput: false, sourceMap: false, target: 'browser', seed: 1
};
const rules = [
  { name: 'gra', test: b => b.includes('function showErr('), opts: { ...BASE, debugProtection: true, debugProtectionInterval: 4000 }, models: true },
  { name: 'ekran ładowania', test: b => b.includes('loading screen'), opts: { ...BASE, debugProtection: false } }
];
const done = new Set();
html = html.replace(/<script([^>]*)>([\s\S]*?)<\/script>/g, (all, attrs, body) => {
  if (/\bsrc=/.test(attrs) || /\bid=/.test(attrs) || body.includes('window.LT_VERSION=')) return all;
  const r = rules.find(r => !done.has(r.name) && r.test(body));
  if (!r) return all;
  done.add(r.name);
  const t0 = Date.now();
  let code = JO.obfuscate(body, r.opts).getObfuscatedCode();
  /* w HTML-u </script i <!-- wewnątrz kodu zamknęłyby skrypt */
  code = code.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
  console.log(`  ${r.name}: ${(body.length / 1024).toFixed(0)} KB -> ${(code.length / 1024).toFixed(0)} KB (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  const pre = r.models ? `<script id="lt-models">window.__LT_MODEL_OVR=${modelsBlock};</script>\n` : '';
  return `${pre}<script${attrs}>${code}</script>`;
});
for (const r of rules) if (!done.has(r.name)) { console.error(`Nie znaleziono skryptu: ${r.name}`); process.exit(1); }
if (!/window\.LT_VERSION='[\d.]+'/.test(html)) { console.error('Zniknął znacznik LT_VERSION – przerwano.'); process.exit(1); }
fs.writeFileSync(out, html);
console.log(`zaciemniono -> ${out} (${(html.length / 1048576).toFixed(2)} MB)`);
