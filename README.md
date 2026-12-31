# Hlasovky

**Appka: https://jkvicala.github.io/hlasovky/**

Malá webová appka do mobilu: pošleš jí hlasovku, vrátí text. Whisper běží přímo v prohlížeči telefonu, nahrávky nikam neodcházejí. Stahuje se jen model (poprvé, asi 600 MB, úsporný 250 MB).

- **Android:** otevřít v Chromu, v nabídce dát Přidat na plochu. Pak jde hlasovku z WhatsAppu poslat přes Sdílet → Hlasovky.
- **iPhone:** hlasovku uložit do Souborů a v appce ji vybrat. Sdílení přímo do webové appky iOS neumí.
- Umí přepis v původním jazyce a překlad do angličtiny. Do češtiny Whisper překládat neumí.

## Spuštění

```
npm install
npm run dev
npm test
npm run build   # výsledek v dist/
```

Po každém pushi do `main` se appka sama nasadí na GitHub Pages (`.github/workflows/pages.yml`).

## Kde co je

- `src/domain` – rozhraní (přepis, dekódování zvuku, příjem sdílených souborů)
- `src/services`, `src/worker` – jejich provedení; Whisper běží ve vlastním vlákně
- `src/hooks`, `src/components` – fronta hlasovek a obrazovka
- `public/sw.js` – příjem hlasovky přes Sdílet, běh bez internetu
