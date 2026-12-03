# pages-poc

Proof of concept: en editor i nettleseren som viser dokumentet som ferdige A4-sider mens man skriver, med Paged.js som fasit for sideskiftene. Målet er å forhåndsvise det Syncfusion HTML-to-PDF (Blink) kommer til å lage, før PDF-en genereres.

Prøv den: https://gitjanerik.github.io/pages-poc/

Alt ligger i én fil, `index.html`, uten byggesteg. Paged.js 0.4.3 og fonten Inter lastes fra CDN.

## Konklusjon

Det lar seg gjøre å redigere i en visning som ser ut som de ferdige sidene, og få den til å følge Paged.js linje for linje. Forhåndsvisningen blir da en kontroll, ikke stedet man må se for å forstå dokumentet.

Det som **ikke** er bevist, er selve målet: at Syncfusion bryter sidene på samme sted som Paged.js. Ingen PDF fra Syncfusion er sammenlignet med poc-en. Se [Ikke testet](#ikke-testet).

## Hva poc-en viser

| Område | Støtte |
| --- | --- |
| Sider | A4 med marger i mm, sideskift der Paged.js setter dem, tvunget sideskift |
| Tre kilder | Hoveddokument, topptekst og bunntekst er separate HTML-biter som flettes først i forhåndsvisningen |
| Topp- og bunntekst | Redigeres direkte i editoren, sidetall som eget felt, kan fylle ut til papirkanten, høyde 0 slår den av |
| Luft | Valgfri avstand under topptekst og over bunntekst |
| Forside | Side 1 kan ha egne maler, egne høyder, egen luft og egne marger – også annen tekstbredde enn resten |
| Venstre- og høyresider | Speilvendte marger (indre/ytre). Side 1 er høyreside, side 2 venstreside |
| Spalter | CSS-spalter som kan krysse sideskift |
| Enker og horunger | Minste antall linjer på hver side av et brudd, «hold overskrift sammen med neste», «hold avsnitt samlet» |
| Visning | Én side i bredden på mobil. «To opp» fra 1200 px, som bokoppslag når margene er speilvendte |

## Funn

### 1. Editoren kan være én sammenhengende tekst

Paged.js deler dokumentet i faste sidebokser og tåler ikke redigering i resultatet. Editoren er derfor ett `contenteditable`-element, og sidene lages rundt teksten:

- Forhåndsvisningen melder tilbake hvert sideskift som «element nr. *i*, *n* tegn inn».
- Editoren setter et usynlig tomrom i teksten på samme sted, høyt nok til at neste side starter på et nytt ark.
- Ark, topptekst og bunntekst tegnes i egne lag under og over teksten.
- Tomrommene fjernes før HTML-en sendes videre, så dokumentet forblir rent.

Samme tekstbredde, font og linjehøyde i editor og forhåndsvisning gir samme linjebryting. Det ble målt, ikke bare sett: antall linjer i avsnitt og teksten rett etter hvert brudd er like begge steder.

### 2. «To opp» går med CSS-spalter

En sammenhengende tekst kan ikke flyttes sideveis midt i et avsnitt. Løsningen er å gjøre editoren til en to-spalters blokk: annethvert sideskift er et tvunget spalteskift (`break-before: column`), og annethvert er et element med `column-span: all` som starter et nytt oppslag under. Da flyter teksten fra bunnen av venstre side til toppen av høyre, også midt i et avsnitt.

### 3. Noen tilfeller krever at blokker deles midlertidig

To tilfeller lar seg ikke løse med tomrom alene:

- en spalteblokk som krysser et sideskift i «to opp»
- en forside med annen tekstbredde enn resten

Her deles avsnittet (og eventuell spalteblokk) i to elementer rundt bruddet, og settes sammen igjen før HTML-en leses ut. Markøren huskes som tegnposisjon, fordi noder som flyttes mister den.

### 4. Paged.js mangler enker og horunger

Paged.js 0.4.3 kjenner ikke `widows` og `orphans`. Poc-en legger inn egen logikk via kroken `onOverflow`, som flytter bruddet opp før siden klippes. Linjer må telles i dokumentrekkefølge, fordi Paged.js legger overløpet i en skjult nabospalte der y-verdiene starter på nytt.

`break-inside: avoid` virker i Paged.js. «Hold overskrift sammen med neste» er løst i samme krok.

### 5. Syncfusions margmodell må regnes om

Syncfusion har sidemarger og høyde på topp-/bunntekst som separate innstillinger. `@page` i CSS legger topp- og bunntekst *inne i* margen:

```
margin-top    = toppmarg + topptekst-høyde + luft
margin-bottom = luft + bunntekst-høyde + bunnmarg
```

Topp- og bunntekst plasseres med `position: running()` i `@top-center` og `@bottom-center`. Forside, venstre- og høyresider bruker `@page :first` og `@page :left`.

### 6. Fonter og bilder må være lastet før paginering

Paged.js regner sideskift ut fra tegnbredder. Poc-en setter `PagedConfig.auto = false`, tvinger fontene lastet, venter på `document.fonts.ready` og dekoder bildene før `preview()` kjøres. `@font-face`/`@import` ligger i en egen `<style data-pagedjs-ignore>`.

### 7. Flimmerfri oppdatering med to iframes

Ny HTML rendres i en skjult iframe ca. 450 ms etter siste tastetrykk. Når Paged.js melder seg ferdig, kopieres skrolleposisjonen og de to byttes.

## Begrensninger

- **Forsinkelse:** mens man skriver, er en side kort for lang eller for kort til forhåndsvisningen har regnet på nytt.
- **Angre:** tomrom og midlertidig deling skjer utenom nettleserens angrehistorikk, så Ctrl+Z kan oppføre seg rart.
- **Editoren:** bygger på `document.execCommand`, som er utdatert. Den holder for en poc, ikke for produksjon.
- **Speilvendte marger utenom «to opp»:** tekstspalten står stille og arkene er forskjøvet sideveis i forhold til hverandre.
- **Enker og horunger:** gjelder ikke inne i spalteblokker, og tellingen kan bomme med en linje i avsnitt med blandet skriftstørrelse rundt bruddet.
- **Blokkjustert tekst:** linjen rett før et brudd midt i et avsnitt strekkes bare ut i de tilfellene der avsnittet deles midlertidig.
- **Størrelse:** «to opp» gir fire sider i bredden; på 1920 px blir skalaen ca. 56 %.
- **Nettlesere:** bare testet i Chromium.

## Ikke testet

- **Syncfusion.** Ingen sammenligning mot en ekte PDF er gjort. Dette er de mest sannsynlige avvikene:
  - Enker/horunger: Blink bruker nettleserens egne regler, poc-en sin egen logikk.
  - Spalter over sideskift: Paged.js og Blink fordeler ikke nødvendigvis teksten likt.
  - Topp- og bunntekst til papirkanten: Syncfusion legger normalt malen innenfor sidemargene.
  - Forside, venstre- og høyresider: i poc-en er dette CSS-regler som Paged.js tolker. I Syncfusion må det settes opp med deres egne innstillinger.
  - `ViewPortSize` og `MediaType` i Syncfusion påvirker skalering og hvilke CSS-regler som gjelder.
- **Store dokumenter.** Målet er opptil ca. 30 sider. Poc-en er kjørt med 2–4 sider; ytelsen ved 30 er ukjent.
- **Lokale og base64-innkapslede fonter.** Bare Google Fonts via `@import` er brukt.

## Mulige neste steg

1. Lag samme dokument i Syncfusion og sammenlign sideskiftene side for side.
2. Kjør 30 sider og mål tiden per oppdatering.
3. Ulikt innhold på partalls- og oddetallssider, og kapitteltittel i toppteksten.
4. Seksjoner med egne marger eller liggende sider.
