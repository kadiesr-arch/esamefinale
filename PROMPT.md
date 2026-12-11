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

**Sito pubblico**: Home, Menu, Chi siamo, Contatti + ordine d'asporto dalla stessa schermata d'ordine.

**Stile**
- Layout: categorie a sinistra con icone a linea sottile, piatti a destra in schede con foto a tutta larghezza, in alto logo + ruolo + opzioni, in basso barra azioni (Filtra, Cameriere, I miei ordini, Lingua, Tavolo, Preconto, Ordine). Su telefono le categorie diventano una fila scorrevole.
- Niente tovaglia a quadri: sfondo crema tinta unita. Rosso vino, oro, crema. Playfair Display per i titoli.
- Foto: una per ogni piatto, prese da Unsplash/Pexels (e/o fornite) e uniformate con stesso taglio e filtro caldo.
- Logo: il medaglione (ottimizzato + variante con bordo oro per il tema scuro). Favicon: corona grande dal 32px in su, versione disegnata a mano a 16px.

**Menu**: aggiunta Acqua frizzante 75cl € 2,50 (BE-02), bevande rinumerate BE-01…BE-10. Dati in `src/data/menu.json`
con reparto, allergeni (14 allergeni UE) ed etichette. **Gli allergeni sono stime da verificare con la cucina.**

## Roadmap

1. **Setup** — progetto, `.env`, token colori/font, switch tema e dislessia, menu JSON, favicon e logo. ✅
2. **Mockup mobile-first** — struttura comune e schermata d'ordine ✅ · login PIN · sito pubblico.
3. **Logica e dati** — archivio sincronizzato, flussi ordine, reparti, mappa tavoli, asporto, cassa, report.
4. **Rifinitura** — 40 foto, stati loading/empty/error, accessibilità, inglese, README, deploy; pulizia di `FINALE/` solo su conferma.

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
- **Da fare ora:** Step 2 · **pezzo 2**, login con PIN (tastierino) + pagine segnaposto per Cassa, Sala, Pizzeria, Cucina, Bar
  ("in arrivo nello Step 3"). Poi **pezzo 3**, sito pubblico (Home, Menu, Chi siamo, Contatti) al posto della home provvisoria.
- **Foto dei piatti:** l'utente le genera con un generatore di immagini AI in un'altra chat. Quando arrivano vanno ritagliate
  tutte uguali (4:3), convertite in WebP, messe in `public/foto/` con il codice del piatto (`PZ-01.webp`…) e collegate in
  `src/data/menu.json` con `"foto": "/foto/PZ-01.webp"`. Fino ad allora lo spazio della foto resta vuoto (tinta unita).
  All'esame va dichiarato che sono generate con l'AI.
- **Allergeni** in `menu.json`: stime da verificare.
- **Pubblicazione (Step 4):** l'app usa indirizzi come `/tavolo/5`, quindi su Netlify/Vercel serve la regola che rimanda
  ogni indirizzo a `index.html` (file `_redirects` o `vercel.json`).
- La cartella `FINALE/` è intatta e va tenuta finché l'utente non conferma.
