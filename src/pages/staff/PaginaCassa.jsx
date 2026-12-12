import { useState } from 'react'
import { Banknote, CreditCard, Gift, Minus, Plus, RotateCcw, TriangleAlert, X } from 'lucide-react'
import MessaggioStato from '../../components/MessaggioStato.jsx'
import Pannello from '../../components/Pannello.jsx'
import { ICONE_ORDINE } from '../../config/icone.js'
import { METODI, applicaModifiche, contiDaIncassare, incassa, prossimaQuota, reportOggi } from '../../data/cassa.js'
import { useAdesso } from '../../hooks/useAdesso.js'
import { useArchivio } from '../../hooks/useArchivio.js'
import { useMenu } from '../../hooks/useMenu.js'
import { euro, minutiFa } from '../../utils/formato.js'
import './PaginaCassa.css'

const NOMI_TIPO = { tavolo: 'Tavoli', asporto: 'Asporto', banco: 'Banco' }

/** Cassa: elenco dei conti da incassare (tavoli, asporto, banco), incasso con resto e report del giorno. */
export default function PaginaCassa() {
  const archivio = useArchivio()
  const adesso = useAdesso()
  const { fase, menu, riprova } = useMenu()
  const [scelto, setScelto] = useState(null) // chiave del conto aperto
  const [metodo, setMetodo] = useState('contanti')
  const [dato, setDato] = useState('')
  const [errore, setErrore] = useState(false)
  const [avviso, setAvviso] = useState(false) // avviso "ordini non confermati" mostrato
  const [modifiche, setModifiche] = useState({}) // { codice: { offerti, annullati } }
  const [sconto, setSconto] = useState({ tipo: 'euro', valore: '' })
  const [persone, setPersone] = useState(1) // alla romana: 1 = conto unico
  const [pagati, setPagati] = useState([]) // quote già pagate: [{ metodo, importo }]
  const [ultimo, setUltimo] = useState(null) // ultimo conto aperto (per non perdere le quote già pagate)
  const [aMeta, setAMeta] = useState(null) // titolo del conto alla romana da finire, se si prova ad aprirne un altro

  if (fase === 'caricamento') return <p role="status">Carico la Cassa…</p>
  if (fase === 'errore') {
    return (
      <MessaggioStato tipo="errore" titolo="Non riesco a caricare il menu" azione={<button type="button" className="pulsante" onClick={riprova}>Riprova</button>}>
        Servono i prezzi per i conti.
      </MessaggioStato>
    )
  }

  const conti = contiDaIncassare(archivio, menu.coperto)
  const base = conti.find((c) => c.chiave === scelto) ?? null
  const conto = base && applicaModifiche(base, modifiche, { tipo: sconto.tipo, valore: String(sconto.valore).replace(',', '.') })
  const report = reportOggi(archivio, new Date(adesso))
  const dati = Number(String(dato).replace(',', '.'))
  const romana = persone > 1
  const daPagare = conto ? (romana ? prossimaQuota(conto.totale, persone, pagati) : conto.totale) : 0
  const bloccato = pagati.length > 0 // dopo la prima quota il conto non si cambia più
  const resto = conto && dato !== '' ? dati - daPagare : null
  const puoIncassare = conto && (metodo === 'carta' || (resto !== null && resto >= -0.001))

  function apri(c) {
    if (pagati.length > 0 && c.chiave !== ultimo && conti.some((x) => x.chiave === ultimo)) {
      // un conto alla romana è a metà: va finito prima, altrimenti le quote pagate si perdono
      setAMeta(conti.find((x) => x.chiave === ultimo)?.titolo ?? 'il conto aperto')
      return
    }
    setAMeta(null)
    setScelto(c.chiave)
    if (c.chiave === ultimo && pagati.length > 0) return // riapro un conto alla romana già iniziato
    setUltimo(c.chiave)
    setPersone(1)
    setPagati([])
    setMetodo('contanti')
    setDato('')
    setErrore(false)
    setAvviso(false)
    setModifiche({})
    setSconto({ tipo: 'euro', valore: '' })
  }

  /** Aggiunge 1 piatto offerto o annullato (campo: 'offerti' | 'annullati'), oppure azzera la riga. */
  function cambia(codice, campo) {
    setModifiche((m) => {
      if (!campo) return { ...m, [codice]: { offerti: 0, annullati: 0 } }
      const x = m[codice] ?? { offerti: 0, annullati: 0 }
      return { ...m, [codice]: { ...x, [campo]: x[campo] + 1 } }
    })
  }

  function conferma() {
    if (conto.nonConfermati > 0 && !avviso && !bloccato) {
      setAvviso(true)
      return
    }
    if (romana && pagati.length < persone - 1) {
      // quota intermedia: la segno e passo alla persona dopo
      setPagati([...pagati, { metodo, importo: daPagare }])
      setDato('')
      setAvviso(false)
      return
    }
    const ok = romana ? incassa(conto, metodo, [...pagati, { metodo, importo: daPagare }]) : incassa(conto, metodo)
    setErrore(!ok)
    if (ok) {
      setScelto(null)
      setPagati([])
      setPersone(1)
      setAMeta(null)
    }
  }

  return (
    <div className="cassa">
      <section aria-labelledby="titolo-conti">
        <h2 id="titolo-conti">Conti da incassare</h2>
        {conti.length === 0 ? (
          <MessaggioStato titolo="Nessun conto da incassare">Appena un tavolo ordina, o il Bar chiude un conto, compare qui.</MessaggioStato>
        ) : (
          <>
          {aMeta && (
            <div className="cassa__avviso" role="alert">
              <p><TriangleAlert aria-hidden="true" size={20} /> Finisci prima il conto alla romana: {aMeta}. Ci sono quote già pagate.</p>
            </div>
          )}
          <ul className="cassa__conti">
            {conti.map((c) => (
              <li key={c.chiave}>
                <button type="button" className="cassa__conto" onClick={() => apri(c)}>
                  <img src={ICONE_ORDINE[c.tipo]} alt="" width="40" height="40" />
                  <span className="cassa__nome">
                    <strong>{c.titolo}</strong>
                    <span>{minutiFa(c.dal, adesso)}</span>
                  </span>
                  <strong className="cassa__totale">{euro(c.totale)}</strong>
                </button>
              </li>
            ))}
          </ul>
          </>
        )}
      </section>

      <section aria-labelledby="titolo-report" className="cassa__report">
        <h2 id="titolo-report">Report di oggi</h2>
        <dl className="cassa__numeri">
          <div><dt>Incasso</dt><dd>{euro(report.totale)}</dd></div>
          <div><dt>Conti</dt><dd>{report.conti}</dd></div>
          <div><dt>Contanti</dt><dd>{euro(report.contanti)}</dd></div>
          <div><dt>Carta</dt><dd>{euro(report.carta)}</dd></div>
        </dl>
        <p className="cassa__tipi">
          {Object.entries(NOMI_TIPO).map(([t, n]) => `${n} ${euro(report.perTipo[t])}`).join(' · ')}
        </p>
        <p className="cassa__tipi">
          Sconti {euro(report.sconti)} · Offerto {euro(report.omaggi)} · Annullato {euro(report.annulli)}
        </p>
        <h3>Piatti più venduti</h3>
        {report.top.length === 0 ? (
          <p>Ancora nessun incasso oggi.</p>
        ) : (
          <ol className="cassa__top">
            {report.top.map((p) => (
              <li key={p.nome}><span>{p.nome}</span><strong>× {p.quantita}</strong></li>
            ))}
          </ol>
        )}
      </section>

      <Pannello
        aperto={Boolean(conto)}
        onChiudi={() => setScelto(null)}
        titolo={conto ? conto.titolo : 'Conto'}
        piede={
          conto && (
            <div className="riepilogo">
              {conto.omaggi > 0 && <p className="cassa__voce"><span>Offerto</span><span>− {euro(conto.omaggi)}</span></p>}
              {conto.sconto > 0 && <p className="cassa__voce"><span>Sconto</span><span>− {euro(conto.sconto)}</span></p>}
              <p className="riepilogo__totale cassa__voce cassa__voce--totale"><span>Totale</span><strong>{euro(conto.totale)}</strong></p>
              {errore && <p className="campo__errore" role="alert">Incasso non salvato: riprova.</p>}
              {avviso && (
                <div className="cassa__avviso" role="alert">
                  <p>
                    <TriangleAlert aria-hidden="true" size={20} />{' '}
                    {conto.nonConfermati === 1 ? 'C\'è 1 ordine non confermato' : `Ci sono ${conto.nonConfermati} ordini non confermati`}: incassando verrà chiuso senza essere servito né pagato.
                  </p>
                  <button type="button" className="pulsante pulsante--largo" onClick={() => setAvviso(false)}>Torna indietro</button>
                </div>
              )}
              <button type="button" className="pulsante pulsante--primario pulsante--largo" disabled={!puoIncassare} onClick={conferma}>
                {avviso ? 'Incassa lo stesso' : 'Incassa'}
                {romana && ` quota ${pagati.length + 1} di ${persone}:`} {euro(daPagare)}
              </button>
            </div>
          )
        }
      >
        {conto && (
          <>
            <ul className="cassa__righe">
              {conto.coperti > 0 && (
                <li><span>Coperto × {conto.coperti}</span><span>{euro(conto.totaleCoperti)}</span></li>
              )}
              {conto.righe.map((r) => {
                const cambiata = r.offerti > 0 || r.annullati > 0
                return (
                  <li key={r.codice} className="cassa__riga">
                    <span className="cassa__riga-nome">
                      <span className={r.quantita === 0 ? 'cassa__barrato' : undefined}>{r.quantita} × {r.nome}</span>
                      {cambiata && !bloccato && (
                        <small>{[r.offerti > 0 && `${r.offerti} offert${r.offerti === 1 ? 'o' : 'i'}`, r.annullati > 0 && `${r.annullati} annullat${r.annullati === 1 ? 'o' : 'i'}`].filter(Boolean).join(' · ')}</small>
                      )}
                    </span>
                    <span>{euro(r.prezzo * (r.quantita - r.offerti))}</span>
                    <span className="cassa__azioni">
                      <button type="button" className="pulsante-icona" aria-label={`Offri 1 ${r.nome}`} disabled={bloccato || r.offerti >= r.quantita} onClick={() => cambia(r.codice, 'offerti')}>
                        <Gift aria-hidden="true" size={18} />
                      </button>
                      <button type="button" className="pulsante-icona" aria-label={`Annulla 1 ${r.nome}`} disabled={bloccato || r.quantita === 0} onClick={() => cambia(r.codice, 'annullati')}>
                        <X aria-hidden="true" size={18} />
                      </button>
                      {cambiata && !bloccato && (
                        <button type="button" className="pulsante-icona" aria-label={`Ripristina ${r.nome}`} onClick={() => cambia(r.codice)}>
                          <RotateCcw aria-hidden="true" size={18} />
                        </button>
                      )}
                    </span>
                  </li>
                )
              })}
            </ul>
            <div className="campo">
              <label htmlFor="cassa-sconto">Sconto</label>
              <div className="cassa__sconto">
                <input id="cassa-sconto" disabled={bloccato} inputMode="decimal" value={sconto.valore} onChange={(e) => setSconto({ ...sconto, valore: e.target.value })} autoComplete="off" placeholder="0" />
                <div role="group" aria-label="Tipo di sconto" className="cassa__sconto-tipo">
                  <button type="button" className="pulsante" aria-pressed={sconto.tipo === 'euro'} disabled={bloccato} onClick={() => setSconto({ ...sconto, tipo: 'euro' })}>€</button>
                  <button type="button" className="pulsante" aria-pressed={sconto.tipo === 'perc'} disabled={bloccato} onClick={() => setSconto({ ...sconto, tipo: 'perc' })}>%</button>
                </div>
              </div>
            </div>
            <div className="campo">
              <span id="cassa-persone">Alla romana: in quanti dividono?</span>
              <div className="cassa__persone" role="group" aria-labelledby="cassa-persone">
                <button type="button" className="pulsante-icona" aria-label="Una persona in meno" disabled={bloccato || persone <= 1} onClick={() => setPersone(persone - 1)}>
                  <Minus aria-hidden="true" size={18} />
                </button>
                <strong aria-live="polite">{persone === 1 ? 'Conto unico' : `${persone} persone`}</strong>
                <button type="button" className="pulsante-icona" aria-label="Una persona in più" disabled={bloccato || persone >= 20} onClick={() => setPersone(persone + 1)}>
                  <Plus aria-hidden="true" size={18} />
                </button>
              </div>
              {romana && (
                <p className="campo__aiuto">
                  {pagati.length === 0
                    ? `Circa ${euro(conto.totale / persone)} a testa. Ogni quota si paga a parte.`
                    : `Pagate ${pagati.length} quote su ${persone} (${pagati.map((p) => `${euro(p.importo)} ${METODI[p.metodo].toLowerCase()}`).join(', ')}).`}
                </p>
              )}
            </div>
            <div className="cassa__metodi" role="group" aria-label="Metodo di pagamento">
              {Object.entries(METODI).map(([id, nome]) => (
                <button key={id} type="button" className="pulsante" aria-pressed={metodo === id} onClick={() => setMetodo(id)}>
                  {id === 'contanti' ? <Banknote aria-hidden="true" size={20} /> : <CreditCard aria-hidden="true" size={20} />} {nome}
                </button>
              ))}
            </div>
            {metodo === 'contanti' && (
              <div className="campo">
                <label htmlFor="cassa-dato">Contanti ricevuti (€)</label>
                <input id="cassa-dato" inputMode="decimal" value={dato} onChange={(e) => setDato(e.target.value)} autoComplete="off" />
                {resto !== null && (
                  <p className="campo__aiuto" aria-live="polite">
                    {resto >= -0.001 ? `Resto: ${euro(Math.max(0, resto))}` : `Mancano ${euro(-resto)}`}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </Pannello>
    </div>
  )
}
