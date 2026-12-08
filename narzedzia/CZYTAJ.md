# Narzędzia wydania

Od wersji 8.8.4 kod gry w `index.html` jest **zaciemniony** (lekka obfuskacja + ochrona przed debugowaniem).
Czysta wersja do pracy **nie** leży w tym repo – przechowywana jest osobno (u autora).

## Wydanie
```
cd narzedzia && npm install && cd ..          # tylko raz
python3 narzedzia/wydanie.py czyste.html "co nowego" --czyste ../kopia-czysta.html
git add -A && git commit -m "v<wersja>" && git push
```
`wydanie.py` po kolei: zachowuje modele z edytora (`zachowaj_modele.py`), wstawia podpowiedzi (`podpowiedzi/wstaw.py`),
zapisuje czystą kopię poza repo, zaciemnia (`zaciemnij.js`) i tworzy `version.json` + `update.js` (`wydaj.py`).

## Co zostaje jawne (celowo)
- skrypt startowy z `window.LT_VERSION` – samoaktualizacja odczytuje z niego wersję;
- blok modeli `<script id="lt-models">` – edytor modeli i `zachowaj_modele.py` go czytają i podmieniają;
- podpowiedzi (`lt-tips`), tłumaczenia (`lt-lang`), dźwięki i biblioteki three.js.

Edytor modeli, `wstaw.py` i `zachowaj_modele.py` działają na zaciemnionym `index.html` bez zmian.
