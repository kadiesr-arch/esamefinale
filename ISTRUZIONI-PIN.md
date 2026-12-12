# PIN del personale – istruzioni

Ogni ruolo del personale entra nel gestionale con un **PIN di 4 cifre**.
I PIN non sono scritti nel codice: si leggono dalle **variabili d'ambiente**.

| Variabile | Ruolo | Cosa può fare |
| --- | --- | --- |
| `VITE_PIN_CASSA` | Cassa (superuser) | Conti, pagamenti, sconti, omaggi, annulli, report e chiusura |
| `VITE_PIN_SALA` | Sala (cameriere) | Apre i tavoli, conferma gli ordini e li manda ai reparti |
| `VITE_PIN_PIZZA` | Pizzeria | Vede e aggiorna solo le comande delle pizze |
| `VITE_PIN_CUCINA` | Cucina | Vede e aggiorna solo antipasti, primi e secondi |
| `VITE_PIN_BAR` | Bar | Bevande e dolci, anche al banco senza tavolo |

## In locale (sul tuo computer)

1. Copia il file di esempio:
   ```bash
   cp .env.example .env
   ```
2. Apri `.env` e scrivi i tuoi PIN (4 cifre, **tutti diversi** tra loro).
3. Riavvia `npm run dev`: Vite legge `.env` solo all'avvio.

Il file `.env` è escluso da Git (vedi `.gitignore`), quindi i PIN non finiscono su GitHub.

## Online (Netlify)

Il file `.env` non viene caricato online: i PIN vanno inseriti nel pannello di Netlify.

1. Su netlify.com: **Add new site → Import an existing project** → scegli GitHub e il repository.
   Netlify legge da solo `netlify.toml` (comando `npm run build`, cartella `dist`).
2. **Prima del deploy** (o subito dopo): *Site configuration → Environment variables → Add a variable*.
   Inserisci le 5 variabili (`VITE_PIN_CASSA`, `VITE_PIN_SALA`, `VITE_PIN_PIZZA`, `VITE_PIN_CUCINA`, `VITE_PIN_BAR`), 4 cifre e tutte diverse.
3. Se le hai inserite dopo il primo deploy: *Deploys → Trigger deploy → Clear cache and deploy site*
   (le variabili entrano nel codice solo durante la build).
4. Prova: apri `https://tuo-sito.netlify.app/tavolo/5` e ricarica la pagina. Deve aprirsi, non dare "Page not found"
   (è la regola di `public/_redirects` che rimanda tutto a `index.html`).

Con Vercel servirebbe invece un file `vercel.json` con una regola equivalente (non incluso: si è scelto Netlify).

## Limite da conoscere (e da dire all'esame)

In questa versione l'app è **solo frontend**: Vite inserisce le variabili `VITE_…` dentro il JavaScript
che il browser scarica. Quindi i PIN **non sono nel repository**, ma una persona esperta
potrebbe leggerli dal codice nel browser.

È una scelta accettabile per una demo d'esame. In produzione il controllo del PIN va fatto
**da un server** (ad esempio con Supabase), che è il passo successivo previsto dal progetto.

## Dati condivisi con Supabase

Senza Supabase i dati (tavoli, ordini, incassi…) restano nel browser: Sala, reparti e Cassa devono usare lo stesso browser.
Con Supabase si usano dispositivi diversi e gli aggiornamenti arrivano in tempo reale.

1. Su Supabase: **SQL Editor → New query**, incolla il contenuto di `supabase/archivio.sql` e premi **Run**.
2. **Project Settings → API Keys**: copia il **Project URL** e la chiave **publishable** (`sb_publishable_…`). **Mai** la chiave *secret* / *service_role*.
3. Inserisci `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nel `.env` (poi riavvia `npm run dev`)
   e su Netlify/Vercel tra le variabili d'ambiente, **non segrete** (poi ripubblica e aspetta qualche minuto).

**Ricominciare da zero** (es. prima dell'esame), nel SQL Editor:
`update archivio set dati = '{}', aggiornato = now();` e poi chiudi e riapri le pagine del sito su tutti i dispositivi.
Attenzione: un browser che ha ancora i vecchi dati salvati li rimanda su Supabase; per pulirlo del tutto apri il sito in una finestra in incognito.

La chiave publishable è fatta per stare nel browser, ma con queste regole chiunque la conosca può leggere e scrivere l'archivio:
va bene per una demo; in produzione servirebbero utenti veri (Supabase Auth) e regole per ruolo.
