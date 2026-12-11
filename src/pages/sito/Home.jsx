import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MapPin, Phone, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import InfoPiatto from '../../components/InfoPiatto.jsx'
import LayoutSito from '../../components/LayoutSito.jsx'
import MessaggioStato from '../../components/MessaggioStato.jsx'
import Orari from '../../components/Orari.jsx'
import SchedaPiatto from '../../components/SchedaPiatto.jsx'
import { CONSIGLIATI, FOTO_HOME, LOCALE, linkMappa } from '../../config/locale.js'
import { piattiDisponibili, trovaPiatto } from '../../data/menu.js'
import { useMenu } from '../../hooks/useMenu.js'
import { useTitolo } from '../../hooks/useTitolo.js'
import './Home.css'

/** Home del sito pubblico: foto grande, piatti consigliati, orari, dove siamo e telefono. */
export default function Home() {
  useTitolo(null)
  const { fase, menu, riprova } = useMenu()
  const [piattoAperto, setPiattoAperto] = useState(null)

  const fotoHome = menu ? trovaPiatto(menu, FOTO_HOME) : null
  // Solo i consigliati ancora disponibili (un piatto esaurito sparisce anche qui)
  const consigliati = menu ? piattiDisponibili(menu).filter((p) => CONSIGLIATI.includes(p.codice)) : []

  return (
    <LayoutSito>
      {/* ---------- Foto grande con velo scuro ---------- */}
      <section className="home-eroe" aria-labelledby="titolo-home">
        {fotoHome?.foto && (
          <img
            className="home-eroe__foto"
            src={fotoHome.foto}
            srcSet={`${fotoHome.foto.replace('/foto/', '/foto/480/')} 480w, ${fotoHome.foto} 1008w`}
            sizes="100vw"
            alt={`Pizza ${fotoHome.nome} appena sfornata${fotoHome.descrizione ? `: ${fotoHome.descrizione.toLowerCase()}` : ''}`}
            width="1008"
            height="756"
            fetchPriority="high"
          />
        )}
        <div className="home-eroe__testi">
          <p className="home-eroe__occhiello">Dal {LOCALE.apertura} · {LOCALE.citta}</p>
          <h1 id="titolo-home">
            {LOCALE.nome}
            <span className="home-eroe__slogan">{LOCALE.slogan}</span>
          </h1>
          <p className="home-eroe__frase">
            Pizza romana sottile e scrocchiarella, supplì e la pasta della tradizione, come a casa.
          </p>
          <div className="home-eroe__azioni">
            <Link to="/asporto" className="pulsante pulsante--primario home-eroe__pulsante">
              <ShoppingBag aria-hidden="true" size={20} strokeWidth={1.8} />
              Ordina d’asporto
            </Link>
            <Link to="/menu" className="pulsante home-eroe__pulsante home-eroe__pulsante--chiaro">
              <UtensilsCrossed aria-hidden="true" size={20} strokeWidth={1.8} />
              Guarda il menu
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Piatti consigliati ---------- */}
      <section className="sezione" aria-labelledby="titolo-consigliati">
        <p className="sezione__occhiello">Dalla nostra cucina</p>
        <h2 id="titolo-consigliati" className="sezione__titolo">I piatti consigliati</h2>

        {fase === 'caricamento' && (
          <ul className="home-consigliati" aria-busy="true">
            <li className="solo-sr" role="status">Caricamento dei piatti…</li>
            {CONSIGLIATI.map((c) => (
              <li key={c} className="home-scheletro" aria-hidden="true" />
            ))}
          </ul>
        )}

        {fase === 'errore' && (
          <MessaggioStato
            tipo="errore"
            titolo="Non riusciamo a mostrare i piatti"
            azione={<button type="button" className="pulsante pulsante--primario" onClick={riprova}>Riprova</button>}
          >
            Controlla la connessione e riprova.
          </MessaggioStato>
        )}

        {fase === 'pronto' && consigliati.length === 0 && (
          <MessaggioStato titolo="Oggi i consigliati sono finiti">Dai un’occhiata al menu completo.</MessaggioStato>
        )}

        {fase === 'pronto' && consigliati.length > 0 && (
          <ul className="home-consigliati">
            {consigliati.map((p) => (
              <li key={p.codice}>
                <SchedaPiatto piatto={p} livelloTitolo={3} onApri={() => setPiattoAperto(p)} />
              </li>
            ))}
          </ul>
        )}

        <Link to="/menu" className="home-tutto-menu">
          Tutto il menu
          <ArrowRight aria-hidden="true" size={18} strokeWidth={1.8} />
        </Link>
      </section>

      {/* ---------- Orari, dove siamo, prenotazioni ---------- */}
      <div className="sezione home-info">
        <section className="home-riquadro" aria-labelledby="titolo-orari">
          <h2 id="titolo-orari" className="sezione__titolo">Orari</h2>
          <Orari />
        </section>

        <section className="home-riquadro" aria-labelledby="titolo-dove">
          <h2 id="titolo-dove" className="sezione__titolo">Dove siamo</h2>
          <address className="home-indirizzo">
            {LOCALE.indirizzo}
            <br />
            {LOCALE.cap} {LOCALE.citta} · {LOCALE.quartiere}
          </address>
          <p className="home-arrivare">{LOCALE.comeArrivare}</p>
          <a className="pulsante pulsante--largo" href={linkMappa()} target="_blank" rel="noopener noreferrer">
            <MapPin aria-hidden="true" size={20} strokeWidth={1.8} />
            Apri in Google Maps
            <span className="solo-sr"> (si apre in una nuova scheda)</span>
          </a>

          <h2 className="home-prenota__titolo">Prenota un tavolo</h2>
          <p>Le prenotazioni si fanno per telefono: rispondiamo negli orari di apertura.</p>
          <a className="pulsante pulsante--primario pulsante--largo" href={`tel:${LOCALE.telefonoLink}`}>
            <Phone aria-hidden="true" size={20} strokeWidth={1.8} />
            Chiama per prenotare · {LOCALE.telefono}
          </a>
        </section>
      </div>

      {menu && (
        <InfoPiatto
          piatto={piattoAperto}
          nomiAllergeni={menu.allergeni}
          onChiudi={() => setPiattoAperto(null)}
          azione={
            <Link to="/asporto" className="pulsante pulsante--primario pulsante--largo">
              <ShoppingBag aria-hidden="true" size={20} strokeWidth={1.8} />
              Ordina d’asporto
            </Link>
          }
        />
      )}
    </LayoutSito>
  )
}
