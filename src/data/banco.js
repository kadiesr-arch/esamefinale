// Conti del banco bar: chi beve un caffè o prende un dolce al bancone.
// Il Bar apre un conto (con un nome o un numero), aggiunge bevande e dolci,
// poi lo chiude: il conto passa alla Cassa, che lo incassa (Step 3 · pezzo 4).
// Stati: 'aperto' → 'da-incassare' → 'pagato'.
import { aggiornaArchivio, nuovoId } from './archivio.js'

/** Conti del banco non ancora pagati, i più vecchi per primi. */
export function contiBanco(archivio) {
  return archivio.banco.filter((c) => c.stato !== 'pagato')
}

/** Apre un conto nuovo. Restituisce il suo id (null se non salvato). */
export function apriContoBanco(nome) {
  const conto = { id: nuovoId(), nome: nome.trim(), stato: 'aperto', creato: new Date().toISOString(), righe: [] }
  const salvato = aggiornaArchivio((a) => ({ ...a, banco: [...a.banco, conto] }))
  return salvato ? conto.id : null
}

/** Cambia la quantità di un piatto nel conto (+1 / -1). A zero la riga sparisce. */
export function cambiaRigaBanco(id, piatto, delta) {
  cambiaConto(id, (c) => {
    if (c.stato !== 'aperto') return c
    const esiste = c.righe.find((r) => r.codice === piatto.codice)
    const righe = esiste
      ? c.righe.map((r) => (r.codice === piatto.codice ? { ...r, quantita: r.quantita + delta } : r)).filter((r) => r.quantita > 0)
      : delta > 0
        ? [...c.righe, { codice: piatto.codice, nome: piatto.nome, prezzo: piatto.prezzo, quantita: delta }]
        : c.righe
    return { ...c, righe }
  })
}

/** Il Bar chiude il conto: va alla Cassa. Un conto vuoto viene semplicemente tolto. */
export function chiudiContoBanco(id) {
  aggiornaArchivio((a) => ({
    ...a,
    banco: a.banco
      .filter((c) => !(c.id === id && c.righe.length === 0))
      .map((c) => (c.id === id ? { ...c, stato: 'da-incassare', chiuso: new Date().toISOString() } : c)),
  }))
}

/** Riapre un conto chiuso per sbaglio (finché la Cassa non l'ha incassato). */
export function riapriContoBanco(id) {
  cambiaConto(id, (c) => (c.stato === 'da-incassare' ? { ...c, stato: 'aperto' } : c))
}

/** Totale di un conto. */
export function totaleConto(conto) {
  return conto.righe.reduce((s, r) => s + r.prezzo * r.quantita, 0)
}

function cambiaConto(id, modifica) {
  aggiornaArchivio((a) => ({ ...a, banco: a.banco.map((c) => (c.id === id ? modifica(c) : c)) }))
}
