import { useState } from 'react'
import { Banknote, CreditCard, TriangleAlert } from 'lucide-react'
import MessaggioStato from '../../components/MessaggioStato.jsx'
import Pannello from '../../components/Pannello.jsx'
import { ICONE_ORDINE } from '../../config/icone.js'
import { METODI, contiDaIncassare, incassa, reportOggi } from '../../data/cassa.js'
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

  if (fase === 'caricamento') return <p role="status">Carico la Cassa…</p>
  if (fase === 'errore') {
    return (
      <MessaggioStato tipo="errore" titolo="Non riesco a caricare il menu" azione={<button type="button" className="pulsante" onClick={riprova}>Riprova</button>}>
        Servono i prezzi per i conti.
      </MessaggioStato>
    )
  }

  const conti = contiDaIncassare(archivio, menu.coperto)
  const conto = conti.find((c) => c.chiave === scelto) ?? null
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
              <p className="riepilogo__totale"><span>Totale</span><strong>{euro(conto.totale)}</strong></p>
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
              {conto.righe.map((r) => (
                <li key={r.codice}><span>{r.quantita} × {r.nome}</span><span>{euro(r.prezzo * r.quantita)}</span></li>
              ))}
            </ul>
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
