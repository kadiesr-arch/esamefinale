---
name: controlli
description: Esegue tutti i controlli di qualità di Er Forno (allineamento con main, lint, build, PIN, dati nel browser, accessibilità, cartella FINALE) e riassume l'esito in una tabella. Usala prima di ogni commit, alla fine di ogni step o quando l'utente chiede "controlla" / "funziona tutto?".
---

# Controlli di qualità di Er Forno

Progetto: React 19 + Vite, JavaScript, dati nel browser (`localStorage`), niente server.
Esegui i controlli **dalla cartella principale del progetto** e **nell'ordine indicato**.
Se uno fallisce, vai avanti con gli altri e raccogli tutti gli errori prima di proporre correzioni.
**Non modificare nessun file**: questa skill controlla e basta.

## 0. Preparazione

Se manca la cartella `node_modules`, esegui prima `npm install`.

## 1. Allineamento con GitHub (per evitare conflitti)

```bash
git fetch origin main
git rev-list --count HEAD..origin/main     # deve essere 0
git status --porcelain                     # file modificati e non ancora salvati
```

Se il primo numero è maggiore di 0, il ramo di lavoro è **indietro** rispetto a `main`: segnalalo come 🔴 e
proponi di aggiornarlo **prima** di continuare a lavorare (`git merge origin/main`).

## 2. Lint e build

```bash
npm run lint
npm run build
```

Tutti e due devono finire senza errori.

## 3. PIN e segreti

```bash
grep -rnE 'VITE_PIN_[A-Z]+\s*=' src           # nessun risultato: i PIN non vanno scritti nel codice
git ls-files | grep -E '(^|/)\.env'           # deve comparire solo .env.example
```

Controlla anche a occhio che nessun file in `src/` contenga PIN, password o chiavi scritte per esteso.

## 4. Dati nel browser solo in `src/data/`

```bash
grep -rlnE 'localStorage|sessionStorage' src | grep -v '^src/data/'
```

**Eccezione accettata:** `src/hooks/usePreferenze.js` (tema e lettura facilitata, letti anche dallo script in
`index.html`). Qualsiasi altro file è 🔴: il salvataggio dei dati deve passare da `src/data/`, così il passaggio a
Supabase non richiede di riscrivere l'interfaccia.

## 5. Stile

```bash
grep -rnE '#[0-9A-Fa-f]{3,8}\b' src --include=*.css | grep -v 'src/styles/tokens.css'
```

I colori scritti a mano fuori da `tokens.css` sono 🟡: meglio usare le variabili (`var(--c-...)`).
Per testi e icone colorati va usata `--c-primario-testo`, non `--c-primario`.

## 6. Accessibilità (controllo a occhio sui file cambiati)

Prendi l'elenco dei file cambiati con `git diff --name-only origin/main` e, per ogni `.jsx`, controlla:
- i `<button>` che contengono **solo un'icona** hanno `aria-label`;
- gli interruttori (switch) hanno anche `aria-pressed`;
- ogni `<img>` ha un `alt` descrittivo (o `alt=""` se è solo decorativa);
- le liste mostrano gli stati di caricamento, di elenco vuoto e di errore (componente `MessaggioStato`);
- le aree cliccabili usano almeno `--tocco-min` (44px).

## 7. Cartella `FINALE/`

```bash
git diff --stat origin/main -- FINALE/
git status --porcelain FINALE/
```

Non deve risultare nessuna modifica: `FINALE/` non si tocca finché l'utente non lo conferma.

## Report

Restituisci all'utente una tabella semplice, in italiano:

| Controllo                         | Esito | Note |
|-----------------------------------|-------|------|
| Allineato con main                | ✅/❌ |      |
| Lint (`npm run lint`)             | ✅/❌ |      |
| Build (`npm run build`)           | ✅/❌ |      |
| Nessun PIN nel codice             | ✅/❌ |      |
| Dati del browser solo in `src/data/` | ✅/❌ |   |
| Colori dalle variabili            | ✅/🟡 |      |
| Accessibilità dei file cambiati   | ✅/❌ |      |
| `FINALE/` non toccata             | ✅/❌ |      |

Poi elenca i problemi trovati con file e riga, spiegati in modo semplice (l'utente non è esperta), e **proponi**
le correzioni senza applicarle finché l'utente non conferma.
