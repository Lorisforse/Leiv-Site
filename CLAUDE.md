# CLAUDE.md – Leiv-Site

Sito vetrina di **Leiv**, web e logo designer a Bruxelles, **fratello dell'utente** (logo: due chevron, #2C3E50).
In **inglese**, sfondo chiaro. Fatto il 30/11–01/12/2026 nel progetto "Siti web pizzerie & co" con le stesse skill
(tasteskill design-taste-frontend 2.5.1 e le altre in `~/.claude/skills`), spostato qui il 01/12/2026.
Il vecchio tema WordPress (ottobre 2025) è stato sostituito su richiesta dell'utente: resta solo nella storia di git.

## Pubblicazione: GitHub Pages
- Pages pubblica la cartella **`docs/`** del ramo `main` (repository pubblico: Pages gratis). Ogni push su `main` va online.
- Indirizzo: **https://leiv.lorisamato.it** (`docs/CNAME`). DNS su IONOS: record CNAME `leiv` → `lorisforse.github.io`.
  `lorisamato.it` e `www` sono il sito personale dell'utente su GitHub Pages: non toccarli.
- `docs/.nojekyll`: niente elaborazione Jekyll (il kit ha cartelle che iniziano con `_`).
- **Anteprima, fuori da Google**: `<meta name="robots" content="noindex, nofollow">` in `docs/index.html` (copiato nelle
  altre pagine) e `docs/robots.txt` con `Disallow: /`. Si tolgono quando testi e contatti sono definitivi.
- Nessun segreto nel repository: è pubblico. `docs/.taste-skill/` (profilo di Chrome della skill, candidati, schermate) e
  `materiale/` (post Instagram di Leiv) restano solo in locale (`.gitignore`); di `.taste-skill` si versiona solo `waivers.json`.

## Struttura
```
docs/                 il sito (index.html, privacy.html e 404.html generate, assets/ col kit della skill)
dati/config.json      dati di Leiv ("xxx" dove mancano)
scripts/pagine.py     genera docs/privacy.html e docs/404.html da docs/index.html
scripts/nginx-anteprima.conf   nginx del container di anteprima
materiale/            originali da Instagram (solo in locale)
```

## Comandi (dalla radice)
```bash
python -X utf8 scripts/pagine.py      # dopo ogni modifica a docs/index.html
```
- Anteprima dal telefono: container `leiv-anteprima` (nginx:alpine, `docs/` in sola lettura, config `scripts/nginx-anteprima.conf`)
  sulla porta **8080**, l'unica aperta nel firewall di Windows (regola "Ziply Docker backend (8080)"):
  http://192.168.1.21:8080 in Wi-Fi, http://100.101.94.78:8080 con Tailscale. Si ferma con `docker stop leiv-anteprima`.
- Il percorso del progetto "Siti web pizzerie & co" contiene `&`: qui no, ma i comandi della skill vanno lanciati con `node <file>`.

## Scelte dell'utente
- Nato da un brainstorming su un video TikTok (@zetavision.it, "8 elementi che rendono un sito più costoso"). Scelti:
  **logo 3D di particelle** (segue il mouse, si sposta sotto mouse/dito, si sparpaglia scorrendo via dalla vetrina; quello
  nella chiamata finale tolto il 01/12/2026: ridondante), **loader** breve (prima visita, ≤ 1,4 s). Scartati: suoni, scia
  del cursore, skill impeccable.
- **Arancione come dettaglio fisso**: nel logo di particelle il chevron di destra è arancione `#bf4f1c`, quello di sinistra
  ardesia; stesso logo in `assets/img/logo-accent.svg` (barra, piede, logo fermo, loader); lineetta arancione sopra ogni
  titolo di sezione (anche sopra "How I work", ingrandito a `--t-lead`); selezione del testo arancione.
  `logo.svg` (tutto ardesia) resta l'originale di Leiv e la favicon.
- **Animazioni** (in `assets/sito.js`): cursore arancione che si allarga su link e foto, bottoni magnetici (solo computer,
  proprietà CSS `translate` per non toccare hover/press del kit), titoli che si scrivono parola per parola (deroghe
  `scroll-reveal` nel waivers.json). Con movimento ridotto tutto fermo.
- **Effetti a scorrimento (03/12/2026, ispirati a fabiotinelli.it, in `assets/prove.js`)**: GSAP + ScrollTrigger + Lenis
  serviti dal sito (`assets/vendor/`: la CSP vieta i CDN; GSAP licenza gratuita "standard", Lenis MIT). L'utente punta alla
  qualità, non al peso: le librerie vanno bene.
  - Scorrimento morbido con la rotella (Lenis; sul telefono resta lo scorrimento nativo).
  - **Linea della penna**: Bézier arancione che esce dal lato sinistro del tasto "Request a project call" della vetrina,
    scende nei margini e attraversa solo nello spazio vuoto tra i contenuti delle sezioni (misurato sul contenuto vero, non
    sul padding: a 1850 px i loghi sforano), quadratini e maniglie dove passa; **durante "Project steps"** (sezione fissata:
    il disegno vive in uno spazio senza lo scorrimento del pin) la punta si porta all'altezza del titolo della frase aperta
    e scende di frase in frase (con un quadratino per ognuna), poi torna al 62% dello schermo; finisce girando intorno al tasto della chiusura
    con le 4 maniglie agli angoli. Scartati come partenza: logo 3D (2D contro 3D), lineetta arancione (si allunga al contrario).
  - **Ventaglio di campioni** coi colori del sito (LEIV 01–07) in "How I work": si apre mentre la frase si colora.
  - Scartati: tavole Figma che scorrono, griglia del logo che ruota, "da bozza a finito", tipografia che si stringe.
- **Galleria loghi** (sezione `#logos`): 6 marchi dal post "Logofolio 2019" di Instagram @iamleiv, PNG bianchi su
  trasparente in `assets/img/loghi/` su schede #2a3642; entrano con un taglio diagonale, sotto il mouse il fondo diventa
  arancione. Descrizioni dalle sue slide. Non usati: Blophyt, SWIFT, LEIV.
  **Colori**: a colori su Instagram c'è solo il DS; provato e **tolto su scelta dell'utente** (da solo stonava). Tutti
  bianchi finché Leiv non manda i file originali a colori di tutti.
- **Leiv fa anche loghi**: titolo "Web and logo designer in Brussels", "Logos and brand identity" primo dei servizi.
- Particelle in WebGL scritto a mano in `assets/logo3d.js` (niente Three.js). 15.000 punti sul computer, 5.000 sul
  telefono; si ferma fuori schermo; con movimento ridotto o senza WebGL resta il logo SVG.
- tasteskill: tipo service. Deroga `effects-fit` (WebGL su una pagina service, voluto) in `.taste-skill/waivers.json`.
- Foto: 10 di **Unsplash** al posto dei lavori di Leiv; titoli e testi da far rivedere a lui. Contatti, nome completo
  e dominio proprio sono "xxx" (`dati/config.json`, privacy). Il modulo apre l'email (mailto `hello@leiv.example`, finto).
- Sicurezza: CSP come <meta>, `script-src 'self'` → mai script scritti nella pagina.

## Regole di lavoro
- Parla in italiano; il sito è in inglese. Il telefono prima di tutto (controllare a 375 px).
- Dati mancanti: "xxx", mai valori inventati. Non aggiungere dipendenze senza motivarle.
- "commit e push" = pubblicare su `main` (va online subito).
- Tieni aggiornato questo file quando cambia una decisione.
