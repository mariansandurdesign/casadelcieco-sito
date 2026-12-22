# Casa del Cieco — sito

Sito statico in [Astro](https://astro.build) con contenuti in Markdown e pannello di gestione [Decap CMS](https://decapcms.org) su `/admin`.
Nessun database, nessun server: ogni modifica dal pannello è un commit su Git, e l'hosting ricompila il sito in circa un minuto.

## Struttura

```
src/content/pages/*.md     una pagina = un file (index.md = home). URL = nome del file.
src/data/header.json       logo, nome, menu, pulsanti accessibilità
src/data/footer.json       citazione finale, dati legali, link
src/data/contacts.json     URP, orari, visite (box in fondo alle pagine)
public/uploads/            immagini e PDF caricati dal pannello
public/admin/config.yml    campi del pannello (cosa può modificare il cliente)
public/_redirects          vecchi URL .html -> nuove pagine
src/layouts/Layout.astro   header, footer, script accessibilità
src/pages/[...slug].astro  template di pagina
src/styles/global.css      design "Chiostro" (colori dal logo)
```

Campi di una pagina (front matter): `title`, `section` (le pagine della stessa sezione si collegano tra loro),
`order`, `intro`, `hero` (`image`, `alt`, `caption`), `documents` (lista `title` + `file`), `show_contacts`.
Il corpo è Markdown: `##` = sezione numerata, elenchi, `>` citazione, link, immagini.

## Sviluppo

Serve Node ≥ 22.23.4 (`nvm use` legge `.nvmrc`).

```bash
npm install
npm run dev          # sito su http://localhost:4321
npm run cms          # in un secondo terminale: pannello locale su http://localhost:4321/admin/index.html, «Accedi» senza GitHub
npm run build        # genera dist/
```

## Bozze e pubblicazione dal pannello

Online il pannello usa il flusso editoriale (`publish_mode: editorial_workflow`): Bozza → In revisione → Pronta → Pubblica.
Solo «Pubblica» aggiorna `main` e quindi il sito. In locale (`npm run cms`) invece si salva direttamente sui file.

Se l'anteprima di una bozza fallisce con «git ref pull/N/head does not exist», Netlify è partito prima che GitHub finisse di creare la pull request: basta *Retry deploy* in Netlify, o salvare di nuovo la bozza.

## Pubblicazione sul dominio del cliente (consigliato: Netlify)

1. **Repo**: crea il repository su GitHub e fai push. Il nome deve coincidere con `backend.repo` in `public/admin/config.yml` (ora `mariansandurdesign/casadelcieco-sito`).
2. **Hosting**: su Netlify → *Add new site* → *Import from Git* → scegli il repo. Build command `npm run build`, publish directory `dist` (Netlify li rileva da solo). Imposta la variabile `NODE_VERSION=24`.
3. **Dominio**: Netlify → *Domain management* → *Add domain* → `www.casadelcieco.org` (e `casadelcieco.org`).
   Poi, dal registrar/DNS del cliente:
   - `www` → record **CNAME** verso `<nome-sito>.netlify.app`
   - dominio nudo `casadelcieco.org` → record **A** verso l'IP del load balancer indicato da Netlify (oppure ALIAS/ANAME se il DNS lo supporta)
   - **non toccare i record MX/TXT** della posta (PEC ed email continuano a funzionare).
   L'HTTPS (Let's Encrypt) si attiva da solo dopo la propagazione DNS (da pochi minuti a qualche ora).
4. **Login del pannello**: Netlify → *Site configuration* → *Access & security* → *OAuth* → installa il provider **GitHub**
   (serve un'OAuth App creata su GitHub con callback `https://api.netlify.com/auth/done`).
   Ogni redattore accede a `https://www.casadelcieco.org/admin` con un account GitHub che abbia accesso in scrittura al repo.

Consiglio: prima pubblica su `nuovo.casadelcieco.org` (un CNAME in più), fai approvare il cliente, poi sposta `www`.

### Alternative
- **Cloudflare Pages / Vercel**: stessa procedura per build e dominio; per il login GitHub del pannello serve però un piccolo servizio OAuth esterno (es. un Cloudflare Worker), perché quello integrato è solo di Netlify.
- **Hosting attuale del cliente (FTP/cPanel)**: `npm run build` e carica il contenuto di `dist/` nella root. Funziona, ma il pannello non ripubblica da solo: serve una GitHub Action che dopo ogni commit compili e carichi via FTP.

## Da completare

Da verificare con il cliente:

- **Note legali, cookie policy, accessibilità**: testi precompilati, da far approvare. Nel vecchio sito le note legali citavano per errore l'«Azienda Ospedaliera Sant'Antonio Abate».
- Manca un'informativa privacy: non c'era nemmeno sul vecchio sito.
- **Testi non aggiornati**, migrati così com'erano: Turismo (fermo al 2017), regole di accesso 2018, piano organizzativo 2021. In più punti si legge ancora «ONLUS» invece di «ETS».
- Il CAP nella sezione «Accesso civico» era 23862: corretto in 23826 come nel resto del sito.

Documenti già irraggiungibili sul vecchio sito (servono i file dal cliente):

- Bilancio sociale 2018, Contratto Insieme per te 2017, Progetto di animazione 2019, Gestione del progetto di animazione e allegato 3, Relazione sul piano di miglioramento 2023

Documenti non migrati di proposito:

- 3 video WMV (non si vedono nei browser: meglio YouTube), 9 foto dell'inaugurazione 2014 e altre immagini sciolte
- Documenti organizzativi 2017 e altri file Word superati, calendari visite 2022, moduli Covid 2020-2021, giornalino febbraio-maggio 2014 (.doc)

Da fare: foto in alta risoluzione (quelle attuali sono larghe circa 700 px).
