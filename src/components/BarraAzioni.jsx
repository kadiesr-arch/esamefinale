import { BellRing, ClipboardList, ReceiptText, ShoppingBag, SlidersHorizontal } from 'lucide-react'
import { ICONE_ORDINE } from '../config/icone.js'
import { euro } from '../utils/formato.js'
import './BarraAzioni.css'

/**
 * Barra fissa in basso (zona del pollice).
 * A sinistra le azioni secondarie, a destra il pulsante grande "Ordine" con conteggio e totale.
 * `alTavolo`: mostra Cameriere, Preconto e il riquadro del tavolo (non nell'asporto).
 */
export default function BarraAzioni({ alTavolo, tavolo, filtriAttivi, pezzi, totale, onAzione }) {
  const voci = [
    { id: 'filtri', nome: 'Filtra', Icona: SlidersHorizontal, segno: filtriAttivi > 0 ? filtriAttivi : null },
    alTavolo && { id: 'cameriere', nome: 'Cameriere', Icona: BellRing },
    { id: 'ordini', nome: 'I miei ordini', nomeBreve: 'Ordini', Icona: ClipboardList },
    alTavolo && { id: 'preconto', nome: 'Preconto', Icona: ReceiptText },
  ].filter(Boolean)

  return (
    <nav className="barra-azioni" aria-label="Azioni">
      <ul className="barra-azioni__voci">
        {voci.map(({ id, nome, nomeBreve, Icona, segno }) => (
          <li key={id}>
            <button
              type="button"
              className="barra-azioni__voce"
              onClick={() => onAzione(id)}
              aria-label={segno ? `${nome}, ${segno} attivi` : nome}
            >
              <span className="barra-azioni__icona">
                <Icona aria-hidden="true" size={22} strokeWidth={1.5} />
                {segno && <span className="barra-azioni__segno" aria-hidden="true">{segno}</span>}
              </span>
              <span className="barra-azioni__nome" aria-hidden="true">
                <span className="barra-azioni__nome-breve">{nomeBreve ?? nome}</span>
                <span className="barra-azioni__nome-lungo">{nome}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {alTavolo && tavolo && (
        <div className="barra-azioni__tavolo">
          <img src={ICONE_ORDINE.tavolo} alt="" width="40" height="40" />
          <span>
            <strong>Tavolo {tavolo.numero}</strong>
            <span>{tavolo.aperto === false ? 'Non aperto' : `${tavolo.coperti} coperti`}</span>
          </span>
        </div>
      )}

      <button
        type="button"
        className="barra-azioni__ordine"
        onClick={() => onAzione('carrello')}
        aria-label={pezzi > 0 ? `Il tuo ordine: ${pezzi} pezzi, ${euro(totale)}` : 'Il tuo ordine: vuoto'}
      >
        <span className="barra-azioni__icona">
          <ShoppingBag aria-hidden="true" size={22} strokeWidth={1.8} />
          {pezzi > 0 && <span className="barra-azioni__segno barra-azioni__segno--oro" aria-hidden="true">{pezzi}</span>}
        </span>
        <span className="barra-azioni__ordine-testi" aria-hidden="true">
          <span>Ordine</span>
          {pezzi > 0 && <strong>{euro(totale)}</strong>}
        </span>
      </button>
    </nav>
  )
}
