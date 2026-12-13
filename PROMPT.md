# Er Forno — prompt, requisiti e decisioni

## Traccia d'esame (prompt iniziale)

Un sito web di una pizzeria / ristorante COMPLETO con collegato un gestionale, in modo che il cliente ordini da solo
tramite tablet fornito in loco e/o con un codice QR collegato al gestionale: il cliente si registra per agganciarsi al
tavolo assegnato (se consuma al ristorante e non vuole usare il tablet), ordina e ha un preconto (e-commerce). Oppure
ordina, paga e consuma altrove senza coperto (asporto).

Utenti: **CASSA** (superuser: pagamenti e tavoli, può cancellare, modificare e scontare il conto), **PIZZA** e
**CUCINA** (vedono solo i propri ordini), **CLIENTI** (agganciati ai tavoli o con nome per l'asporto), **SALA**
(conferma gli ordini dei tavoli e li manda ai reparti), **BAR** (bevande e dolci, anche al banco, pagati in cassa).

Menu con codice univoco: 10 pizze, 10 bevande, 10 dolci, 10 piatti di cucina (antipasti, primi, secondi).

Vincoli: mobile-first, dark mode con persistenza, switch lettura facilitata/dislessia, accessibilità base, rispetto di `CLAUDE.md`.

## Decisioni prese (11 dicembre 2026)

**Tempi e stack**
- Consegna: lunedì 14 dicembre 2026. Prima in locale, poi online (Netlify o Vercel).
- React + Vite, solo frontend con dati nel browser sincronizzati tra schede. Supabase come passo successivo se avanza tempo.

**Accesso**
- Personale: PIN di 4 cifre per ruolo, da variabili d'ambiente (limite dichiarato: senza server i PIN sono leggibili nel JS).
- Cliente al tavolo: QR fisso del tavolo + codice di 4 cifre comunicato dalla Sala all'apertura; chiede solo il nome.
- Cliente asporto: nome, telefono, email.

**Flussi**
- Un'unica schermata d'ordine "stile tablet sushi" per tablet, QR e asporto (si adatta al contesto). Più giri d'ordine al tavolo.
- Tavolo: cliente ordina → Sala conferma → reparti. Asporto: il cliente sceglie se pagare online (simulato, va subito ai reparti) o al ritiro.
- Reparti: Pizzeria = pizze; Cucina = antipasti, primi, secondi; Bar = bevande e dolci.
- Stati comanda: Inviata → In preparazione → Pronta → Servita.
- Banco bar: il Bar apre un "conto banco", la Cassa incassa.

**Funzioni per ruolo**
- Cliente: note sul piatto, scheda piatto con allergeni ed etichette (vegetariano, piccante…), filtri, chiama cameriere, chiedi il conto, "I miei ordini" con lo stato di ogni giro, preconto, lingua IT/EN, stato asporto con orario di ritiro.
- Sala: **mappa tavoli a forma di pizza** (impasto senza condimento = libero, pizza condita = occupato) con anello colorato per lo stato (da confermare, piatti pronti, chiede il conto); apri tavolo con coperti e codice; avvisi di chiamate e piatti pronti.
- Reparti: comande a colonne per stato, avviso sonoro per nuova comanda, segna piatto esaurito (sparisce dal menu clienti).
- Cassa: sconto in € o %, omaggio, annulla riga, divisione alla romana, contanti/carta con resto, report e chiusura giornata.

**Sito vetrina**: Home, Menu, Chi siamo, Galleria, Contatti, Prenota + ordine d'asporto dalla stessa schermata d'ordine.

**Stile**
- Layout: categorie a sinistra con icone a linea sottile, piatti a destra in schede con foto a tutta larghezza, in alto logo + ruolo + opzioni, in basso barra azioni (Filtra, Cameriere, I miei ordini, Lingua, Tavolo, Preconto, Ordine). Su telefono le categorie diventano una fila scorrevole.
- Niente tovaglia a quadri: sfondo crema tinta unita. Rosso vino, oro, crema. Playfair Display per i titoli.
- Tema scuro: **grigio antracite** neutro (sfondo `#1C1C1E`, schede `#262628`), non più bruno; rosso vino e oro restano come accenti.
- Login del personale e accesso al tavolo: foto del **Colosseo al tramonto** (Pexels 38963109, licenza Pexels, già sfocata in `src/assets/sfondi/colosseo-tramonto.webp`, 22 KB) sotto un velo rosso vino; al centro scheda crema con doppio filo oro, logo medaglione, "Benvenuto", titolo e filetto oro (`SchermataBenvenuto`). Sfondo del menu: resta tinta unita.
- Foto: una per ogni piatto, prese da Unsplash/Pexels (e/o fornite) e uniformate con stesso taglio e filtro caldo.
- Logo: il medaglione (ottimizzato + variante con bordo oro per il tema scuro). Favicon: corona grande dal 32px in su, versione disegnata a mano a 16px.

**Menu**: aggiunta Acqua frizzante 75cl € 2,50 (BE-02), bevande rinumerate BE-01…BE-10. Dati in `src/data/menu.json`
con reparto, allergeni (14 allergeni UE) ed etichette. **Gli allergeni sono stime da verificare con la cucina.**

## Roadmap

1. **Setup** — progetto, `.env`, token colori/font, switch tema e dislessia, menu JSON, favicon e logo. ✅
2. **Mockup mobile-first** — struttura comune e schermata d'ordine ✅ · login PIN ✅ · sito vetrina ✅
3. **Logica e dati** (pezzo 1 ✅ · pezzo 2 ✅ · pezzo 3 ✅) — archivio sincronizzato, flussi ordine, reparti, mappa tavoli, asporto, cassa, report.
4. **Rifinitura** — stati loading/empty/error, accessibilità, inglese, README, deploy; pulizia di `FINALE/` solo su conferma.

## Stato attuale e prossimi passi (per riprendere in una nuova chat)

- **Fatto:** Step 1 (setup) e **Step 2 · pezzo 1**: struttura comune e schermata d'ordine con dati finti.
  - Indirizzi: `/` (home provvisoria con i link di prova), `/tablet/:numero` (tablet fisso, si ordina subito),
    `/tavolo/:numero` (QR: codice di 4 cifre + nome; nel mockup va bene qualsiasi codice), `/asporto`. Tavoli da 1 a 20; altrimenti pagina "non trovata".
  - Componenti comuni in `src/components/`: Intestazione (disco "ER" + sottotitolo + interruttori), BarraCategorie
    (fila scorrevole su telefono, colonna da 768px), SchedaPiatto, FotoPiatto, BarraAzioni, Pannello (`<dialog>`), Quantita, MessaggioStato, Avviso.
  - Schermata d'ordine in `src/pages/ordine/`: scheda piatto con allergeni e note, filtri (dieta, escludi, senza allergeni),
    carrello, "I miei ordini" con lo stato dei giri, preconto con coperto, lingua (inglese "in arrivo").
    Stati gestiti: caricamento (scheletro), vuoto (nessun piatto coi filtri, ordine vuoto), errore (menu non caricato, con Riprova).
  - Dati: il menu si legge solo da `src/data/menu.js`; i dati finti del mockup sono in `src/data/demo.js`.
    Il carrello e gli ordini inviati vivono solo nella pagina (ricaricando si perdono): nello Step 3 passano all'archivio sincronizzato.
- **Fatto anche Step 2 · pezzo 2**: accesso del personale.
  - `/staff`: tastierino del PIN (anche da tastiera del computer); alla 4ª cifra controlla da solo.
    PIN sbagliato → pallini che "scuotono" e tentativi rimasti; dopo 5 errori il tastierino si blocca per 30 secondi.
    Se nel `.env` manca qualche PIN compare un avviso.
  - `/staff/:ruolo` (cassa, sala, pizza, cucina, bar): nello Step 3 · pezzo 1 Sala e reparti sono diventati veri; la Cassa è ancora segnaposto.
    Senza PIN si torna a `/staff`; ogni ruolo apre solo la sua pagina, la **Cassa (superuser)** le apre tutte con le schede in alto.
  - Sessione in `sessionStorage` (`erforno:staff`): resta ricaricando, finisce chiudendo la scheda o con "Esci".
  - Codice: `src/data/accesso.js` (unico punto da cambiare con Supabase), `src/context/SessioneStaff.jsx`,
    `src/hooks/useSessioneStaff.js`, `src/components/Tastierino.jsx`, `src/pages/staff/`.
- **Fatto anche Step 2 · pezzo 3: il sito vetrina** (stessa app del gestionale, caricato a pezzi con `React.lazy`).
  - Pagine in `src/pages/sito/` con `LayoutSito` (intestazione con menu ☰ su telefono + `FooterSito`):
    `/` Home (foto grande, aperto ora, Ordina d'asporto / Prenota, come vuoi mangiare, specialità, chi siamo, galleria, orari),
    `/menu` (libro 3D da sfogliare oppure elenco), `/chi-siamo`, `/galleria` (43 foto, filtri, foto grande con ← →),
    `/contatti` (orari con oggi evidenziato, aperto ora, indirizzo, telefono, email, link Google Maps, come arrivare),
    `/prenota` (giorno, persone, orari prenotabili secondo gli orari del locale, nome, telefono, email, note; conferma simulata con codice).
  - **Dati del locale di fantasia** in `src/data/locale.json` (indirizzo, telefono, email, orari, piatti in evidenza): l'utente li può
    cambiare lì. Calcoli degli orari in `src/utils/orari.js`. Footer con nota "locale di fantasia" e foto AI/Pexels.
  - Foto del locale (Pexels) in `public/sito/`: `home-forno` (Pexels 905847, **provvisoria**: l'utente la migliora con Nano Banana),
    `chi-siamo-pizzaiolo` (Pexels 6605184), `sala` (Pexels 19965093), ognuna con versione `-piccola` per il telefono.
  - Il personale entra dal link "Area personale" nel footer.
  - **Stile del sito diverso dal gestionale (deciso l'11/12):** "elegante scuro" (bruno-vino quasi nero, oro, crema), ispirato
    a pizzium.com (pizza enorme in apertura, pulsanti grandi impilati, sezioni divise foto|testo, mosaico di foto, footer a fascia
    colorata con logo grande al centro). Il sito ha un **tema suo** (`erforno:tema-sito`; all'inizio segue il tema del dispositivo, dal 12/12), separato da quello
    del gestionale (`erforno:tema`): `useTema('sito')` e `<InterruttoriAccessibilita area="sito" />`.
  - **Intestazione del sito:** logo al centro e voci ai lati (da 1100 px), trasparente sopra la foto della Home e piena scorrendo;
    su telefono ☰ apre un menu a tutto schermo (`<dialog>`).
  - **Animazioni:** comparsa allo scorrimento (`Rivela` + `useRivela`), foto della Home che si muove (`useParallasse`) con zoom lento,
    nastro di parole che scorre, testi dell'apertura in sequenza. Tutte spente con "riduci movimento".
  - **Menu da sfogliare in 3D** (`MenuLibro.jsx`, libreria **`page-flip`** MIT, ~12 KB compressi, caricata solo nella pagina Menu):
    copertina vino e oro, indice, per ogni categoria una pagina con foto grande + pagine con i piatti (miniatura, puntini, prezzo);
    18 pagine, capitoli, frecce e tasti ← →. C'è anche la vista **Elenco** (accessibile; scelta in automatico con "riduci movimento").
- **Step 3 · ordine dei pezzi (deciso con l'utente):** 1) archivio + Sala conferma + reparti ✅ · 2) mappa tavoli a pizza (apri tavolo con coperti e codice veri) ✅ ·
  3) asporto (nome, telefono, pagamento) e banco bar ✅ · 4) Cassa e report ✅ (12/12). Poi: prenotazioni del sito alla Sala (elenco del giorno, "arrivati")
  e forse la pagina "Demo per l'esame" nel footer (costa poco: chiedere conferma alla fine del pezzo 4).
- **Fatto Step 3 · pezzo 1: ordini veri tra le schede.**
  - Archivio condiviso in `src/data/archivio.js` (`localStorage`, chiave `erforno:archivio`, sincronizzato tra le schede con l'evento
    `storage`; hook `useArchivio`). Regole in `src/data/ordini.js`: giri d'ordine, comande per reparto, chiamate, piatti esauriti.
    Dati solo della scheda (nome del cliente QR, carrello, chi ordina d'asporto) in `src/data/sessione.js` (`sessionStorage`).
  - Tavolo: il cliente invia un giro → "Da confermare" → la **Sala** conferma (o annulla, con seconda conferma) → una comanda per reparto.
    Asporto: va subito ai reparti. "I miei ordini" e il preconto leggono i giri veri del tavolo, con lo stato aggiornato da solo.
  - Cameriere e "Chiedi il conto" arrivano alla Sala come chiamate (niente doppioni) e si chiudono con "Fatto".
  - **Reparti** (`PaginaReparto`): colonne Nuove → In preparazione → Pronte; pulsante "Attiva suono" (din-don creato dal browser);
    "Piatti esauriti": il piatto sparisce subito dal menu dei clienti. La Sala porta i piatti pronti ("Servito" / "Consegnato").
- **Fatto Step 3 · pezzo 2: mappa dei tavoli a pizza** (`src/pages/staff/MappaTavoli.jsx`, in cima alla pagina Sala).
  - Griglia di 20 pizze (3 colonne su telefono, 5 da 600 px): impasto = libero, pizza condita = occupato; anello colorato
    + scritta per lo stato (in ordine di urgenza: chiede il conto → da confermare → piatti pronti).
  - Pizze: **foto realistiche** fatte con Nano Banana dall'utente (impasto vuoto e Margherita ordinata), ritagliate a cerchio
    con fondo trasparente, 256×256 WebP: `public/icone/tavolo-libero.webp` e `tavolo-occupato.webp` (`ICONE_TAVOLO` in `src/config/icone.js`).
    Ferme; ruotano appena al passaggio del mouse (spento con "riduci movimento"). Numero grande in un bollino vino sul bordo.
  - **Suono in Sala** (pulsante "Suono avvisi", stesso din-don dei reparti): suona per nuova chiamata, ordine da confermare o piatto pronto.
  - Lint e build provati l'11/12: tutto verde.
  - Tocco sul tavolo libero → coperti (1–20) → "Apri": nasce un **codice di 4 cifre a caso** (diverso da quelli già in uso).
    Tavolo aperto → codice grande, ora di apertura, ordini, coperti modificabili, "Libera il tavolo" (con seconda conferma).
  - **Liberare** chiude i giri del tavolo (`chiuso: true`) e le sue chiamate; le comande già ai reparti restano.
    Nel pezzo 4 lo farà la Cassa quando incassa.
  - Dati in `src/data/tavoli.js` (archivio, campo `tavoli`: `{ id, coperti, codice, aperto }`). `demo.js` eliminato.
    Ogni giro al tavolo salva l'`apertura` (id) a cui appartiene.
  - **Tavolo non aperto:** il tablet mostra il menu con un avviso ma non fa ordinare né aprire il preconto (il cameriere si può chiamare);
    il QR mostra "Il tavolo non è ancora aperto" con il link al menu del sito. Il QR accetta solo il codice vero;
    se la Sala libera e riapre il tavolo, chi era agganciato deve rimettere il codice nuovo.
  - Cassa ancora segnaposto (pezzo 4).
- **Fatto Step 3 · pezzo 3: asporto e banco bar** (11/12).
  - **Asporto:** "Conferma l'ordine" apre il modulo `PannelloAsporto`: nome e telefono obbligatori, email facoltativa,
    orario di ritiro ogni 15 min (almeno 20 min da adesso, negli orari di `locale.json`; se oggi è finito propone il primo giorno aperto,
    `orariRitiro` in `src/utils/orari.js`), pagamento **al ritiro** oppure **online simulato** (finta carta, nessun dato salvato).
  - Il giro d'asporto ha il campo `asporto: { numero 'A-001' (riparte ogni giorno), telefono, email, ritiro, pagamento, pagato }`;
    le comande copiano `numero`, `ritiro`, `pagato` e le schede dei reparti/Sala mostrano "Ritiro 20:00 · Pagato / Da pagare".
  - Dopo l'invio: pagina **`/asporto/ordine/:id`** (`StatoAsporto.jsx`) con numero, orario, indirizzo e passi
    Ricevuto → In preparazione → Pronto da ritirare → Ritirato, aggiornati da soli. Da "I miei ordini" c'è il link alla pagina.
  - **Banco bar** (`src/data/banco.js`, campo `banco` dell'archivio; `ContiBanco.jsx` in cima alla pagina Bar):
    "+ Conto banco" con nome facoltativo → bevande e dolci con + / − → "Chiudi e manda alla Cassa" (stato `da-incassare`, si può riaprire).
    Stati: `aperto` → `da-incassare` → `pagato` (lo fa la Cassa nel pezzo 4).
  - Corretto `Pannello.jsx`: passando da una finestra all'altra (carrello → modulo) la nuova non si richiude più.
- **Fatto Step 3 · pezzo 4: Cassa e report** (12/12). `src/data/cassa.js` + `src/pages/staff/PaginaCassa.jsx`.
  - Un solo elenco di conti da incassare: tavoli (giri confermati + coperti × coperto), asporto non pagato, banco chiuso dal Bar.
  - Incasso con **contanti** (calcolo del resto) o **carta**; il tavolo si libera da solo, l'asporto risulta pagato, il banco `pagato`.
  - Ogni incasso resta in `incassi` nell'archivio; **report di oggi**: incasso, conti, contanti/carta, per tipo, 5 piatti più venduti.
  - Non fatti (scelta: semplice): sconti, omaggi, divisione alla romana. Prossimo: Step 4 (pubblicazione) ✅ preparato il 12/12. La pagina "Demo per l'esame" nel footer è solo opzionale, da fare come ultima cosa a fine progetto.
- **Fatto Step 3 · pezzo 5: prenotazioni alla Sala** (12/12). `src/data/prenotazioni.js` + `PrenotazioniSala.jsx` (in cima alle sezioni della Sala).
  - `/prenota` ora salva la prenotazione nell'archivio (`prenotazioni`, stati `attesa` → `arrivata` | `annullata`, codice `P-1234`).
  - La Sala vede **solo oggi**, per orario. "Arrivati": sceglie un tavolo libero e **lo apre da solo** con i coperti = persone. "Non venuti": la toglie.
- **Step 5 · migliorie (12/12), piano:** 1 avviso non confermati ✅ · 2 sconti/omaggi/annulli ✅ · 3 alla romana ✅ · 4 report più giorni + grafico + chiusura ✅ · 5 tavolo prenotato in anticipo ✅ · 6 controllo posti ✅. **Step 5 chiuso.** Poi **Step 6: Supabase** (l'utente non ha ancora l'account: guidarla).
  - Pezzo 1 fatto: se un tavolo ha giri non confermati, la Cassa al primo clic mostra un avviso ("Torna indietro" / "Incassa lo stesso"); all'incasso quei giri si chiudono.
  - Pezzo 2 fatto: nel conto, per ogni riga "Offri 1" (resta a 0 €, conta nei venduti), "Annulla 1" (tolto) e "Ripristina"; sconto in € o %. Salvati nell'incasso (`sconto`, `omaggi`, `annulli`) e sommati nel report di oggi (`applicaModifiche` in `cassa.js`).
  - Pezzo 3 fatto: alla romana (1–20 persone), ogni quota in contanti o carta, l'ultima paga il resto; un solo incasso con `pagamenti`, il report somma ogni quota nel suo metodo. Dopo la prima quota il conto è bloccato e non si apre un altro conto finché non è finito. Limiti: le quote a metà si perdono ricaricando la pagina; nessun avviso se il totale cambia a metà.
  - Pezzo 4 fatto: report Oggi / 7 / 30 giorni (`reportPeriodo`), grafico a barre dell'incasso per ora (con tabella), "Chiudi la giornata" salva una copia fissa in `chiusure` (solo senza conti aperti; "Chiudi di nuovo" se arrivano incassi dopo).
  - Pezzo 5 fatto: nelle prenotazioni di oggi "Assegna / Cambia tavolo" e "Togli" (`assegnaTavolo`, `tavoliPrenotati`); sulla mappa il tavolo libero mostra "Prenotato 20:30" e il pannello avvisa; un tavolo riservato non si propone ad altre prenotazioni; "Arrivati" apre subito il tavolo assegnato se libero.
  - Pezzo 6 fatto: `/prenota` disattiva gli orari pieni (scritta "pieno"): `postiLiberi` somma le persone delle prenotazioni non annullate dello stesso giorno entro `durataTavoloMinuti` (120) e le confronta con `postiPrenotabili` (60), in `locale.json`. Ricontrollo anche al salvataggio.
- **Per la versione complessa (rimandato di proposito, 12/12):**
  - **Cassa:** sconti in € o %, omaggi e annulli; divisione alla romana; avviso "ci sono ordini non confermati" prima di incassare un tavolo
    (oggi i giri non confermati si chiudono senza avviso); report di più giorni e grafico per ora; chiusura di fine giornata.
  - **Prenotazioni:** scegliere il giorno (oggi: solo oggi); aggiungere a mano una prenotazione presa al telefono; assegnare il tavolo in anticipo
    (tavolo "prenotato" sulla mappa); SMS/email di conferma; controllo posti disponibili (oggi si può prenotare senza limiti).
  - **Dati:** passare da `localStorage` a Supabase (due schede scrivendo insieme possono perdere una modifica).
  - **Demo per l'esame:** pagina nel footer con i link a tablet e QR del tavolo 5 (opzionale, per ultima).
- **Nota:** un'altra sessione aveva scritto un piano diverso per il sito (solo "chiama per prenotare", pagina `/demo`, menu come
  quello d'ordine). L'utente ha scelto il piano di questa sessione (11/12); quello è superato.
  Quella sessione aveva anche realizzato il suo sito (stile crema): l'utente ha visto le anteprime affiancate e ha confermato
  **la vetrina scura** (11/12). Il sito crema resta solo nella cronologia Git (commit `d04aaa9`, ramo `claude/fervent-carson-yldsvt`).
- **Gestionale e sito sono già collegati:** "Ordina" / "Ordina d'asporto" porta a `/asporto`; nel footer c'è "Area personale" (`/staff`).
  `/tablet/:numero` e `/tavolo/:numero` si raggiungono solo dal tablet o dal QR (nessun link dal sito, è corretto così).
  Gli ordini arrivano già a Sala e reparti (Step 3 · pezzo 1); la Cassa arriva nel pezzo 4.
- **Da decidere (domanda aperta):** aggiungere nel footer una piccola pagina "Demo per l'esame" con i link al tablet e al QR del
  tavolo 5, utile durante la presentazione? Chiedere all'utente all'inizio dello Step 3.
- **Strumenti di Claude (in `.claude/`):** skill `controlli` ("lancia i controlli", prima di ogni commit) e agente `revisore`
  (fine step, non modifica). Regole anti-conflitto nella sezione 5 di `CLAUDE.md`: partire da `main` aggiornato, una sessione alla volta.
- **Foto dei piatti:** generate con l'AI in un'altra chat (all'esame va dichiarato; c'è già la dicitura nel `Footer`).
  - **Fatte tutte (40):** pizze `PZ-01…PZ-10`, antipasti `AN-01…AN-03`, primi `PR-01…PR-04`, secondi `SE-01…SE-03`, dolci `DO-01…DO-10`, bevande `BE-01…BE-10`, in `public/foto/` (WebP 1008×756) e collegate in `menu.json` (`"foto": "/foto/PZ-01.webp"`).
  - **Metodo:** una foto base Pexels per categoria (pizze: 31708263, trasformata in pizza romana; primi: 17499766), poi Nano Banana (Gemini) cambia solo il condimento mantenendo inquadratura, luce e piatto.
  - **Basi:** antipasti e secondi usano la stessa foto base dei primi; i dolci una variante con piatto vuoto, tazzina e chicchi di caffè sullo sfondo; le bevande un bancone bar moderno in marmo chiaro, inquadratura ravvicinata, con etichetta "Er Forno" (logo + nome) su ogni bottiglia e sulla tazzina del caffè. Foto delle bevande ritagliate strette sulla bevanda.
  - **Menu:** BE-03 rinominata "Cola 33cl" e BE-06 "Gassosa al limone 33cl" (niente marchi di altri, come nelle foto).
- **Foto piccole:** per ogni foto c'è una copia da 480 px in `public/foto/480/` (circa 20 KB), usata dal browser sul telefono e nelle schede del menu.
  Dopo aver aggiunto o cambiato una foto: `python3 scripts/foto-piccole.py`.
- **Prezzi, totali e tastierino del PIN** in Lato (numeri tutti alti); Playfair resta per titoli e nomi dei piatti. Pulsante lingua con la sigla "IT".
- **Icone delle categorie: fatte.** Illustrazioni create dall'utente con Nano Banana (un unico foglio con 6 icone),
  ritagliate a cerchio con fondo trasparente, 256×256 WebP in `public/icone/` (`pizze`, `antipasti`, `primi`, `secondi`,
  `dolci`, `bevande`) e collegate in `menu.json` con il campo `"icona"`. Senza quel campo si torna all'icona a linea.
- **Icone dei ruoli: fatte.** 5 illustrazioni (Nano Banana) ritagliate come quelle delle categorie: `public/icone/ruolo-cassa|sala|pizza|cucina|bar.webp`,
  collegate in `src/config/pin.js` (campo `icona`). Si vedono nel titolo della pagina del ruolo, accanto al ruolo nell'intestazione e nelle schede della Cassa.
- **Icone dei tipi di ordine: fatte.** Tavolo, Asporto, Banco (`public/icone/ordine-*.webp`, elenco in `src/config/icone.js` → `ICONE_ORDINE`).
  Oggi nell'intestazione della schermata d'ordine e nel riquadro del tavolo in basso; nello Step 3 servono nei conti della Cassa e del Bar.
- **Intestazione:** accanto al logo c'è un riquadro grande con icona + "Tavolo 5" (sotto il nome del cliente o i coperti),
  "Asporto" oppure il ruolo del personale (prop `contesto` di `Intestazione`). Su telefono sparisce la scritta "Er Forno"
  (resta il disco ER); sotto i 360 px resta solo il riquadro.
- **Logo piccolo dell'intestazione:** disco rosso vino con bordo crema, filo oro, "ER" crema in Playfair e nastrino tricolore
  (`src/components/Marchio.jsx`, SVG dentro la pagina). Sostituisce il vecchio `marchio.svg` con l'alloro, poco leggibile a 40 px
  (l'originale resta nella cronologia Git, in `FINALE/`). Logo grande (medaglione) e favicon invariati.
- **Allergeni** in `menu.json`: stime da verificare.
- **Step 4 preparato (12/12):** `public/_redirects` (regola indirizzi), `netlify.toml` (build) e guida Netlify in `ISTRUZIONI-PIN.md`. Controlli tutti verdi. Resta all'utente: collegare il repository a Netlify, inserire i 5 PIN come variabili e provare `/tavolo/5` online da telefono.
- **Online (Step 4 fatto, 12/12):** il sito è pubblicato su Netlify: **https://esamefinale.netlify.app** (si aggiorna da solo a ogni merge su `main`).
  Provati online: `/tavolo/5` anche ricaricando e l'ingresso in `/staff` con il PIN (i 5 PIN sono variabili d'ambiente su Netlify, non nel repository).
  Se si cambiano i PIN: Netlify → Environment variables, poi *Deploys → Clear cache and deploy site*.
  **Non ancora provato online:** il giro completo (Sala apre tavolo → ordine → reparti → Cassa). Va fatto nello stesso browser (dati in `localStorage`).
- **Pubblicazione (Step 4):** l'app usa indirizzi come `/tavolo/5`, quindi su Netlify/Vercel serve la regola che rimanda
  ogni indirizzo a `index.html` (file `_redirects` o `vercel.json`).
- **Colori:** tutti i colori stanno in `src/styles/tokens.css` (palette `--sito-*` per la vetrina, `--carta-*` per il menu da sfogliare); nei `.css` dei componenti si usano solo variabili (11/12).
- **Tema scuro unico (11/12):** gestionale e ordini usano gli stessi colori scuri della vetrina (bruno-vino, oro, crema); i colori degli stati delle comande restano blu/giallo/verde/grigio.
- La cartella `FINALE/` è stata **eliminata il 12/12** su conferma dell'utente (dopo la prova completa online). Il vecchio materiale resta nella cronologia Git.
- **Step 6 · Supabase (12/12):** progetto Supabase dell'utente collegato. `src/data/supabase.js` (libreria `@supabase/supabase-js`) salva l'intero archivio in **una riga** (`id = 1`, colonna `dati` jsonb) della tabella `archivio` e riceve i cambiamenti in tempo reale; `archivio.js` tiene il `localStorage` come copia locale. Senza `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (in `.env` e su Netlify) il sito funziona come prima. Script tabella e permessi: `supabase/archivio.sql`.
  - Provati da qui lettura e salvataggio ✅; tempo reale provato online con due dispositivi ✅ (variabili Netlify: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, non segrete; dopo il deploy servono alcuni minuti). **Step 6 chiuso.**.
  - Limite: ogni salvataggio sostituisce tutta la riga, quindi se due dispositivi salvano nello stesso istante vince l'ultimo.
  - Limite: chiunque abbia l'indirizzo del sito può leggere e scrivere (dati di fantasia, va bene per l'esame).
  - **Prossimo:** pagina **Menu** nel gestionale per il titolare (prezzi, nomi, disponibilità; salvati su Supabase). Fare prima le domande.
- **Foto base salvate (12/12)** in `materiali/basi/` (fuori da `public/`, non pubblicate) con istruzioni in `LEGGIMI.md`.
- **Pagina Menu per il titolare: non si fa** (scelta dell'utente, 12/12). Sviluppo futuro: modifica di prezzi, nomi, disponibilità e piatti dal gestionale, salvati su Supabase.
- **Sito vetrina, ritocchi del 13/12** (PR #41, online):
  - **Video di apertura** nuovo (generato con l'AI, senza audio, circa 1 MB): `public/sito/home-forno.webm|.mp4` + immagine d'attesa `home-forno-inizio.webp`. Velo sopra il video più chiaro (centro 15%, bordi 55%) e ombra sui testi (titolo in bruno, non nero) in `Home.css`.
  - **Sfondo di tutte le pagine del sito** (`Sito.css`): luce calda (oro in alto a destra, vino in basso a sinistra) sopra la foto del forno `forno-pala` quasi coperta (velo 88%). Foto piccola sul telefono, grande da 768 px; sfondo fermo solo da 768 px in su; con la lettura facilitata fondo uniforme.
  - **Pagina Menu:** tolta la foto della testata (era la stessa dello sfondo e la pagina sembrava spezzata); i testi seguono i colori del tema.
