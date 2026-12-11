import { Link, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import Footer from '../../components/Footer.jsx'
import Intestazione from '../../components/Intestazione.jsx'
import MessaggioStato from '../../components/MessaggioStato.jsx'
import { ICONE_ORDINE } from '../../config/icone.js'
import locale, { indirizzoCompleto, linkMappa, linkTelefono } from '../../data/locale.js'
import { NOMI_STATI_ASPORTO, STATI_COMANDA, statoGiro, trovaGiro } from '../../data/ordini.js'
import { useArchivio } from '../../hooks/useArchivio.js'
import { euro, oraRitiro } from '../../utils/formato.js'
import '../PaginaSemplice.css'
import './Pannelli.css'
import './StatoAsporto.css'

/**
 * Stato di un ordine d'asporto (/asporto/ordine/:id): numero, orario di ritiro,
 * pagamento e avanzamento che si aggiorna da solo (Ricevuto → In preparazione → Pronto → Ritirato).
 */
export default function StatoAsporto() {
  const { id } = useParams()
  const archivio = useArchivio()
  const giro = trovaGiro(archivio, id)

  if (!giro || giro.tipo !== 'asporto') {
    return (
      <>
        <Intestazione />
        <main id="contenuto" className="pagina-semplice">
          <MessaggioStato
            tipo="errore"
            titolo="Ordine non trovato"
            titoloPagina
            azione={<Link to="/asporto" className="pulsante pulsante--primario">Fai un ordine d’asporto</Link>}
          >
            Non troviamo questo ordine. Se l’hai appena fatto, chiamaci al {locale.telefono}.
          </MessaggioStato>
        </main>
        <Footer />
      </>
    )
  }

  const stato = statoGiro(giro, archivio.comande)
  const passo = STATI_COMANDA.indexOf(stato)
  const totale = giro.righe.reduce((s, r) => s + r.prezzo * r.quantita, 0)
  // Ordini fatti prima di questo pezzo non hanno i dati d'asporto
  const { numero, ritiro, pagato = null } = giro.asporto ?? {}

  return (
    <>
      <Intestazione contesto={{ icona: ICONE_ORDINE.asporto, titolo: 'Asporto', dettaglio: numero ?? undefined }} />
      <main id="contenuto" className="pagina-semplice stato-asporto">
        <h1>Grazie, {giro.cliente}!</h1>
        {numero && (
          <p className="stato-asporto__numero">
            Ordine <strong>{numero}</strong>
          </p>
        )}

        <p className="stato-asporto__ritiro">
          {ritiro && (
            <>
              Ritiro alle <strong>{oraRitiro(ritiro)}</strong>
              <br />
            </>
          )}
          <a href={linkMappa()} target="_blank" rel="noreferrer">{indirizzoCompleto()}</a>
        </p>

        {stato === 'annullato' ? (
          <p className="stato stato--annullato">Ordine annullato: per informazioni chiamaci.</p>
        ) : (
          <ol className="stato-asporto__passi" aria-live="polite" aria-label="Avanzamento dell’ordine">
            {STATI_COMANDA.map((s, i) => {
              const fatto = i < passo
              const attuale = i === passo
              return (
                <li key={s} className={`passo${fatto ? ' passo--fatto' : ''}${attuale ? ` passo--attuale stato--${s}` : ''}`} aria-current={attuale ? 'step' : undefined}>
                  <span className="passo__segno" aria-hidden="true">{fatto ? <Check size={18} strokeWidth={2.4} /> : i + 1}</span>
                  {NOMI_STATI_ASPORTO[s]}
                  {fatto && <span className="solo-sr"> (fatto)</span>}
                </li>
              )
            })}
          </ol>
        )}

        <section className="stato-asporto__riepilogo" aria-labelledby="titolo-riepilogo">
          <h2 id="titolo-riepilogo">Il tuo ordine</h2>
          <ul className="giro__righe">
            {giro.righe.map((r) => (
              <li key={r.id}>
                <span>
                  {r.quantita} × {r.nome}
                  {r.note && <span className="riga-ordine__note"> · {r.note}</span>}
                </span>
                <span>{euro(r.prezzo * r.quantita)}</span>
              </li>
            ))}
          </ul>
          <p className="stato-asporto__totale">
            <span>Totale</span>
            <strong>{euro(totale)}</strong>
          </p>
          {pagato !== null && (
            <p className={`stato ${pagato ? 'stato--pronta' : 'stato--preparazione'}`}>
              {pagato ? 'Pagato online' : 'Da pagare al ritiro'}
            </p>
          )}
        </section>

        <p className="campo__aiuto">
          Questa pagina si aggiorna da sola. Problemi? Chiamaci al <a href={linkTelefono()}>{locale.telefono}</a>.
        </p>
        <Link to="/asporto" className="pulsante">Torna al menu</Link>
      </main>
      <Footer />
    </>
  )
}
