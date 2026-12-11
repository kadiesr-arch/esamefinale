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

## Online (Netlify o Vercel)

Il file `.env` non viene caricato online. I PIN vanno inseriti nel pannello dell'hosting:

- **Netlify:** Site configuration → Environment variables → Add a variable
- **Vercel:** Project → Settings → Environment Variables

Inserisci le stesse 5 variabili (`VITE_PIN_CASSA`, …) e poi rifai il deploy.

## Limite da conoscere (e da dire all'esame)

In questa versione l'app è **solo frontend**: Vite inserisce le variabili `VITE_…` dentro il JavaScript
che il browser scarica. Quindi i PIN **non sono nel repository**, ma una persona esperta
potrebbe leggerli dal codice nel browser.

È una scelta accettabile per una demo d'esame. In produzione il controllo del PIN va fatto
**da un server** (ad esempio con Supabase), che è il passo successivo previsto dal progetto.
