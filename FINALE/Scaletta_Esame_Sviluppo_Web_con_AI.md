# Scaletta Operativa: Esame Sviluppo Web con AI

Usa questa checklist dall'inizio alla fine per progettare, sviluppare e consegnare la web app senza dimenticare nessun passaggio.

---

## Fase 1: Decisioni iniziali e Setup del progetto
Prima di far scrivere una riga di codice all'AI, prepara l'ambiente:

1. **Da zero o da template?**
   * Valuta il tempo a disposizione: se è poco, parti da un template o da un tuo progetto base già configurato; se hai tempo e vuoi controllo totale, parti da zero.
   * **Dove prendere spunto:** cerca riferimenti visivi e di layout su **Dribbble**, **Mobbin**, **Behance**, oppure sfoglia librerie di componenti pronti (es. **shadcn/ui**, **Tailwind UI**, **v0**) per avere chiaro lo stile prima di descriverlo.
2. **Struttura delle cartelle e Asset:**
   * Crea subito l'albero base (es. `src/`, `components/`, `assets/images/`, `assets/icons/`, `styles/`).
   * Raccogli e rinomina in modo pulito eventuali immagini, loghi o font nella cartella `assets/` prima di iniziare.
3. **File di contesto e configurazione (fondamentali):**
   * **`.gitignore`**: crealo subito per escludere `node_modules/`, `.env`, file di build e file di sistema.
   * **`CLAUDE.md` (o `.cursorrules` / file istruzioni):** inserisci le regole fisse del progetto: stack scelto, convenzioni di stile, struttura cartelle, divieti e **vincoli trasversali** (approccio **mobile-first**, **dark mode**, **switch lettura facilitata/dislessia**).
   * **`PROMPT.md` (o `SPEC.md`):** tieni un file Markdown con il prompt principale, i requisiti dell'esame e le decisioni prese, così puoi ricopiarlo o aggiornare l'AI se perde il filo.

---

## Fase 2: Metaprompting e Prompt "su misura"
Non chiedere subito il sito. Usa l'AI per progettare insieme a te:

1. **Metaprompting (opzionale ma utile):** se la traccia d'esame è vaga, chiedi prima all'AI: *"Aiutami a scrivere il prompt perfetto per realizzare [obiettivo dell'esame] tenendo conto di [vincoli]"*.
2. **Il Prompt di partenza (con blocco di sicurezza):**
   Invia un prompt strutturato che contenga questi 6 elementi:
   * **Ruolo (Skill):** *"Agisci come un Senior Full-Stack Developer e UI/UX Designer esperto in [framework]."*
   * **Contesto e Obiettivo:** cosa deve fare la web app e per chi.
   * **Stack e Librerie:** indica il framework (es. React, Next.js, Vue) o chiedi di proporti le librerie più adatte (es. Tailwind CSS, Lucide Icons, Framer Motion, Chart.js).
   * **Requisiti UI/UX e Accessibilità:**
     * **Mobile-first:** progetta partendo dallo schermo smartphone (375px) per poi adattare tablet e desktop.
     * **Dark Mode:** prevedi uno switch dedicato (evitando nero puro `#000` e bianco puro `#fff` per non affaticare la vista) con salvataggio in `localStorage`.
     * **Switch Lettura Facilitata / Dislessia:** prevedi un toggle dedicato (es. classe `.dyslexia-mode`) salvato in `localStorage` che attivi:
       * Font ad alta leggibilità (es. `Lexend`, `Atkinson Hyperlegible` o `OpenDyslexic` da Google Fonts).
       * Interlinea aumentata (`line-height: 1.7`–`1.8`) e spaziatura tra lettere (`letter-spacing: 0.05em`).
       * Allineamento a sinistra (mai giustificato) e sfondo crema/avorio tenue in light mode (es. `#FAF8F5`) per ridurre l'abbagliamento.
   * **Comportamento attivo:** *"Prima di proporre soluzioni, fammi tutte le domande necessarie per chiarire i requisiti."*
   * **Regola di blocco:** ***"Non generare alcun codice o file finché non ti do l'ok esplicito."***

---

## Fase 3: Roadmap e Validazione tecnica
Una volta che l'AI ti ha fatto le domande e tu hai risposto:

1. **Conferma Librerie e Framework:** verifica che le librerie proposte siano leggere, aggiornate e adatte al tempo dell'esame (niente dipendenze inutili che rischiano di rompersi).
2. **Generazione della Roadmap:** chiedi all'AI di dividere il lavoro in step chiari e sequenziali (es. Step 1: Setup, token colori light/dark e font; Step 2: Layout mobile-first; Step 3: Logica core e dati; Step 4: Rifinitura).
3. **Sblocca la generazione:** solo quando la roadmap ti convince, dai il via libera al primo step.

---

## Fase 4: Sviluppo (Mockup -> MVP -> Rifinitura)
Procedi per livelli, facendo un **commit Git dopo ogni step funzionante** per poter tornare indietro rapidamente in caso di bug:

1. **Mockup / Prototipo visivo (Mobile-first):**
   * Fai generare prima la struttura HTML/CSS o i componenti UI principali con dati finti (mock data), partendo dal layout mobile.
   * Verifica subito i due switch (**Dark Mode** e **Modalità Dislessia**) e la loro persistenza al ricaricamento della pagina.
2. **MVP (Minimum Viable Product):**
   * Implementa le funzionalità essenziali richieste dalla traccia d'esame.
   * Gestisci sempre i tre stati dell'interfaccia: **Loading** (caricamento/skeleton), **Empty** (nessun risultato trovato) ed **Error** (messaggio chiaro se qualcosa fallisce).
   * Testa ogni singola funzione appena viene scritta.
3. **Rifinitura, Accessibilità (a11y) e Controllo finale:**
   * **Accessibilità base:** verifica `aria-label` sui bottoni con sole icone (inclusi gli switch), `alt` sulle immagini e `focus` visibile per la navigazione da tastiera (`Tab`).
   * **Controllo tecnico:** verifica la responsività da DevTools, l'assenza di errori rossi in console e che nessuna chiave API sia esposta nel codice (usa `.env`).
   * **Documentazione:** fai generare un `README.md` essenziale con descrizione dell'app, stack usato e comandi per avviarla (`npm install`, `npm run dev`).