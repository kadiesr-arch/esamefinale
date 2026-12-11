// Pagina provvisoria di ogni ruolo del personale (Step 2).
// Le schermate vere (comande, mappa tavoli, cassa) arrivano nello Step 3.
import { Link, Navigate, useParams } from 'react-router-dom'
import { ChefHat, CookingPot, Hourglass, LogOut, Martini, Pizza, Wallet } from 'lucide-react'
import Intestazione from '../../components/Intestazione.jsx'
import { RUOLI_STAFF } from '../../config/pin.js'
import { useSessioneStaff } from '../../hooks/useSessioneStaff.js'
import { puoAprire } from '../../data/accesso.js'
import NonTrovata from '../NonTrovata.jsx'
import './PaginaRuolo.css'

const INFO = {
  cassa: {
    Icona: Wallet,
    cosa: ['Conti aperti di tavoli, asporto e banco', 'Sconti in € o %, omaggi e annulli', 'Divisione alla romana, contanti e carta con resto', 'Report e chiusura di fine giornata'],
  },
  sala: {
    Icona: ChefHat,
    cosa: ['Mappa dei tavoli a forma di pizza', 'Aprire un tavolo con coperti e codice', 'Confermare gli ordini e mandarli ai reparti', 'Avvisi: chiamate del cliente e piatti pronti'],
  },
  pizza: {
    Icona: Pizza,
    cosa: ['Comande delle pizze, a colonne per stato', 'Avviso sonoro a ogni nuova comanda', 'Segnare un piatto come esaurito'],
  },
  cucina: {
    Icona: CookingPot,
    cosa: ['Comande di antipasti, primi e secondi, a colonne per stato', 'Avviso sonoro a ogni nuova comanda', 'Segnare un piatto come esaurito'],
  },
  bar: {
    Icona: Martini,
    cosa: ['Comande di bevande e dolci', 'Conto "banco" per chi consuma senza sedersi', 'Segnare un prodotto come esaurito'],
  },
}

export default function PaginaRuolo() {
  const { ruolo: idPagina } = useParams()
  const { ruolo, esci } = useSessioneStaff()
  const pagina = RUOLI_STAFF.find((r) => r.id === idPagina)

  if (!pagina) return <NonTrovata />
  // Non entrato, o ruolo senza permesso (es. la Pizzeria che apre la Cassa) → torna al PIN
  if (!ruolo) return <Navigate to="/staff" replace />
  if (!puoAprire(ruolo, pagina.id)) return <Navigate to={`/staff/${ruolo.id}`} replace />

  const { Icona, cosa } = INFO[pagina.id]
  const sottotitolo = ruolo.id === pagina.id ? pagina.nome : `${pagina.nome} · vista da ${ruolo.nome}`

  return (
    <>
      <Intestazione sottotitolo={sottotitolo} linkHome={false}>
        <button type="button" className="pulsante pagina-ruolo__esci" onClick={esci}>
          <LogOut aria-hidden="true" size={18} strokeWidth={1.8} />
          <span>Esci</span>
        </button>
      </Intestazione>

      {/* La Cassa è superuser: può passare alle pagine degli altri ruoli */}
      {ruolo.id === 'cassa' && (
        <nav className="pagina-ruolo__schede" aria-label="Ruoli">
          <ul>
            {RUOLI_STAFF.map((r) => (
              <li key={r.id}>
                <Link to={`/staff/${r.id}`} aria-current={r.id === pagina.id ? 'page' : undefined}>
                  {r.nome}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <main id="contenuto" className="pagina-ruolo">
        <div className="pagina-ruolo__titolo">
          <Icona aria-hidden="true" size={40} strokeWidth={1.4} />
          <h1>{pagina.nome}</h1>
        </div>

        <div className="pagina-ruolo__arrivo" role="status">
          <Hourglass aria-hidden="true" size={22} strokeWidth={1.6} />
          <p>Questa schermata è in arrivo nello Step 3.</p>
        </div>

        <section aria-labelledby="titolo-cosa">
          <h2 id="titolo-cosa">Cosa farà</h2>
          <ul className="pagina-ruolo__elenco">
            {cosa.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      </main>
    </>
  )
}
