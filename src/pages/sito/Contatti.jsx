import { Mail, MapPin, Phone, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import LayoutSito from '../../components/LayoutSito.jsx'
import Orari from '../../components/Orari.jsx'
import { LOCALE, linkMappa } from '../../config/locale.js'
import { useTitolo } from '../../hooks/useTitolo.js'
import './PaginaInfo.css'

/** Contatti: indirizzo, telefono, email, orari. Al posto della mappa incorporata un link a Google Maps. */
export default function Contatti() {
  useTitolo('Contatti')

  return (
    <LayoutSito>
      <div className="sezione pagina-info">
        <p className="sezione__occhiello">Vieni a trovarci</p>
        <h1 className="sezione__titolo">Contatti</h1>

        <div className="pagina-info__colonne">
          <section className="pagina-info__riquadro" aria-labelledby="titolo-dove">
            <MapPin aria-hidden="true" size={28} strokeWidth={1.5} />
            <h2 id="titolo-dove">Dove siamo</h2>
            <address className="pagina-info__indirizzo">
              {LOCALE.nome}
              <br />
              {LOCALE.indirizzo}
              <br />
              {LOCALE.cap} {LOCALE.citta} · {LOCALE.quartiere}
            </address>
            <p className="pagina-info__secondario">{LOCALE.comeArrivare}</p>
            <a className="pulsante pulsante--largo" href={linkMappa()} target="_blank" rel="noopener noreferrer">
              <MapPin aria-hidden="true" size={20} strokeWidth={1.8} />
              Apri in Google Maps
              <span className="solo-sr"> (si apre in una nuova scheda)</span>
            </a>
          </section>

          <section className="pagina-info__riquadro" aria-labelledby="titolo-scrivici">
            <Phone aria-hidden="true" size={28} strokeWidth={1.5} />
            <h2 id="titolo-scrivici">Telefono ed email</h2>
            <p>Per prenotare un tavolo chiamaci: le prenotazioni si fanno solo per telefono.</p>
            <a className="pulsante pulsante--primario pulsante--largo" href={`tel:${LOCALE.telefonoLink}`}>
              <Phone aria-hidden="true" size={20} strokeWidth={1.8} />
              Chiama per prenotare · {LOCALE.telefono}
            </a>
            <a className="pulsante pulsante--largo" href={`mailto:${LOCALE.email}`}>
              <Mail aria-hidden="true" size={20} strokeWidth={1.8} />
              {LOCALE.email}
            </a>
            <p className="pagina-info__secondario">Vuoi mangiare a casa?</p>
            <Link to="/asporto" className="pulsante pulsante--largo">
              <ShoppingBag aria-hidden="true" size={20} strokeWidth={1.8} />
              Ordina d’asporto
            </Link>
          </section>

          <section className="pagina-info__riquadro" aria-labelledby="titolo-orari">
            <h2 id="titolo-orari">Orari</h2>
            <Orari />
            <p className="pagina-info__secondario">La cucina chiude mezz’ora prima della sala.</p>
          </section>
        </div>
      </div>
    </LayoutSito>
  )
}
