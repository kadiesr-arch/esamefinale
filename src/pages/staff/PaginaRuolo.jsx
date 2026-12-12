// Pagina di ogni ruolo del personale: intestazione comune, schede della Cassa
// e il contenuto del ruolo (Sala, reparti).
import { Link, Navigate, useParams } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import Intestazione from '../../components/Intestazione.jsx'
import { RUOLI_STAFF } from '../../config/pin.js'
import { useSessioneStaff } from '../../hooks/useSessioneStaff.js'
import { puoAprire } from '../../data/accesso.js'
import NonTrovata from '../NonTrovata.jsx'
import PaginaCassa from './PaginaCassa.jsx'
import PaginaReparto from './PaginaReparto.jsx'
import PaginaSala from './PaginaSala.jsx'
import './PaginaRuolo.css'

export default function PaginaRuolo() {
  const { ruolo: idPagina } = useParams()
  const { ruolo, esci } = useSessioneStaff()
  const pagina = RUOLI_STAFF.find((r) => r.id === idPagina)

  if (!pagina) return <NonTrovata />
  // Non entrato, o ruolo senza permesso (es. la Pizzeria che apre la Cassa) → torna al PIN
  if (!ruolo) return <Navigate to="/staff" replace />
  if (!puoAprire(ruolo, pagina.id)) return <Navigate to={`/staff/${ruolo.id}`} replace />

  return (
    <>
      {/* In alto: chi è entrato (la pagina aperta si vede dal titolo e, per la Cassa, dalle schede) */}
      <Intestazione contesto={{ icona: ruolo.icona, titolo: ruolo.nome }} linkHome={false}>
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
                  <img src={r.icona} alt="" width="28" height="28" />
                  {r.nome}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <main id="contenuto" className={`pagina-ruolo${pagina.id === 'cassa' ? '' : ' pagina-ruolo--larga'}`}>
        <div className="pagina-ruolo__titolo">
          <img className="pagina-ruolo__icona" src={pagina.icona} alt="" width="88" height="88" />
          <h1>{pagina.nome}</h1>
        </div>

        {pagina.id === 'sala' && <PaginaSala />}
        {['pizza', 'cucina', 'bar'].includes(pagina.id) && <PaginaReparto key={pagina.id} reparto={pagina.id} />}
        {pagina.id === 'cassa' && <PaginaCassa />}
      </main>
    </>
  )
}
