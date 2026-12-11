# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Er Forno · Sito + gestionale pizzeria

## 1. Regola di comportamento e blocco
- Prima di proporre codice o creare file su un nuovo modulo o funzionalità, fai sempre le domande necessarie per chiarire i requisiti (flussi, ruoli, stati, dati).
- **Domande solo se davvero necessarie**; per le scelte ovvie decide Claude e lo dice in una riga.
- **Fai le domande sempre a scelta multipla** (l'utente preferisce non scrivere troppo).
- Non generare alcun codice o file finché non ricevi un'istruzione esplicita di sblocco o approvazione (es. "procedi con lo step 1").
- Procedi per step incrementali (Setup e token → Layout mobile-first → Logica core e dati mock → Stati e rifinitura). **Un commit Git dopo ogni step funzionante.**
- L'utente non è esperta: spiega le scelte in modo semplice.
- **Non cancellare nulla in `FINALE/`** (materiale del vecchio progetto) finché l'utente non conferma che tutto funziona.

## 1b. Risparmio crediti
- Risposte brevi e semplici, senza ripetere cose già dette.
- Niente sotto-agenti (Agent/Task): fai tutto direttamente. Unica eccezione: l'agente `revisore` a fine progetto.
- Leggi solo i file e le parti che servono al compito.
- Prima di un lavoro lungo (molti file, step interi) avvisa e aspetta l'ok.
- **Sessioni corte:** una sessione nuova per ogni step.
- **Controlli leggeri:** a ogni step solo `npm run lint` + `npm run build`; skill `controlli` completa e agente `revisore` **solo a fine progetto** (prima della consegna).

## 2. Contesto e dominio
- Pizzeria e trattoria romana **"Er Forno"** (Trastevere). Sito pubblico + gestionale.
- Ordini da **tablet al tavolo**, da **QR** sul telefono (cliente agganciato al tavolo con codice di 4 cifre dato dalla Sala) e da **asporto** (senza coperto).
- L'interfaccia deve essere rapida da leggere in sala o al banco durante il servizio, senza fronzoli.
- Tre parti nella stessa app, caricate a pezzi (`React.lazy` in `src/App.jsx`): **sito vetrina** (`src/pages/sito/`), **ordini dei clienti** (`src/pages/ordine/`), **gestionale del personale** (`src/pages/staff/`).
- Dati del locale (indirizzo, orari, contatti, di fantasia) in `src/data/locale.json`.
- Decisioni complete e flussi: vedi `PROMPT.md`.

## 3. Stack e struttura del progetto
- **React 19 + Vite**, JavaScript (niente TypeScript). Router: `react-router-dom`. Icone: `lucide-react` (linea sottile). Font: `@fontsource` (Playfair Display, Lato, Atkinson Hyperlegible) ospitati nel progetto.
- **Solo frontend** per la consegna: dati in `localStorage`, sincronizzati tra schede del browser. Tenere l'accesso ai dati in un unico modulo (`src/data/`) per poter passare a **Supabase** in seguito senza riscrivere l'interfaccia.
- Cartelle: `src/components/`, `src/pages/`, `src/hooks/`, `src/context/`, `src/data/` (incluso `menu.json`), `src/config/`, `src/styles/`, `src/assets/`, `src/utils/` (formattazione prezzi e testi). File statici (favicon, manifest) in `public/`.
- Stile: CSS puro con variabili in `src/styles/tokens.css` (niente librerie CSS). Un file `.css` accanto a ogni componente.
- **PIN del personale solo da variabili d'ambiente** (`VITE_PIN_*` in `.env`, escluso da Git; modello in `.env.example`; istruzioni in `ISTRUZIONI-PIN.md`). Nessun PIN o chiave nel codice.
- Comandi: `npm install`, `npm run dev` (o `npm run dev:rete` per provare da tablet/telefono in Wi-Fi), `npm run build`, `npm run preview`, `npm run lint` (è **oxlint**, non ESLint; regole in `.oxlintrc.json`). Non ci sono test automatici: si verifica con build, lint e prova nel browser.
- Dopo aver cambiato `.env` va riavviato `npm run dev` (Vite legge le variabili solo all'avvio).

## 4. Vincoli UI/UX e accessibilità
- **Mobile-first:** progetta partendo da 375px fino a tablet e desktop; i controlli principali devono essere raggiungibili con il pollice e avere aree cliccabili di almeno 44px (`--tocco-min`).
- **Stile:** professionale e realistico, non "cartone animato". Colori del logo (rosso vino `#7A1414`, oro `#C9A23A`, crema), titoli in Playfair Display, foto vere dei piatti uniformate (stesso taglio e filtro caldo), sfondo crema tinta unita.
- **Sito vetrina con stile suo** (`src/pages/sito/`): "elegante scuro" (bruno-vino quasi nero, oro, crema). Dal 11/12 il tema scuro del gestionale usa gli stessi colori (in `tokens.css`); il sito ha comunque un tema separato (`erforno:tema-sito`, scuro all'inizio). Le animazioni rispettano sempre "riduci movimento".
- **Dark mode:** attributo `data-tema="scuro"` su `<html>`, salvato in `localStorage` (`erforno:tema`). Niente bianco o nero puro; contrasto verificato (testi ≥ 4.5:1). Per testi e icone colorati usa `--c-primario-testo`, non `--c-primario`.
- **Lettura facilitata / dislessia:** classe `.dyslexia-mode` su `<html>`, salvata in `localStorage` (`erforno:dislessia`): font Atkinson Hyperlegible, interlinea 1.8, spaziatura lettere 0.05em, testi a sinistra, sfondo avorio in tema chiaro.
- **Accessibilità base:** `aria-label` sui pulsanti con sola icona (inclusi gli switch, con `aria-pressed`), `alt` descrittivi sulle immagini, `focus` visibile da tastiera, stati di caricamento, elenco vuoto ed errore.

## 5. Lavoro senza conflitti e strumenti di Claude
- **Prima di iniziare una sessione:** aggiorna il ramo di lavoro con `main` (`git fetch origin main` + `git merge origin/main`). Se il ramo è indietro, si aggiorna prima di scrivere codice.
- **Una sessione alla volta** sugli stessi file: si unisce la pull request su GitHub prima di aprire una nuova sessione.
- **Commit piccoli**, uno per ogni pezzo funzionante, con messaggio in italiano che dice cosa cambia.
- **Niente nuove librerie** senza spiegare perché servono.
- **A ogni step:** lint + build verdi.
- **Prima della consegna:** skill `controlli` tutta verde e agente `revisore` con verdetto APPROVATO.
- Strumenti in `.claude/`: `skills/controlli/` (controlli automatici) e `agents/revisore.md` (revisione). Le regole valgono solo per questo progetto (React + Vite): non copiare regole di altri progetti (Python, Angular, MySQL).

## 6. Architettura (cose che richiedono di leggere più file)
- **Nomi in italiano** per file, componenti, funzioni, variabili CSS e chiavi (`useTema`, `ruoloDaPin`, `--c-sfondo`, `--tocco-min`…): mantieni la convenzione.
- Lo stato della roadmap e i prossimi passi sono in fondo a `PROMPT.md`: aggiornalo quando chiudi uno step.
- **Tema e dislessia** si applicano in due punti da tenere allineati: lo script inline in `index.html` (prima del primo disegno, evita il lampo) e `src/hooks/usePreferenze.js` (`useTema(area)`, `useDislessia`). Chiavi: `erforno:tema` (gestionale e ordini), `erforno:tema-sito` (sito vetrina), `erforno:dislessia`. Se cambi chiavi o valori, cambiali in entrambi.
- **Token CSS** (`src/styles/tokens.css`): palette grezza (`--vino-*`, `--oro-*`, `--crema-*`, `--bruno-*`) → token semantici `--c-*` che i componenti devono usare; sovrascritture in `[data-tema='scuro']` e `.dyslexia-mode`. Colori degli stati comanda: `--c-inviata`, `--c-preparazione`, `--c-pronta`, `--c-servita` (+ `-bg`).
- **`src/data/menu.json`**: `categorie` (ognuna con il suo `reparto`: pizza/cucina/bar) e `piatti` con `codice` univoco (`PZ-01`, `BE-02`…), `prezzo`, `allergeni` (14 UE), `etichette`, `foto` (`/foto/<codice>.webp` in `public/foto/`) e `disponibile` (falso = esaurito, nascosto ai clienti). Il reparto decide su quale schermo arriva la comanda.
- **PIN:** `src/config/pin.js` (`RUOLI_STAFF`, `ruoloDaPin`, `ruoliSenzaPin`), letti da `import.meta.env.VITE_PIN_*`.
- `FINALE/` contiene il vecchio progetto e materiale di riferimento: non fa parte della build.
