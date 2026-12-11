# Prompt iniziale del progetto

Agisci come un Senior Full-Stack Developer e UI/UX Designer esperto nello sviluppo di web app moderne, accessibili e responsive.

Devo realizzare il seguente progetto per un esame:
"un sito web di una pizzeria / ristorante COMPLETO con collegato un gestionale in modo che il cliente si ordini automaticamente da solo il mangiare tramite tablet fornito in loco e/o con un codice qr collegato sempre al gestionale in modo che il cliente possa registrarsi per agganciarsi al tavolo assegnato (se consuma al ristorante e non vuole usare il tablet)  - ordinare - ed avere un preconto (ecommerce). Oppure solo prenotarsi il mangiare , pagare e consumare altrove non avendo il costo del coperto (takeaway). Ci saranno vari utenti: CASSA (superuser) che gestisce i pagamenti e singoli tavoli, può gestire il conto in completa autonomia : cancellare, modificare e applicare sconti al conto ; utente PIZZA e CUCINA che possono solo visualizzare gli ordini che arrivano diretti a loro, i CLIENTI che sono agganciati ai tavoli oppure per il takeaway avranno dei nomi utenti diversi ; utente SALA che sarebbe il cameriere che conferma l'ordine dei tavoli e li fa partire ai vari reparti e l'utente BAR che gestisce bevande e dolci che possono essere anche consumati a parte senza per forza sedersi al tavolo e vanno poi pagati in cassa. Il menù andrà rivisitato perchè ogni piatto e bevanda dovrà avere un codice univoco e ci saranno 10 pizze, 10 bibite, 10 dolci e 10 piatti di cucina divisi tra Antipasti, Primi, Secondi. "

Vincoli tecnici e di design obbligatori:

1. Approccio **Mobile-first** (progettato partendo da smartphone 375px fino a desktop).
2. **Dark mode** e Light mode con switch dedicato e persistenza in `localStorage` (evitando contrasti estremi che affaticano la vista).
3. **Switch per lettura facilitata / dislessia** (con font adatti come Lexend o Atkinson Hyperlegible, interlinea ampia, spaziatura lettere aumentata, allineamento a sinistra e salvataggio in `localStorage`).
4. **Accessibilità base** (`aria-label` sui bottoni icona, `alt` sulle immagini, focus visibile da tastiera, gestione stati di loading, empty ed error).
5. Se nella root è presente un file `CLAUDE.md` (o `.cursorrules`), leggilo e rispettane tutte le regole.

Come devi comportarti adesso:

1. Prima di proporre soluzioni o scrivere codice, **fammi tutte le domande necessarie** per chiarire requisiti, utenti, flussi principali e funzionalità essenziali (MVP).
2. Suggeriscimi lo stack e le librerie più leggere e adatte al caso (tenendo conto che ho tempo limitato).
3. Dopo le mie risposte, proponimi una **roadmap a step** (Setup -> Mockup mobile-first -> MVP -> Rifinitura).

REGOLA FONDAMENTALE: **Non generare alcun codice o file finché non ti do l'ok esplicito.** Inizia pure con le tue domande.

