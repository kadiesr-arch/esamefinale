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
2. **Mockup mobile-first** — struttura comune, schermata d'ordine, login PIN, sito pubblico.
3. **Logica e dati** — archivio sincronizzato, flussi ordine, reparti, mappa tavoli, asporto, cassa, report.
4. **Rifinitura** — 40 foto, stati loading/empty/error, accessibilità, inglese, README, deploy; pulizia di `FINALE/` solo su conferma.

## Stato attuale e prossimi passi (per riprendere in una nuova chat)

- **Fatto:** Step 1 (setup), sul branch `claude/inspiring-lamport-8xgxs1`. La cartella `FINALE/` è intatta e va tenuta finché l'utente non conferma.
- **Da fare ora:** Step 2, il mockup mobile-first con dati finti:
  - struttura comune: intestazione con disco "ER" + ruolo + interruttori, categorie a sinistra (fila scorrevole su telefono), barra azioni in basso;
  - schermata d'ordine cliente;
  - login con PIN (tastierino, come il vecchio progetto);
  - sito pubblico (Home, Menu, Chi siamo, Contatti).
- **Nell'intestazione** il medaglione è troppo dettagliato a 40px: usare il disco "ER" con la corona (`FINALE/er-forno-logo-favicon/logo/marchio.svg`, da ottimizzare e copiare in `src/assets/logo/`).
- **Foto dei piatti:** l'utente le genera con un generatore di immagini AI in un'altra chat. Quando arrivano vanno ritagliate tutte uguali (4:3), convertite in WebP, rinominate con il codice del piatto (`PZ-01.webp`…) e collegate al campo `foto` di `src/data/menu.json`. Fino ad allora usare segnaposto. All'esame va dichiarato che sono generate con l'AI.
  - **Fatte tutte (40):** pizze `PZ-01…PZ-10`, antipasti `AN-01…AN-03`, primi `PR-01…PR-04`, secondi `SE-01…SE-03`, dolci `DO-01…DO-10`, bevande `BE-01…BE-10`, in `public/foto/` (WebP 1008×756) e collegate in `menu.json` (`"foto": "/foto/PZ-01.webp"`).
  - **Metodo:** una foto base Pexels per categoria (pizze: 31708263, trasformata in pizza romana; primi: 17499766), poi Nano Banana (Gemini) cambia solo il condimento mantenendo inquadratura, luce e piatto.
  - **Basi:** antipasti e secondi usano la stessa foto base dei primi; i dolci una variante con piatto vuoto, tazzina e chicchi di caffè sullo sfondo; le bevande un bancone bar moderno in marmo chiaro, inquadratura ravvicinata, con etichetta "Er Forno" (logo + nome) su ogni bottiglia e sulla tazzina del caffè. Foto delle bevande ritagliate strette sulla bevanda.
  - **Menu:** BE-03 rinominata "Cola 33cl" e BE-06 "Gassosa al limone 33cl" (niente marchi di altri, come nelle foto).
- **Allergeni** in `menu.json`: stime da verificare.
