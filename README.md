# pages-poc

Proof of concept: en editor i nettleseren som viser dokumentet som ferdige A4-sider mens man skriver, med Paged.js som fasit for sideskiftene. Målet er å forhåndsvise det Syncfusion HTML-to-PDF (Blink) kommer til å lage, før PDF-en genereres.

Prøv den: https://gitjanerik.github.io/pages-poc/

Forsiden lenker til to varianter:

| Side | Tilnærming |
|---|---|
| `ark.html` – A4-ark i editoren | Editoren tegner ekte ark med marger, topp- og bunntekst, forside og «to opp». Det meste av denne README-en handler om denne. |
| `linjer.html` – Bare sideskift | Editoren er én lang tekst med en stiplet linje der neste side begynner. Enkle marger, én topp- og bunntekst, ingen egen logikk for enker, tabellhoder eller spalter. |

Begge bruker de samme eksemplene (`eksempler.js`) og har ingen byggesteg. Paged.js 0.4.3 og webfontene lastes fra CDN. Sidetallene i eksempelnavnene gjelder `ark.html`; `linjer.html` har andre marger og får andre sidetall.

## Konklusjon

Det lar seg gjøre å redigere i en visning som ser ut som de ferdige sidene, og få den til å følge Paged.js linje for linje. Forhåndsvisningen blir da en kontroll, ikke stedet man må se for å forstå dokumentet.

Det som **ikke** er bevist, er selve målet: at Syncfusion bryter sidene på samme sted som Paged.js. Ingen PDF fra Syncfusion er sammenlignet med poc-en. Se [Ikke testet](#ikke-testet).

## Vurdering

**Det som holder.** Vanlig dokumentinnhold – tekst, overskrifter, lister, spalter, bilder og datatabeller – flyter likt i editor og forhåndsvisning i alle åtte eksempeldokumentene, på mobil, i enkeltvisning og i «to opp». Det samme gjelder forside med egne marger, venstre- og høyresider, og topp- og bunntekst som egne maler.

**Det som er skjørt.** Likheten hviler på at editor og forhåndsvisning legger ut teksten helt likt. Tre ganger underveis viste det seg at de ikke gjorde det, av grunner som ikke var åpenbare: nettleserens egne bruddregler for redigerbar tekst, `zoom` kontra `transform`, og marger øverst i spalter. Hver ble funnet fordi høyden på arkene ble målt, ikke fordi det så feil ut. En produksjonsløsning trenger den typen automatiske målinger som regresjonstester.

**Det største åpne spørsmålet.** Poc-en bruker Paged.js som fasit. Paged.js er et JavaScript-bibliotek som etterligner sideinndeling; Syncfusion bruker Blinks egen utskriftsmotor. De er enige om det enkle, men poc-en har allerede vist steder der Paged.js gjør noe Blink neppe gjør (se [Der Paged.js og Blink trolig skiller lag](#der-pagedjs-og-blink-trolig-skiller-lag)). Blir avvikene store, er alternativet å la Blink selv være fasit: generere PDF-en på serveren og hente sideskiftene derfra. Editor-delen av poc-en er uavhengig av hvor bruddene kommer fra – den trenger bare «element nr. *i*, *n* tegn inn».

**Editoren er ikke produksjonsklar.** Den er et `contenteditable`-element med `document.execCommand`. En ekte løsning bør bygge sidevisningen oppå en ordentlig editor (for eksempel ProseMirror-baserte, eller Syncfusions egen), som har en dokumentmodell og en angrehistorikk som tåler at visningen endres.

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
| Lister og tellere | Nummererte lister og underlister fortsetter over sideskift. CSS-tellere virker når `counter-reset` står på `body` |
| Tabeller | Lange tabeller deles mellom rader, overskriftsraden gjentas, kolonnebreddene låses |
| Bilder | Et bilde som ikke får plass, flyttes helt til neste side |
| Webfonter | Hvert eksempel har 2–3 Google-fonter (serif og sans). Fontnavnene står i teksten |
| Eksempler | Nedtrekksliste med åtte dokumenter: ren tekst, spalter, lange tabeller, tabell som layout, lister og tellere, bilder, og alle samlet i ett dokument på 28 sider |
| Visning | Én side i bredden på mobil. «To opp» fra 1200 px, som bokoppslag når margene er speilvendte |

### Eksempeldokumentene

| Eksempel | Brødtekst | Overskrifter | Tredje font |
| --- | --- | --- | --- |
| Avtale | Inter | Lora | – |
| Ren tekst | Source Serif 4 | Montserrat | EB Garamond (sitater) |
| Spalter | Merriweather | Open Sans | Playfair Display (ingress) |
| Lange tabeller | Lora | Work Sans | IBM Plex Sans (tabeller) |
| Tabell som layout | Roboto | Playfair Display | – |
| Lister og tellere | PT Serif | Lato | – |
| Bilder | Open Sans | Merriweather | EB Garamond (bildetekster) |
| Alt samlet | Source Serif 4 | Montserrat | IBM Plex Sans |

Topp- og bunntekst er alltid satt i Inter. «Alt samlet» er de sju andre etter hverandre, hvert på ny side.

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

Fire tilfeller lar seg ikke løse med tomrom alene:

- en spalteblokk som krysser et sideskift i «to opp»
- en forside med annen tekstbredde enn resten
- en tabell som krysser et sideskift
- en nummerert liste inne i noe av det over

Her deles elementet i to rundt bruddet, og settes sammen igjen før HTML-en leses ut. Fortsettelsen må ikke telle på nytt: delte lister får riktig startnummer, og CSS-tellere økes eller nullstilles ikke. Markøren huskes som tegnposisjon, fordi noder som flyttes mister den.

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

### 6. Fonter og bilder må være lastet før noe måles

Sideskift regnes ut fra tegnbredder, så en font som kommer for sent, gir feil brudd.

- **Forhåndsvisningen:** `PagedConfig.auto = false`. Fontene tvinges lastet med `document.fonts.load()` for hver vekt som brukes, så ventes det på `document.fonts.ready`, og bildene dekodes før `preview()` kjøres. En font som bare er *deklarert* lastes ikke før den er i bruk, så `fonts.ready` alene er ikke nok.
- **Editoren:** må vente på de samme fontene. Stilarket må være lastet før `document.fonts.load()` gir mening, så poc-en venter først på `<link>`-elementet (med tidsgrense, slik at en font som feiler ikke stopper siden), og legger ut teksten på nytt etterpå.
- **Paged.js og fontstilark:** stilarkene har `data-pagedjs-ignore`, så Paged.js slipper å lete gjennom dem etter `@page`-regler.

Testet med etterlignet treg nedlasting av ekte fontfiler: brudd og arkhøyder ble like i editor og forhåndsvisning.

### 7. Flimmerfri oppdatering med to iframes

Ny HTML rendres i en skjult iframe ca. 450 ms etter siste tastetrykk. Når Paged.js melder seg ferdig, kopieres skrolleposisjonen og de to byttes.

### 8. Tabeller

- **Lange tabeller.** Paged.js gjentar ikke `<thead>` og regner kolonnebredder på nytt per side. Poc-en måler tabellens naturlige kolonnebredder én gang, låser dem i prosent (`table-layout: fixed`) og legger overskriftsraden inn på hver ny side via kroken `renderNode`, før siden fylles. Editoren deler tabellen midlertidig i to mellom radene.
- **Rader.** Rader med flere celler deles aldri over to sider. En rad med én celle (typisk layout) kan deles.
- **Tabell som layout.** Fungerer, men Paged.js flytter ofte en hel rad til neste side i stedet for å dele den, så sider kan bli halvtomme.

### 9. Lister og tellere

- Nummererte lister og underlister fortsetter riktig over sideskift i Paged.js.
- **CSS-tellere.** Paged.js kopierer innpakningselementer til hver side. Står `counter-reset` på en `div` rundt innholdet, nullstilles telleren på hver side. På `body` virker det. `counter-reset` på en overskrift (underpunkter per kapittel) går bra.

### 10. Redigerbar tekst legges ikke ut som vanlig tekst

To forskjeller som ga synlige avvik, og som begge er slått av i editoren:

- **Bruddregler.** Nettleseren gir `contenteditable` egne regler for lange ord og harde mellomrom (`overflow-wrap: break-word`, `-webkit-nbsp-mode: space`). Tall med tusenskille («2 500,00») ble delt på to linjer i editoren, men ikke i forhåndsvisningen. I en tabell ga det 41 mm ekstra høyde.
- **Skalering.** Editoren skaleres med `transform`, ikke `zoom`. `zoom` legger ut teksten på nytt med litt andre mål.

Lærdommen er at alt som bare gjelder editoren, må lete etter slike forskjeller. Kolonnebreddene var identiske da avviket oppsto; det var bare linjebrytingen som var ulik.

### 11. Marger i spalter

Toppmargen på første avsnitt i en spalteblokk skyver bare første spalte ned, så spaltene starter på ulik høyde. Poc-en nuller margen øverst og nederst i spalteblokker.

### 12. Ytelse ved 28 sider

«Alt samlet» (28 sider med tekst, spalter, to lange tabeller, layout-tabell, lister og bilder) ble målt i en automatisk kjøring:

| | 1920 px, to opp | 390 px |
| --- | --- | --- |
| Ny forhåndsvisning (Paged.js) | ca. 0,9 s | ca. 0,7 s |
| Ny sideinndeling i editoren | ca. 0,16 s | ca. 0,04 s |

Tallene er fra en hodeløs Chromium på en servermaskin med reservefonter, så de sier mest om størrelsesorden. Hele dokumentet regnes på nytt for hver endring; det er rom for å regne bare fra den endrede siden og utover.

Et sideskift som egen `<hr>` rett etter en tabell ga en blank side i Paged.js. `break-before: page` på neste seksjon gjorde ikke det.

## Paged.js som avhengighet

### Editoren virker ikke uten

Editoren regner ikke ut sideskiftene selv. Den tegner arkene, margene og topp- og bunnteksten, men får vite *hvor* sidene brytes fra Paged.js. Uten den listen viser editoren én lang side.

Det er tre veier videre:

| Vei | Hva det betyr |
|---|---|
| Som i poc-en | Editor og kontroll vises side om side. Greit for å bevise at de er like. |
| Paged.js skjult | Kontrollen kjører usynlig og leverer bare sideskiftene. Brukeren ser kun editoren. Trolig riktig form i et produkt. Merk at en iframe utenfor skjermen stopper opp (se «En felle» under Sikkerhet). |
| Egen sidedeling | Editoren måler og deler selv. Overkommelig for ren tekst. Enker og horunger, tabeller med gjentatt hode, spalter, lister, tellere og bilder må da skrives på nytt, og det blir to ting som kan være uenige med PDF-en i stedet for én. |

### Fakta om biblioteket

Hentet fra npm-registeret og GitHub 3. desember 2026.

| | |
|---|---|
| Lisens | MIT (opphavsrett 2018 Adam Hyde). Fri bruk også kommersielt, så lenge lisensteksten følger med. |
| Hvem | Coko Foundation. Kildekoden ligger på `gitlab.coko.foundation/pagedjs/pagedjs` og `github.com/pagedjs/pagedjs`. |
| Utbredelse | Rundt 1 600 stjerner og 173 forgreninger på GitHub, 741 commits. Nedlastingstall fra npm fikk jeg ikke hentet herfra; de står på `npmjs.com/package/pagedjs`. |
| Siste stabile versjon | 0.4.3 fra juli 2023. Det er den poc-en bruker. |
| Siste aktivitet på npm | 0.5.0-beta.2 fra oktober 2024. Ingen stabil utgave siden 2023. |
| Historikk | 62 utgaver siden april 2018. Har aldri nådd versjon 1.0. |
| Åpne saker | Rundt 200 på GitHub. |
| Størrelse | `paged.polyfill.js` er 922 kB (161 kB gzip). Den minifiserte er 503 kB (97 kB gzip). Poc-en laster den uminifiserte fra unpkg. |
| Avhengigheter | `css-tree`, `clear-cut`, `event-emitter` og Babel-kjøretid. Alt er pakket inn i den ene filen. |

### Vurdering for utvikling

- **Lisensen er ikke et hinder.** MIT er blant de frieste lisensene.
- **Vedlikeholdet er den reelle risikoen.** Siste stabile utgave er over tre år gammel, og det er mange åpne saker. Regn med å rette feil selv. Poc-en gjør det allerede for enker og horunger (funn 4) og må gå rundt feil med tabeller og `<hr>` etter tabell.
- **Lås versjonen og legg filen lokalt.** Da endrer ingenting seg uten at dere velger det, og CSP-en trenger ikke åpne for unpkg.
- **Størrelsen betyr lite.** Filen lastes én gang og mellomlagres. 97 kB gzip tilsvarer et middels bilde.
- **Ytelsen er grei, men ikke inkrementell.** Paged.js deler hele dokumentet på nytt ved hver endring. 28 sider tok rundt 0,9 s i testen (funn 12). Det merkes først på lange dokumenter og trege maskiner, og er ikke målt på ekte enheter.
- **Avhengigheten kan byttes ut.** Editoren trenger bare listen over sideskift. Kommer den fra noe annet, for eksempel en tjeneste som bruker samme motor som PDF-en, kan Paged.js tas ut uten at editoren endres.

### Alternativer

| | Vedlikehold | Lisens | Passer her? |
|---|---|---|---|
| Vivliostyle.js | Aktivt (`@vivliostyle/viewer` 2.44 og nyere) | AGPL-3.0 | Teknisk det nærmeste. AGPL krever i praksis at egen kildekode åpnes når det brukes i en nettjeneste, så det må avklares juridisk. |
| Paged.js 0.5 beta | Litt aktivitet, ingen stabil utgave | MIT | Samme bibliotek, uferdig. |
| Prince, PDFreactor, WeasyPrint m.fl. | Aktivt | Kommersiell / BSD | Nei. De lager PDF på server med egen motor, gir ingen visning i nettleseren og ville erstattet Syncfusion. |

Nettleseren deler bare i sider ved utskrift, aldri på skjerm. Noe må derfor levere sideskiftene til editoren: et bibliotek som Paged.js, Syncfusion selv (PDF på server, fasiten, men en serverrunde per endring) eller egen sidedeling. En mellomting er Paged.js mens man skriver og Syncfusion som kontroll ved lagring.

### Syncfusion 34 og Chromium

Syncfusion 34 (2026 Volume 2) følger med en ny Chromium. Tallene er fra Syncfusions utgivelsesnotater, slått opp 3. desember 2026:

| Syncfusion | Blink/Chromium |
|---|---|
| før 34.1.29 | 140 |
| 34.1.29 | 147 |
| 34.1.32 | 149 |
| 34.2.5 | 151 |

Nøyaktig delversjon avgjør altså motoren, og `BlinkPath` kan peke på en annen Chromium enn den som følger med. Sjekk hva som faktisk kjører.

Alle disse er nyere enn Chrome 131 (november 2024). Det betyr at PDF-motoren selv kan dette, uten Paged.js:

- **Margbokser i `@page`** (`@top-center` osv.) med tekst og sidetall (`counter(page)`, `counter(pages)`). Kom i Chrome 131.
- **Bedre sidedeling** av tabeller, flex og grid ved utskrift (ny motor fra rundt Chrome 108).
- **Enker og horunger** (`widows`, `orphans`), som Paged.js mangler.

Fortsatt ikke i Chromium: HTML-elementer som topptekst (`position: running()`), fotnoter og sidehenvisninger.

Følgen for poc-en: Paged.js gjør sidedelingen selv og bruker ikke noe av dette. Chromium er blitt bedre til nettopp det Paged.js etterligner, så avstanden mellom forutsigelsen og PDF-en kan øke. Det styrker behovet for å sammenligne mot en ekte Syncfusion-PDF før det bygges videre.

## Live sideskift i et produkt

Vurderinger, ikke målt i poc-en.

### Trengs en PDF per tastetrykk?

Nei. Poc-en regner heller ikke per tastetrykk: den venter til brukeren har stoppet i 450 ms. Imellom flyter teksten fritt, og sideskiftene står der de sto sist. Uten Paged.js er det tre kilder til sideskift:

| | Hvordan | Fart | Treffsikkerhet |
|---|---|---|---|
| Editoren måler selv | Måler høyden på hver blokk og deler der siden er full | Øyeblikkelig | God for tekst. Tabeller, spalter og enker krever egen kode. |
| Server gir bare sideskift | Samme Chromium som Syncfusion svarer med en liste over skift, ikke en PDF | Anslag: noen tidels sekunder pluss nettverk | Trolig nærmest fasit |
| Ekte PDF | Syncfusion lager PDF, skiftene leses ut | Trolig tregest | Fasit |

En todeling er naturlig: editoren måler selv mens brukeren skriver, og fasit hentes fra server når brukeren stopper, lagrer eller åpner forhåndsvisning.

Egen måling er mer realistisk enn den høres ut, fordi Syncfusion 34 og brukere på Chrome og Edge har samme motor. Linjebrudd og blokkhøyder blir da i utgangspunktet like. Brukere på Safari og Firefox kan få andre linjebrudd, og der blir fasiten fra server viktigere.

### Må Syncfusion oppdateres i takt med Chromium?

Ikke for sideskiftenes skyld.

- Brukernes nettleser oppdateres omtrent hver fjerde uke uansett, så editor og PDF-motor vil aldri være på samme versjon.
- Layout er stabilt. De store endringene i sidedeling kom rundt Chrome 108 og 131.
- Henter editoren fasit fra server, gir et avvik et sideskift som flytter seg litt ved lagring, ikke en feil PDF.

Det som bør styre oppdateringene er sikkerhet: en PDF-motor som åpner HTML fra brukere bør ikke ligge mange versjoner bak. Lås versjonen, oppgrader i normal takt, og kjør et fast sett dokumenter gjennom ny versjon for å sammenligne antall sider og hvor skiftene faller. Sidedeling mellom Chromium-versjoner er ikke sammenlignet her.

### Gir live sideskift flere feil?

Ja, det er en ny ting som kan feile, men feilen er av et annet slag enn i tilpasningene som alt finnes i Syncfusion-kjernen (for å etterligne CKEditor 4):

| | Tilpasningene i dag | Live sideskift |
|---|---|---|
| Hva som går galt | Dokumentet blir feil | Editoren viser skiftet på feil sted |
| Hvem merker det | Mottakeren av PDF-en | Brukeren, som ser at PDF-en avviker |
| Kan rettes automatisk | Nei | Ja, hvis fasit hentes fra server |

PDF-en lages fortsatt av Syncfusion alene. Live-visningen er et lag oppå og kan skrus av uten at dokumentene påvirkes.

**Må avklares:** hvor tilpasningene sitter. Ligger de i editoren eller i HTML-en som lagres, ser live-visningen samme HTML som PDF-motoren, og de følger med av seg selv. Ligger de i selve PDF-konverteringen, må live-visningen etterligne hver av dem, og det er der nye feil kommer.

Slik holdes risikoen nede:

- **Gjenbruk testene.** Kjør de samme dokumentene gjennom live-visningen og sammenlign sidetall og skift med PDF-en.
- **La serveren være fasit.** Jo mer editoren regner selv, jo mer må testes.
- **Begrens hva editoren tillater.** Se [Anbefalte begrensninger i en editor](#anbefalte-begrensninger-i-en-editor).
- **Vis det som veiledende.** En stiplet linje lover mindre enn ferdige A4-ark og tåler små avvik. Det er forskjellen på `linjer.html` og `ark.html`: mye av nytten med langt mindre å vedlikeholde.

**Lisensnøkkel:** en test mot Syncfusion krever lisens. Nøkkelen skal ikke legges i dette repoet.

## Sikkerhet: bare `<body>`-innhold, ingen skript

Dokumentmotoren tillater bare innhold i `<body>`, og skript skal forhindres – både i filarkivet og i webappen. `<style>` i innholdet støttes. Dette er forenlig med poc-en:

- **Dokumentet er bare `<body>`-innhold.** Hoveddokumentet og malene for topp- og bunntekst er HTML uten skript. Tomrom, delte blokker og annet midlertidig fjernes før HTML-en leses ut.
- **Alt i `<head>` lages av appen** ut fra innstillingene: `@page`-regler, marger og fontlenker. Det lagres ikke i dokumentet.
- **Paged.js er appens kode**, ikke dokumentets. Regelen trenger ikke noe unntak for dokumentinnhold.
- **`<style>` i innholdet virker** i både editor og forhåndsvisning. Eksempelet «Lister og tellere» bruker det til CSS-tellere.

### Test med fiendtlig innhold

Et dokument med en `<script>` og et bilde med `onerror` ble kjørt gjennom forhåndsvisningen på tre måter:

| Oppsett | Skript i dokumentet | Paged.js |
| --- | --- | --- |
| Som poc-en er i dag | Kjører, og når appen | Virker |
| Iframe med `sandbox="allow-scripts"` | Kjører, men når ikke appen | Virker |
| Sandkasse + CSP med nonce | Blokkert av nettleseren | Virker, riktig sidetall og brudd |

I det siste oppsettet får bare skript med appens engangskode (nonce) kjøre. Appen og iframen kan ikke lese hverandre; resultatet kommer tilbake med `postMessage`. CSP-en som ble brukt:

```
default-src 'none'; script-src 'nonce-…'; style-src 'unsafe-inline' <fontkilde>;
font-src <fontkilde>; img-src data: https:
```

`style-src 'unsafe-inline'` er nødvendig fordi både dokumentet og Paged.js bruker `<style>` og `style`-attributter.

Testen ble gjort ved siden av poc-en. **Sandkasse og CSP er ikke bygget inn i poc-en.**

### Dette må endres fra poc-en

- **Sandkasse og CSP på forhåndsvisningen**, som i testen.
- **Paged.js og fonter fra egen server**, ikke fra CDN.
- **Skrolling via meldinger.** Poc-en leser skrolleposisjonen rett fra iframen; det går ikke i en sandkasse.
- **Editoren må rense innholdet.** Den er ikke en iframe: HTML-en settes rett inn i appens side, og der kjører et `onerror`-attributt selv om `<script>` ikke gjør det. Poc-en renser ingenting. Rensingen som finnes i dag, må stå foran editoren også.
- **CSS i `<style>` bør vurderes for seg.** CSS kan ikke kjøre kode, men kan hente eksterne ressurser (`url()`, `@import`) og dekke over grensesnittet. `img-src` og `font-src` i CSP-en begrenser det første i forhåndsvisningen. I editoren ligger innholdet i appens egen side, så der gjelder appens CSP, og en regel i dokumentets `<style>` kan treffe appens elementer hvis den ikke avgrenses.

### En felle

En sandkasse-iframe som ligger utenfor det synlige vinduet, får ikke animasjonsrammer fra nettleseren. Paged.js venter på dem og blir hengende uten feilmelding. Iframen må ligge innenfor vinduet; `visibility: hidden` går bra.

### Syncfusion

PDF-motoren trenger ikke Paged.js, så JavaScript kan være avslått i konverteringen.

## Lokalt mediebibliotek for bilder og webfonter

En idé under vurdering: et lite, lokalt bibliotek for bilder og webfonter, slik at dokumentene ikke henter noe fra andre nettsteder. Dette er en vurdering, ikke noe poc-en har bygget eller testet.

### Hva det gir

- **Enkel CSP.** `img-src` og `font-src` kan peke på én kjent kilde. Poc-en trenger i dag `data:` og `https:` for bilder og Google for fonter.
- **Samme filer overalt.** Editor, forhåndsvisning og Syncfusion bruker nøyaktig samme fontfil. Det er en forutsetning for like sideskift.
- **Kjent fontliste.** Biblioteket vet hvilke vekter og kursiver som finnes. Da kan appen laste akkurat dem før den måler, i stedet for å be om vekter som kanskje ikke finnes.
- **Personvern.** Ingen oppslag mot Google Fonts fra brukerens nettleser.

### Ting å tenke på tidlig

- **Sandkasse og CORS.** En sandkasse-iframe har ingen opprinnelse, så fontforespørsler derfra regnes som kryssopprinnelse, også mot egen server. Fontfilene må sendes med `Access-Control-Allow-Origin`, og CSP-en i iframen må navngi verten; `'self'` treffer ikke. Bilder trenger ikke CORS for å vises.
- **Versjoner av fonter.** Byttes en fontfil ut, flytter sideskiftene seg i gamle dokumenter. Fonter bør være uforanderlige, med ny versjon som ny fil.
- **Bildemål.** Lagre bredde og høyde og sett dem som attributter på `<img>`. Da er plassen kjent før bildet er lastet, og en største høyde lik tekstfeltet på siden kan håndheves.
- **Tilgang for Syncfusion.** PDF-motoren må nå de samme filene. Ligger biblioteket bak innlogging, må den hente fra disk eller ha egen tilgang.
- **Fontlisenser.** Fontene fra Google Fonts kan legges på egen server. Fonter kunder laster opp selv, må ha lisens for web og for innbygging i PDF.

### SVG kan inneholde skript

SVG er et XML-format, ikke et rent bildeformat. En SVG-fil kan inneholde `<script>`, hendelsesattributter som `onload`, lenker med `javascript:` og `<foreignObject>` med vanlig HTML.

| Hvordan SVG-en brukes | Kjører skript? |
| --- | --- |
| `<img src="fil.svg">` eller CSS-bakgrunn | Nei |
| Filen åpnes direkte i nettleseren (egen fane, lenke, nedlasting som vises) | Ja, med opprinnelsen til serveren den ligger på |
| SVG limt rett inn i HTML-en (`<svg>…</svg>`) | Ja |
| `<object>`, `<embed>` eller `<iframe>` | Ja |

Faren ligger altså ikke i å *vise* bildet i et dokument, men i at filen ligger i et arkiv på appens egen adresse. Åpner noen den direkte, kjører skriptet som om det var appens egen kode.

Mulige tiltak, gjerne flere samtidig:

- **Rens ved opplasting**, med et bibliotek laget for SVG. Fjern skript, hendelsesattributter, `javascript:`-lenker og `<foreignObject>`.
- **Gjør om til punktgrafikk** (PNG) ved opplasting, hvis vektorformatet ikke trengs.
- **Tillat SVG bare som `<img>`**, aldri limt inn i dokumentets HTML.
- **Server filene trygt:** `Content-Security-Policy: sandbox` (eller `script-src 'none'`) og `X-Content-Type-Options: nosniff` på svarene, eventuelt `Content-Disposition: attachment`.
- **Eget domene for brukerinnhold**, slik at en fil som likevel kjører skript, ikke har appens opprinnelse.

Poc-en bruker SVG som `data:`-adresser i `<img>` til testbildene. Der kjører ingen skript.

## Der Paged.js og Blink trolig skiller lag

Dette er steder der poc-en har vist hva Paged.js gjør, og der Blinks utskriftsmotor etter all sannsynlighet gjør noe annet. Ingen av dem er bekreftet mot en ekte PDF.

| Tilfelle | Paged.js | Blink (forventet) | Tiltak i poc-en |
| --- | --- | --- | --- |
| Enker og horunger | Støttes ikke | Følger `widows`/`orphans` | Egen logikk; må sammenlignes |
| `<thead>` på ny side | Gjentas ikke | Gjentas | Lagt inn via krok |
| Kolonnebredder | Regnes på nytt per side | Én tabell, én utregning | Låst i prosent |
| Tall som ikke får plass i cellen | Stikker ut | Stikker ut | Editoren rettet til å gjøre det samme |
| Lang celle i layout-tabell | Flytter ofte hele raden | Deler cellen | Ingen; reell begrensning |
| `counter-reset` på innpakning | Nullstilles per side | Teller gjennom | Flytt til `body` |
| Spalter over sideskift | Fyller spaltene per side | Kan fordele annerledes | Ingen |
| Topp-/bunntekst til papirkanten | CSS i margboksen | Malen ligger innenfor margene | Må løses i Syncfusion-oppsettet |
| Forside, venstre-/høyresider | `@page :first`, `:left` | Egne innstillinger i Syncfusion | Må settes opp tilsvarende |

## Anbefalte begrensninger i en editor

Skal poc-en bli et produkt, er dette naturlige grenser å sette, enten som regler i editoren eller som krav til malene:

- **Tabeller til data, ikke til layout.** Datatabeller med overskriftsrad fungerer. Layout-tabeller som krysser et sideskift kan ikke forhåndsvises pålitelig. Tilby spalter og faste blokker (adressefelt, signaturfelt) som erstatning.
- **Ingen `rowspan` i tabeller som kan krysse et sideskift**, og ingen rader høyere enn en side.
- **Tellere nullstilles på `body`.**
- **Bilder får en største høyde** lik tekstfeltet på siden.
- **Faste mål i mm eller pt** for marger, topp- og bunntekst. Ingen faste pikselbredder på innholdet.
- **Fonter som webfonter med kjent kilde**, slik at editor, forhåndsvisning og PDF-motor bruker de samme filene.
- **Topp- og bunntekst har fast høyde.** Innhold som ikke får plass, klippes.

## Begrensninger

- **Forsinkelse:** mens man skriver, er en side kort for lang eller for kort til forhåndsvisningen har regnet på nytt.
- **Angre:** tomrom og midlertidig deling skjer utenom nettleserens angrehistorikk, så Ctrl+Z kan oppføre seg rart.
- **Editoren:** bygger på `document.execCommand`, som er utdatert. Den holder for en poc, ikke for produksjon.
- **Speilvendte marger utenom «to opp»:** tekstspalten står stille og arkene er forskjøvet sideveis i forhold til hverandre.
- **Enker og horunger:** gjelder ikke inne i spalteblokker, og tellingen kan bomme med en linje i avsnitt med blandet skriftstørrelse rundt bruddet.
- **Blokkjustert tekst:** linjen rett før et brudd midt i et avsnitt strekkes bare ut i de tilfellene der avsnittet deles midlertidig.
- **Tabeller:** `rowspan` og rader høyere enn en side er ikke håndtert.
- **Bilder:** et bilde som er høyere enn tekstfeltet på en side, skaleres ikke ned.
- **Størrelse:** «to opp» gir fire sider i bredden; på 1920 px blir skalaen ca. 56 %.
- **Nettlesere:** bare testet i Chromium, og bare på 100 % nettleserzoom.

## Slik er det testet

Alle tall i denne filen kommer fra automatiske kjøringer i Chromium (Playwright), på 390, 1000/1280 og 1920 px bredde. For hvert eksempeldokument er dette målt:

- teksten rett etter hvert sideskift i editoren mot samme sted i forhåndsvisningen
- høyden på arkene i editoren mot antall sider × 297 mm (avslører overfylte sider)
- om bilder eller tabellrader stikker ut under tekstfeltet
- at HTML-en som leses ut er fri for midlertidige elementer

Testene ble kjørt i et miljø uten tilgang til CDN-ene. Paged.js ble servert fra en lokal kopi, og Google Fonts ble etterlignet med lokale fontfiler og kunstig forsinkelse for to av eksemplene. De øvrige eksemplene er testet med reservefonter.

## Ikke testet

- **Syncfusion.** Ingen sammenligning mot en ekte PDF er gjort. Se tabellen over for de mest sannsynlige avvikene. `ViewPortSize` og `MediaType` i Syncfusion påvirker i tillegg skalering og hvilke CSS-regler som gjelder.
- **Store dokumenter på ekte maskiner.** 28 sider er målt i en automatisk kjøring (se funn 12), ikke på en vanlig PC eller mobil med ekte webfonter.
- **Ekte nedlasting fra Google Fonts** for alle tretten fontene, og at hver av dem finnes med vektene som etterspørres (400 og 700, rett og kursiv).
- **Lokale og base64-innkapslede fonter.**
- **Andre nettlesere**, og nettleserzoom ulik 100 %.
- **Sandkasse og CSP i hele poc-en.** Bare forhåndsvisningen er prøvd isolert, i en egen test.

## Mulige neste steg

1. Lag eksempeldokumentene i Syncfusion og sammenlign sideskiftene side for side. Dette avgjør om Paged.js kan være fasit.
2. Mål tiden per oppdatering for «Alt samlet» på vanlig PC og mobil.
3. Vurder Blink som fasit: hent sideskiftene fra PDF-motoren i stedet for fra Paged.js.
4. Bygg sidevisningen oppå en editor med dokumentmodell.
5. Bygg inn sandkasse, CSP og rensing av HTML foran editoren.
6. Ulikt innhold på partalls- og oddetallssider, kapitteltittel i toppteksten, seksjoner med egne marger eller liggende sider.
