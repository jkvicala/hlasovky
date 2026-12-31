# Hlasovky

**Appka: https://jkvicala.github.io/hlasovky/**

Webová appka do mobilu: pošleš jí hlasovku, vrátí text. Přepsané hlasovky v ní zůstanou uložené, jdou přehrát, prohledat a přeložit. Všechno běží přímo v prohlížeči telefonu, nahrávky ani texty nikam neodcházejí. Stahují se jen modely (jednou, pak appka funguje i bez internetu).

- **Android:** otevřít v Chromu a dát Přidat na plochu. Pak jde hlasovku z WhatsAppu poslat přes Sdílet → Hlasovky.
- **iPhone:** hlasovku uložit do Souborů a v appce ji vybrat. Sdílení přímo do webové appky iOS neumí.

## Modely

| Na co | Model | Stáhne |
|---|---|---|
| Přepis, přesný (výchozí) | whisper-large-v3-turbo, na grafickém čipu (WebGPU) | asi 600 MB |
| Tentýž bez použitelného grafického čipu | na procesoru, výrazně pomalejší | asi 760 MB |
| Přepis, úsporný | whisper-small, v češtině víc chyb | 250 MB |
| Překlad do češtiny, angličtiny a němčiny | OPUS-MT, mezi dvěma cizími jazyky přes angličtinu | asi 110 MB na směr |

Na 12 českých nahrávkách z datové sady FLEURS, převedených do Opus 16 kb/s, měl přesný model špatně 13 % slov. Dlouhé hlasovky se dělí v pauzách, protože spojování překrytých úseků v knihovně ztrácelo věty.

## Spuštění

```
npm install
npm run dev
npm test
npm run build   # výsledek v dist/
```

Po každém pushi do `main` se appka sama nasadí na GitHub Pages (`.github/workflows/pages.yml`).

## Kde co je

- `src/domain` – typy a rozhraní (přepis, překlad, uložené hlasovky)
- `src/services` – jejich provedení v prohlížeči: zvuk, úložiště, sdílení, volání workerů
- `src/worker` – Whisper a překlad, každý ve vlastním vlákně
- `src/hooks`, `src/components` – stav a obrazovka
- `public/sw.js` – příjem hlasovky přes Sdílet, běh bez internetu
