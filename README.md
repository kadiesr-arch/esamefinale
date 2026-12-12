# Er Forno · Sito e gestionale di una pizzeria romana

Progetto d'esame: sito e gestionale per **Er Forno**, pizzeria e trattoria di fantasia a Trastevere (Roma).
Indirizzo, contatti e orari non sono reali.

**Sito online:** https://esamefinale.netlify.app

## Scopo
Un'unica web app che fa tre cose: presenta il locale ai clienti, raccoglie gli ordini (al tavolo e d'asporto)
e aiuta il personale a gestirli durante il servizio, con schermate semplici da leggere in sala e al banco.

## Funzioni principali
- **Sito vetrina:** Home, Menu (da sfogliare come un libro o a elenco), Chi siamo, Galleria, Contatti, Prenota un tavolo.
- **Ordini dei clienti:** dal tablet al tavolo, dal telefono con QR (agganciato al tavolo con un codice di 4 cifre) e d'asporto.
- **Gestionale del personale:** accesso con PIN per ruolo (sala, cucina, pizzeria, bar, cassa…); le comande arrivano al reparto giusto e cambiano stato (inviata → in preparazione → pronta → servita).
- **Accessibilità:** tema chiaro/scuro, modalità di lettura facilitata per la dislessia, rispetto di "riduci movimento", navigazione da tastiera.

## Tecnologie
- React 19 + Vite (JavaScript), React Router
- CSS puro con variabili (nessuna libreria CSS)
- Icone lucide-react, font ospitati con @fontsource
- Dati nel browser (localStorage), archivio condiviso su Supabase
- Pubblicazione su Netlify
- Controllo del codice con oxlint

## Struttura del progetto
```
public/          file statici (favicon, foto dei piatti)
src/
  components/    componenti riutilizzabili
  pages/
    sito/        sito vetrina
    ordine/      ordini dei clienti
    staff/       gestionale del personale
  hooks/         logica riutilizzabile (tema, carrello, sessione…)
  context/       stato condiviso
  data/          menu, dati del locale, accesso ai dati
  config/        configurazione (ruoli, voci del sito, icone)
  styles/        token CSS (colori, spazi, font)
  utils/         formattazione di prezzi, testi, orari
supabase/        schema del database
```

## Avviarlo in locale
Serve Node.js (versione 20 o successiva).

```bash
npm install
cp .env.example .env    # poi inserisci i tuoi valori (vedi ISTRUZIONI-PIN.md)
npm run dev             # apre il sito su http://localhost:5173
```

Altri comandi:
- `npm run dev:rete` per provarlo da tablet o telefono sulla stessa rete Wi-Fi
- `npm run build` per creare la versione da pubblicare, `npm run preview` per vederla
- `npm run lint` per controllare il codice

PIN e chiavi non sono nel repository: vanno solo nel file `.env`, che è escluso da Git.
