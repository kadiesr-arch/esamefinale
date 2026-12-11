import { ICONE_ORDINE } from '../../config/icone.js'
import { etichettaOrdine, minutiFa, ora, oraRitiro } from '../../utils/formato.js'
import './SchedaComanda.css'

/**
 * Scheda di una comanda (o di un giro da confermare): chi, quando, piatti con note.
 * `children` sono i pulsanti d'azione.
 */
export default function SchedaComanda({ ordine, adesso, nuova = false, children }) {
  const pezzi = ordine.righe.reduce((s, r) => s + r.quantita, 0)
  const data = ordine.creata ?? ordine.creato
  return (
    <article className={`comanda${nuova ? ' comanda--nuova' : ''}`} aria-label={`${etichettaOrdine(ordine)}, ${pezzi} pezzi`}>
      <header className="comanda__testa">
        <img src={ordine.tipo === 'asporto' ? ICONE_ORDINE.asporto : ICONE_ORDINE.tavolo} alt="" width="36" height="36" />
        <h3>{etichettaOrdine(ordine)}</h3>
        <p className="comanda__ora">
          <time dateTime={data}>{ora(data)}</time>
          <span> · {minutiFa(data, adesso)}</span>
        </p>
        {ordine.tipo === 'asporto' && ordine.ritiro && (
          <p className="comanda__ritiro">
            Ritiro <strong>{oraRitiro(ordine.ritiro)}</strong>
            {ordine.pagato != null && <span className={`stato ${ordine.pagato ? 'stato--pronta' : 'stato--preparazione'}`}>{ordine.pagato ? 'Pagato' : 'Da pagare'}</span>}
          </p>
        )}
      </header>
      <ul className="comanda__righe">
        {ordine.righe.map((r) => (
          <li key={r.id}>
            <strong className="comanda__qta">{r.quantita}×</strong>
            <span>
              {r.nome}
              {r.note && <span className="comanda__nota">{r.note}</span>}
            </span>
          </li>
        ))}
      </ul>
      {children && <div className="comanda__azioni">{children}</div>}
    </article>
  )
}
