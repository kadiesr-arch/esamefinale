// Cassa: conti da incassare (tavoli, asporto, banco bar), incasso e report del giorno.
// Ogni incasso resta nell'archivio (`incassi`) così il report si calcola da lì.
import { aggiornaArchivio, nuovoId } from './archivio.js'
import { totaleConto } from './banco.js'
import { senzaTavolo } from './tavoli.js'

export const METODI = { contanti: 'Contanti', carta: 'Carta' }

const somma = (righe) => righe.reduce((s, r) => s + r.prezzo * r.quantita, 0)

/** Unisce le righe uguali (stesso codice) di più giri. */
function unisciRighe(righe) {
  const per = new Map()
  for (const r of righe) {
    const x = per.get(r.codice)
    per.set(r.codice, x ? { ...x, quantita: x.quantita + r.quantita } : { codice: r.codice, nome: r.nome, prezzo: r.prezzo, quantita: r.quantita })
  }
  return [...per.values()]
}

/**
 * Conti da incassare adesso. Ognuno: { chiave, tipo, titolo, righe, coperti, totaleCoperti, totale, dal, rif, nonConfermati? }
 * - tavoli: giri confermati non annullati + coperti × coperto
 * - asporto: ordini non ancora pagati
 * - banco: conti chiusi dal Bar
 */
export function contiDaIncassare(archivio, coperto) {
  const conti = []
  for (const [numero, t] of Object.entries(archivio.tavoli)) {
    const giri = archivio.giri.filter((g) => g.tipo === 'tavolo' && String(g.tavolo) === numero && !g.chiuso && g.confermato && !g.annullato)
    if (giri.length === 0) continue
    // giri ancora da confermare: la Cassa avvisa prima di incassare (all'incasso si chiudono)
    const nonConfermati = archivio.giri.filter((g) => g.tipo === 'tavolo' && String(g.tavolo) === numero && !g.chiuso && !g.confermato && !g.annullato).length
    const righe = unisciRighe(giri.flatMap((g) => g.righe))
    const totaleCoperti = t.coperti * coperto
    conti.push({ chiave: `t${numero}`, tipo: 'tavolo', titolo: `Tavolo ${numero}`, righe, coperti: t.coperti, totaleCoperti, totale: somma(righe) + totaleCoperti, dal: t.aperto, rif: numero, nonConfermati })
  }
  for (const g of archivio.giri) {
    if (g.tipo !== 'asporto' || g.annullato || g.chiuso || g.asporto?.pagato) continue
    const righe = unisciRighe(g.righe)
    const titolo = `Asporto ${g.asporto.numero}${g.cliente ? ` · ${g.cliente}` : ''}`
    conti.push({ chiave: `a${g.id}`, tipo: 'asporto', titolo, righe, coperti: 0, totaleCoperti: 0, totale: somma(righe), dal: g.creato, rif: g.id })
  }
  for (const c of archivio.banco) {
    if (c.stato !== 'da-incassare') continue
    conti.push({ chiave: `b${c.id}`, tipo: 'banco', titolo: `Banco · ${c.nome}`, righe: c.righe, coperti: 0, totaleCoperti: 0, totale: totaleConto(c), dal: c.chiuso ?? c.creato, rif: c.id })
  }
  return conti.sort((a, b) => new Date(a.dal) - new Date(b.dal))
}

/**
 * Applica al conto omaggi, annulli e sconto scelti alla Cassa.
 * modifiche: { [codice]: { offerti, annullati } } · sconto: { tipo: 'euro' | 'perc', valore }
 * Offerto = resta nel conto a 0 € (conta nei piatti venduti); annullato = tolto dal conto.
 */
export function applicaModifiche(conto, modifiche = {}, sconto = { tipo: 'euro', valore: 0 }) {
  const righe = conto.righe.map((r) => {
    const m = modifiche[r.codice] ?? {}
    const annullati = Math.min(m.annullati ?? 0, r.quantita)
    const offerti = Math.min(m.offerti ?? 0, r.quantita - annullati)
    return { ...r, quantita: r.quantita - annullati, offerti, annullati }
  })
  const omaggi = righe.reduce((s, r) => s + r.prezzo * r.offerti, 0)
  const annulli = righe.reduce((s, r) => s + r.prezzo * r.annullati, 0)
  const parziale = somma(righe) - omaggi + conto.totaleCoperti
  const v = Math.max(0, Number(sconto.valore) || 0)
  const euroSconto = Math.min(parziale, sconto.tipo === 'perc' ? Math.round(parziale * Math.min(v, 100)) / 100 : v)
  return { ...conto, righe, omaggi, annulli, sconto: euroSconto, totale: Math.round((parziale - euroSconto) * 100) / 100 }
}

/**
 * Divisione alla romana: quanto paga la prossima persona.
 * Le quote sono arrotondate ai centesimi; l'ultima paga quello che resta (così il totale torna sempre).
 */
export function prossimaQuota(totale, persone, pagati) {
  const giaPagato = pagati.reduce((s, p) => s + p.importo, 0)
  const restano = persone - pagati.length
  const rimanente = Math.round((totale - giaPagato) * 100) / 100
  if (restano <= 1) return rimanente
  return Math.round((totale / persone) * 100) / 100
}

/**
 * Incassa un conto con il metodo scelto. Restituisce false se non riesce a salvare.
 * pagamenti (facoltativo, alla romana): [{ metodo, importo }]; il metodo dell'incasso diventa 'diviso'.
 */
export function incassa(conto, metodo, pagamenti = null) {
  const incasso = { id: nuovoId(), tipo: conto.tipo, titolo: conto.titolo, totale: conto.totale, coperti: conto.coperti, metodo: pagamenti ? 'diviso' : metodo, ...(pagamenti && { pagamenti }), ora: new Date().toISOString(), righe: conto.righe, sconto: conto.sconto ?? 0, omaggi: conto.omaggi ?? 0, annulli: conto.annulli ?? 0 }
  const salvato = aggiornaArchivio((a) => {
    let nuovo = { ...a, incassi: [...a.incassi, incasso] }
    if (conto.tipo === 'banco') nuovo = { ...nuovo, banco: a.banco.map((c) => (c.id === conto.rif ? { ...c, stato: 'pagato' } : c)) }
    if (conto.tipo === 'asporto') nuovo = { ...nuovo, giri: a.giri.map((g) => (g.id === conto.rif ? { ...g, chiuso: true, asporto: { ...g.asporto, pagato: true } } : g)) }
    if (conto.tipo === 'tavolo') nuovo = senzaTavolo(nuovo, Number(conto.rif)) // incasso e tavolo libero in un solo salvataggio
    return nuovo
  })
  return salvato
}

/** Riepilogo degli incassi di oggi. */
export function reportOggi(archivio, adesso = new Date()) {
  return reportPeriodo(archivio, 1, adesso)
}

/** Primo istante del periodo: mezzanotte di `giorni - 1` giorni fa. */
function inizioPeriodo(giorni, adesso) {
  const d = new Date(adesso)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - (giorni - 1))
  return d
}

/** Riepilogo degli incassi degli ultimi `giorni` giorni (1 = elenco), con l'incasso per ora del giorno. */
export function reportPeriodo(archivio, giorni, adesso = new Date()) {
  const da = inizioPeriodo(giorni, adesso)
  const elenco = archivio.incassi.filter((i) => new Date(i.ora) >= da)
  // con la divisione alla romana ogni quota conta nel suo metodo (contanti o carta)
  const per = (m) => elenco.reduce((s, i) => s + (i.pagamenti ? i.pagamenti.filter((p) => p.metodo === m).reduce((t, p) => t + p.importo, 0) : i.metodo === m ? i.totale : 0), 0)
  const piatti = new Map()
  for (const r of elenco.flatMap((i) => i.righe).filter((r) => r.quantita > 0)) piatti.set(r.nome, (piatti.get(r.nome) ?? 0) + r.quantita)
  const top = [...piatti].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([nome, quantita]) => ({ nome, quantita }))
  const sommaTipo = (t) => elenco.filter((i) => i.tipo === t).reduce((s, i) => s + i.totale, 0)
  return {
    conti: elenco.length,
    totale: per('contanti') + per('carta'),
    contanti: per('contanti'),
    carta: per('carta'),
    sconti: elenco.reduce((s, i) => s + (i.sconto ?? 0), 0),
    omaggi: elenco.reduce((s, i) => s + (i.omaggi ?? 0), 0),
    annulli: elenco.reduce((s, i) => s + (i.annulli ?? 0), 0),
    perOra: Array.from({ length: 24 }, (_, h) => elenco.filter((i) => new Date(i.ora).getHours() === h).reduce((s, i) => s + i.totale, 0)),
    perTipo: { tavolo: sommaTipo('tavolo'), asporto: sommaTipo('asporto'), banco: sommaTipo('banco') },
    top,
  }
}

/** La chiusura di un giorno (se c'è). giorno = new Date().toDateString() */
export function chiusuraDi(archivio, giorno) {
  return archivio.chiusure.find((c) => c.giorno === giorno) ?? null
}

/**
 * Chiude la giornata: salva una copia fissa del report di oggi (non cambia più).
 * Restituisce false se non riesce a salvare.
 */
export function chiudiGiornata(archivio, adesso = new Date()) {
  const r = reportOggi(archivio, adesso)
  const chiusura = { giorno: adesso.toDateString(), ora: adesso.toISOString(), totale: r.totale, contanti: r.contanti, carta: r.carta, conti: r.conti, sconti: r.sconti, omaggi: r.omaggi, annulli: r.annulli }
  return aggiornaArchivio((a) => ({ ...a, chiusure: [...a.chiusure.filter((c) => c.giorno !== chiusura.giorno), chiusura] }))
}
