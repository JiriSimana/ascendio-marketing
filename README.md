# Ascendio Marketing — web

Statický web (HTML + CSS + JS, bez build kroku a bez knihoven). Otevřete
`index.html` v prohlížeči nebo nasaďte složku kamkoliv (Vercel, Netlify, FTP,
GitHub Pages).

```bash
python3 -m http.server 8000
```

## Struktura

```
index.html            # celá stránka (one-page, sekce s kotvami)
styles.css            # design systém, layout, animace
script.js             # interakce, animace, validace formuláře
assets/icon.svg       # favicon
_predchozi-design/    # záloha první verze webu — můžete smazat
```

Kotvy: `#sluzby`, `#cisla`, `#proces`, `#poptavka`, `#kontakt`.

## Design

Identita zůstává z **ascendio-advisory.com** (navy + zlatá), vizuální jazyk
navazuje na **smartcase.cz** (plovoucí pilulková navigace, pilulkové odznaky,
velké rádiusy) a přidává současné standardy: bento mřížku, kinetickou
typografii, scroll-driven animace a spotlight efekty.

| Token | Hodnota | Použití |
|---|---|---|
| `--navy` | `#122334` | základní tmavá |
| `--navy-900` | `#0a1420` | hloubka tmavých sekcí, patička |
| `--gold` | `#b68700` | akcenty na světlém podkladu |
| `--gold-bright` | `#d8a520` | akcenty na tmavém podkladu (kontrast) |
| `--bg` / `--bg-tint` | `#f6f9fc` / `#eef3f8` | světlé sekce |
| `--card` | `#ffffff` | karty a dlaždice |
| `--muted` | `#4d5660` | doprovodné texty |
| `--r-lg` / `--r-xl` / `--r-pill` | `1.5rem` / `2rem` / `999px` | rádiusy |

Vše se mění na jednom místě — v bloku `:root` v `styles.css`.

**Typografie:** Plus Jakarta Sans (nadpisy, logo) + Inter (text).

## Efekty

| Efekt | Kde |
|---|---|
| Kinetický nadpis — slova vylétnou zdola s rozostřením | hero |
| Rotující slovo (prodává / zaujme / roste / funguje) | hero |
| Aurora gradienty + jemné zrno | hero, tmavé sekce |
| Plovoucí skleněná navigace, tmavá nad hero, světlá po odscrollování | hlavička |
| Ukazatel průběhu čtení | horní hrana okna |
| Zvýraznění aktivní sekce v menu (scrollspy) | hlavička |
| Nekonečný pás klientů (pauza při najetí) | pod hero |
| Bento mřížka se zlatým gradientním rámečkem a spotlightem u kurzoru | služby |
| Dorůstající sloupcový graf | dlaždice Marketing |
| Dopočítávaná čísla | sekce Čísla |
| Scroll-driven linka procesu s rozsvěcováním kroků | Proces |
| Magnetická tlačítka + světelný přejezd | CTA tlačítka |
| Plovoucí popisky ve formuláři | Poptávka |

Vše respektuje `prefers-reduced-motion` a má variantu pro tisk.

### Odolnost animací

Animace nikdy nerozhodují o tom, jestli je obsah vidět:

- Skryté výchozí stavy jsou vázané na třídu `.js`, kterou přidává inline skript
  v `<head>`. Bez JavaScriptu se **nic neskryje**.
- Nadpis v hero sekci je viditelný jako **výchozí stav**; skrytí platí jen po
  dobu, kdy má třídu `.is-armed`, kterou JS hned zase sundá (přes `requestAnimationFrame`
  i časovač). Kdyby se animace nespustila, text je vidět.

## Co je potřeba doplnit / potvrdit

1. **Kontaktní údaje** — v `index.html` (sekce `#poptavka`, `#kontakt`, patička)
   a v `script.js` (`CONTACT_EMAIL`) je zatím `info@ascendio-marketing.com`
   a `+420 606 080 861` (telefon převzatý z Ascendio Advisory). **Ověřte.**
2. **Odesílání formuláře** — viz níže.
3. **Fotografie do hero sekce** — viz níže.
4. **Právní stránky** — odkazy „Ochrana osobních údajů" a „Cookies" v patičce
   vedou zatím na `#`.
5. **Jména klientů v pásu pod hero** (ORT, Invbuild, Strkan, Mavi Monolity,
   North Edge) — sekce s referencemi a recenzemi byla odstraněna, tenhle pás
   ale jména klientů stále uvádí. Zvažte, jestli tam mají zůstat.

## Odesílání poptávky

Ve výchozím stavu formulář zvaliduje údaje a otevře e-mailového klienta
s předvyplněnou zprávou. Pro odesílání na server nastavte v `script.js`:

```js
var FORM_ENDPOINT = "https://formspree.io/f/VAS_KOD";
```

Odesílá se `POST` s JSON tělem `{name, email, phone, service, message}`.
Funguje s Formspree, Web3Forms, vlastním API i serverless funkcí.

## Fotografie v hero sekci

Bez fotky se použije gradient v barvách značky. Chcete-li vlastní foto:

1. vložte soubor do `assets/hero.jpg`
2. v `styles.css` v bloku `:root` nastavte:

```css
--hero-image: url("assets/hero.jpg");
```

Přes fotku leží tmavý závoj i gradientní vrstva, text tak zůstane čitelný.

## Responzivita

Otestováno na šířkách 320 / 360 / 375 / 414 / 480 / 560 / 640 / 720 / 768 /
860 / 900 / 950 / 1000 / 1024 / 1080 / 1180 / 1280 / 1440 / 1920 px — na žádné
z nich stránka nepřetéká do stran.

| Breakpoint | Co se mění |
|---|---|
| 520 px | e-mail a telefon ve formuláři vedle sebe |
| 640 px | čísla do 2 sloupců, patička do 2 sloupců; mizí indikátor scrollu |
| 760 px | bento do 2 sloupců |
| 900 px | proces do 4 sloupců s vodorovnou linkou, kontakty do 3 sloupců |
| 950 px | plná navigace místo hamburgeru |
| 1080 px | bento do 3 sloupců s velkou dlaždicí přes 2×2, graf v dlaždici, dělení dlaždice Vývoj software |

## Přístupnost a výkon

- Skip-link, `aria-expanded` u mobilního menu, zavření klávesou Esc.
- Viditelný focus ring, dekorativní vrstvy mají `aria-hidden`.
- Kontrast textů ověřen proti WCAG AA (4,5:1 pro běžný text, 3:1 pro velký).
- Dotykové cíle v patičce mají na mobilu přes 40 px.
- Graf v dlaždici Marketing je dekorativní a **neuvádí žádná konkrétní čísla**.
- `backdrop-filter` jen na 5 prvcích, žádné trvalé `will-change` vrstvy.
- Žádné externí závislosti kromě Google Fonts.
