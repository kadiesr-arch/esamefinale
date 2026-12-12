import { useState } from 'react'
import { Banknote, CreditCard, Gift, RotateCcw, TriangleAlert, X } from 'lucide-react'
import MessaggioStato from '../../components/MessaggioStato.jsx'
import Pannello from '../../components/Pannello.jsx'
import { ICONE_ORDINE } from '../../config/icone.js'
import { METODI, applicaModifiche, contiDaIncassare, incassa, reportOggi } from '../../data/cassa.js'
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
  const resto = conto && dato !== '' ? dati - conto.totale : null
  const puoIncassare = conto && (metodo === 'carta' || (resto !== null && resto >= -0.001))

  function apri(c) {
    setScelto(c.chiave)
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
    if (conto.nonConfermati > 0 && !avviso) {
      setAvviso(true)
      return
    }
    const ok = incassa(conto, metodo)
    setErrore(!ok)
    if (ok) setScelto(null)
  }

  return (
    <div className="cassa">
      <section aria-labelledby="titolo-conti">
        <h2 id="titolo-conti">Conti da incassare</h2>
        {conti.length === 0 ? (
          <MessaggioStato titolo="Nessun conto da incassare">Appena un tavolo ordina, o il Bar chiude un conto, compare qui.</MessaggioStato>
        ) : (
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
                {avviso ? 'Incassa lo stesso' : 'Incassa'} {euro(conto.totale)}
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
                      {cambiata && (
                        <small>{[r.offerti > 0 && `${r.offerti} offert${r.offerti === 1 ? 'o' : 'i'}`, r.annullati > 0 && `${r.annullati} annullat${r.annullati === 1 ? 'o' : 'i'}`].filter(Boolean).join(' · ')}</small>
                      )}
                    </span>
                    <span>{euro(r.prezzo * (r.quantita - r.offerti))}</span>
                    <span className="cassa__azioni">
                      <button type="button" className="pulsante-icona" aria-label={`Offri 1 ${r.nome}`} disabled={r.offerti >= r.quantita} onClick={() => cambia(r.codice, 'offerti')}>
                        <Gift aria-hidden="true" size={18} />
                      </button>
                      <button type="button" className="pulsante-icona" aria-label={`Annulla 1 ${r.nome}`} disabled={r.quantita === 0} onClick={() => cambia(r.codice, 'annullati')}>
                        <X aria-hidden="true" size={18} />
                      </button>
                      {cambiata && (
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
                <input id="cassa-sconto" inputMode="decimal" value={sconto.valore} onChange={(e) => setSconto({ ...sconto, valore: e.target.value })} autoComplete="off" placeholder="0" />
                <div role="group" aria-label="Tipo di sconto" className="cassa__sconto-tipo">
                  <button type="button" className="pulsante" aria-pressed={sconto.tipo === 'euro'} onClick={() => setSconto({ ...sconto, tipo: 'euro' })}>€</button>
                  <button type="button" className="pulsante" aria-pressed={sconto.tipo === 'perc'} onClick={() => setSconto({ ...sconto, tipo: 'perc' })}>%</button>
                </div>
              </div>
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
