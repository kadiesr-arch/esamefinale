import { Link } from 'react-router-dom'
import { Lock, MapPin, Phone, Mail } from 'lucide-react'
import Marchio from './Marchio.jsx'
import { VOCI_SITO } from '../config/sito.js'
import locale, { indirizzoCompleto, linkMappa, linkTelefono } from '../data/locale.js'
import { GIORNI, testoFasce } from '../utils/orari.js'
import './FooterSito.css'

const anno = new Date().getFullYear()

/** Piè di pagina del sito vetrina: contatti, orari, pagine, accesso del personale e note. */
export default function FooterSito() {
  return (
    <footer className="footer-sito">
      <div className="footer-sito__colonne">
        <section className="footer-sito__marchio" aria-label="Er Forno">
          <p className="footer-sito__nome">
            <Marchio dimensione={48} />
            <span>
              {locale.nome}
              <small>{locale.sottotitolo}</small>
            </span>
          </p>
          <p>{locale.slogan}</p>
        </section>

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

        <nav aria-labelledby="f-pagine">
          <h2 id="f-pagine">Pagine</h2>
          <ul className="footer-sito__pagine">
            {VOCI_SITO.map((v) => (
              <li key={v.to}>
                <Link to={v.to}>{v.nome}</Link>
              </li>
            ))}
            <li>
              <Link to="/asporto">Ordina d’asporto</Link>
            </li>
            <li>
              <Link to="/staff" className="footer-sito__staff">
                <Lock aria-hidden="true" size={14} strokeWidth={1.8} /> Area personale
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="footer-sito__note">
        <p>Le immagini dei piatti sono illustrative e generate con l’intelligenza artificiale. Foto del locale: Pexels.</p>
        <p>Progetto d’esame: «{locale.nome}» è un locale di fantasia, indirizzo e contatti non sono reali.</p>
        <p>
          © {anno} {locale.nome}
        </p>
      </div>
    </footer>
  )
}
