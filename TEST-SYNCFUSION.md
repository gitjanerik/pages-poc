# Handoff: test poc-en mot Syncfusion

Skrevet for en ny Claude Code-sesjon som kjører i appens kildekode, med appen oppe på localhost. Les også [README.md](README.md) for bakgrunn.

## Mål

Finne ut om Syncfusion HTML-to-PDF (Blink) bryter sidene på samme sted som Paged.js gjør i poc-en. Poc-en viser sider i nettleseren ut fra Paged.js. Den er aldri sammenlignet med en ekte PDF.

- Poc: https://gitjanerik.github.io/pages-poc/ark.html
- Repo: https://github.com/gitjanerik/pages-poc

## Regler

- **Lisensnøkkelen til Syncfusion skal aldri inn i dette repoet**, og ikke i logger eller filer som deles.
- Appens dokumentmotor tar bare innhold som hører hjemme i `<body>`. Skript er sperret. `<style>` i innholdet er tillatt.
- Topptekst og bunntekst flettes som egne maler. Det er altså tre kilder: innhold, topptekst, bunntekst.
- Ikke endre appens tilpasninger i Syncfusion-kjernen. Dette er en måling.

## 1. Hent fasit fra poc-en

```
npm i playwright
npx playwright install chromium
node verktoy/hent-fasit.js
```

Skriptet åpner `ark.html`, slår av «Egen forside» og «Venstre- og høyresider», går gjennom alle åtte eksemplene og skriver én JSON-fil per eksempel i `fasit/`:

| Felt | Innhold |
|---|---|
| `html` | Innholdet som skal inn i `<body>` |
| `css` | Stilarket for innholdet. Legg det i en `<style>` foran innholdet |
| `fonter`, `fontUrl` | Webfontene eksempelet bruker, og Google Fonts-adressene |
| `topptekst`, `bunntekst` | HTML for de to malene. Stilene deres står i `chromeCss` i `ark.html` |
| `mm` | Marger og høyder i millimeter |
| `tekstbreddeMm` | Bredden på tekstfeltet (210 minus venstre og høyre marg) |
| `enkerHorunger` | Minste antall linjer øverst og nederst på en side |
| `antallSider`, `sider` | Paged.js-fasit: de første og siste 40 tegnene på hver side |

Skriptet må kjøres der Google Fonts er tilgjengelig. Uten fontene brytes linjene annerledes og fasiten blir feil.

## 2. Lag PDF med Syncfusion

For hvert eksempel: send `css` + `html` gjennom appens vanlige vei til PDF, med topp- og bunntekst som maler.

Dette må være likt, ellers sammenlignes ikke det samme:

- **Fonter.** De samme webfontene må være tilgjengelige for konverteren, og konverteringen må vente til de er lastet.
- **Bredde og skala.** Tekstfeltet skal være `tekstbreddeMm` bredt, og Syncfusion må ikke skalere innholdet. Sjekk innstillingene for visningsbredde og skala i konverteren.
- **Marger.** Poc-ens modell: toppmarg, så topptekst, så luft, så innhold. Tilsvarende nederst. Avstand fra papirkant til innhold er `topp + topptekst + luftUnder` øverst og `bunn + bunntekst + luftOver` nederst.
- **A4 stående.**

Noter Syncfusion-versjon og hvilken Chromium som faktisk kjører (og om `BlinkPath` er satt).

## 3. Sammenlign

Trekk ut teksten per side fra PDF-en og sammenlign med `sider` i fasiten:

1. antall sider
2. første 40 tegn på hver side (uten mellomrom er tryggest: PDF-uttrekk setter mellomrom annerledes)
3. siste 40 tegn på hver side

Gjentatt tabellhode er tatt ut av fasiten. Ta det også ut av PDF-teksten før sammenligning.

## 4. Rekkefølge

Én ting om gangen, fra enkelt til vanskelig:

1. Ren tekst
2. Avtale
3. Lister og tellere
4. Bilder
5. Lange tabeller
6. Spalter
7. Tabell som layout
8. Alt samlet

Når disse er kjørt: slå på «Egen forside» og deretter «Venstre- og høyresider» i `ark.html` (fjern de to linjene i skriptet som slår dem av) og kjør de enkleste på nytt.

## 5. Tolk avvik

| Avviket starter | Trolig årsak |
|---|---|
| På side 1, og vokser jevnt | Fonter, tekstbredde, skala eller marger er ulike |
| Ved en tabell | Paged.js og Chromium deler rader og gjentar hode ulikt |
| Ved en liste eller overskrift | Enker, horunger eller «hold sammen» håndteres ulikt. Poc-en har egen kode for dette, Chromium har innebygd `widows`/`orphans` |
| Ved en spalteblokk | Spalter over sideskift balanseres ulikt |
| Bare i layouttabellen | Ventet. Paged.js er upålitelig her |

## 6. Rapporter tilbake

En tabell per eksempel: antall sider i fasit og PDF, første side som avviker, og hva som står øverst på den siden i begge. Legg ved innstillingene som ble brukt. Resultatet skal inn i README-en under «Ikke testet» / «Der Paged.js og Blink trolig skiller lag».
