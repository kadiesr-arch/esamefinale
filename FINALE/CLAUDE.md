# CLAUDE.md — Gestionale Pizzeria

## 1. Regola di comportamento e blocco
- Prima di proporre codice o creare file su un nuovo modulo o funzionalità, fai sempre le domande necessarie per chiarire i requisiti (flussi, ruoli, stati, dati).
- Non generare alcun codice o file finché non ricevi un'istruzione esplicita di sblocco o approvazione (es. "procedi con lo step 1").
- Procedi per step incrementali (Setup e token -> Layout mobile-first -> Logica core e dati mock -> Stati e rifinitura).

## 2. Contesto e dominio
- Applicazione web per la gestione operativa di una pizzeria (ordini, comande/stato preparazione, menu/impasti/ingredienti, tavoli o asporto/delivery, riepilogo giornaliero).
- L'interfaccia deve essere rapida da leggere in sala o al banco durante il servizio, senza fronzoli che rallentino la consultazione.

## 3. Stack e struttura del progetto
- Mantieni lo stack concordato e leggero, evitando dipendenze non necessarie.
- Organizza il codice in cartelle chiare (es. `src/components/`, `src/pages/` o `src/views/`, `src/hooks/`, `src/data/`, `src/styles/`).
- Non inserire dati sensibili o chiavi API nel codice; usa variabili d'ambiente in `.env` (escluso da `.gitignore`).

## 4. Vincoli UI/UX e accessibilità
- **Mobile-first:** progetta partendo da schermi piccoli (es. 375px) fino a tablet e desktop; i controlli principali (stato comande, filtri, azioni rapide) devono essere raggiungibili facilmente con il pollice e avere aree cliccabili comode.
- **Dark mode:** supporta tema chiaro e tema scuro tramite variabili CSS o classi dedicate, con persistenza in `localStorage`. Evita bianco puro e nero puro dove affaticano la vista; verifica contrasto e leggibilità di testi, badge di stato e icone in entrambi i temi.
- **Switch lettura facilitata / dislessia:** implementa un toggle accessibile (es. nell'header) che attiva una classe globale (es. `.dyslexia-mode`) salvata in `localStorage` e applica:
  - Font adatti alla leggibilità/dislessia (es. `Lexend`, `Atkinson Hyperlegible` o `OpenDyslexic`).
  - Interlinea e spaziatura lettere/parole più ampie, con testi allineati a sinistra (mai giustificati).
- **Accessibilità base:** usa `aria-label` sui pulsanti con sola icona (inclusi gli switch), `alt` descrittivi sulle immagini, stati di `focus` visibili da tastiera e gestisci gli stati di caricamento, elenco vuoto ed errore.
