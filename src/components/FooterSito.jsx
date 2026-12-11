import { Link } from 'react-router-dom'
import { Lock, Mail, MapPin, Phone } from 'lucide-react'
import { VOCI_SITO } from '../config/sito.js'
import locale, { indirizzoCompleto, linkMappa, linkTelefono } from '../data/locale.js'
import { GIORNI, testoFasce } from '../utils/orari.js'
import logo from '../assets/logo/logo-er-forno.svg'
import './FooterSito.css'

const anno = new Date().getFullYear()

/**
 * Piè di pagina del sito vetrina: fascia rosso vino con il logo grande al centro,
 * voci in riga, poi contatti e orari, accesso del personale e note.
 */
export default function FooterSito() {
  return (
    <footer className="footer-sito">
      <div className="footer-sito__centro">
        <img className="footer-sito__logo" src={logo} alt="Er Forno, pizzeria e trattoria a Roma" width="150" height="150" loading="lazy" />
        <nav aria-label="Pagine del sito (piè di pagina)">
          <ul className="footer-sito__voci">
            {VOCI_SITO.map((v) => (
              <li key={v.to}>
                <Link to={v.to}>{v.nome}</Link>
              </li>
            ))}
            <li>
              <Link to="/asporto">Ordina d’asporto</Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="footer-sito__colonne">
        <section aria-labelledby="f-dove">
          <h2 id="f-dove">Dove siamo</h2>
          <ul className="footer-sito__contatti">
            <li>
              <MapPin aria-hidden="true" size={18} strokeWidth={1.6} />
              <a href={linkMappa()} target="_blank" rel="noopener noreferrer">
                {indirizzoCompleto()} <span className="solo-sr">(apre Google Maps in una nuova scheda)</span>
              </a>
            </li>
            <li>
              <Phone aria-hidden="true" size={18} strokeWidth={1.6} />
              <a href={linkTelefono()}>{locale.telefono}</a>
            </li>
            <li>
              <Mail aria-hidden="true" size={18} strokeWidth={1.6} />
              <a href={`mailto:${locale.email}`}>{locale.email}</a>
            </li>
          </ul>
        </section>

        <section aria-labelledby="f-orari">
          <h2 id="f-orari">Orari</h2>
          <dl className="footer-sito__orari">
            {GIORNI.map(([id, nome]) => (
              <div key={id}>
                <dt>{nome}</dt>
                <dd>{testoFasce(locale.orari[id])}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <div className="footer-sito__note">
        <p>Le immagini dei piatti sono illustrative e generate con l’intelligenza artificiale. Foto del locale: Pexels. Video della Home generato con l’intelligenza artificiale.</p>
        <p>Progetto d’esame: «{locale.nome}» è un locale di fantasia, indirizzo e contatti non sono reali.</p>
        <p className="footer-sito__fondo">
          <span>
            © {anno} {locale.nome}
          </span>
          <Link to="/staff" className="footer-sito__staff">
            <Lock aria-hidden="true" size={14} strokeWidth={1.8} /> Area personale
          </Link>
        </p>
      </div>
    </footer>
  )
}
