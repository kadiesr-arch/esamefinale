// Piè di pagina comune: dati del locale e avvisi (foto generate con AI, dati di fantasia).
// Con `linkSito` (pagine del sito pubblico) mostra anche contatti e i link ad Area personale e Demo;
// nella schermata d'ordine resta la versione corta (sul tablet del tavolo il cliente non deve uscire).
import { Link } from 'react-router-dom'
import { LOCALE } from '../config/locale.js'
import './Footer.css'

const anno = new Date().getFullYear()

export default function Footer({ linkSito = false }) {
  const { nome, sottotitolo, quartiere, citta } = LOCALE

  return (
    <footer className="footer">
      <p className="footer-locale">
        <strong>{nome}</strong> · {sottotitolo} · {quartiere}, {citta}
      </p>

      {linkSito && (
        <>
          <p>
            {LOCALE.indirizzo}, {LOCALE.cap} {citta} ·{' '}
            <a href={`tel:${LOCALE.telefonoLink}`}>{LOCALE.telefono}</a>
          </p>
          <ul className="footer-link">
            <li>
              <Link to="/staff">Area personale</Link>
            </li>
            <li>
              <Link to="/demo">Demo per l’esame</Link>
            </li>
          </ul>
        </>
      )}

      <p className="footer-nota">
        Le immagini dei piatti sono illustrative e generate con l'intelligenza artificiale.
        {linkSito && ' Indirizzo, telefono, email, orari e storia del locale sono di fantasia (progetto d’esame).'}
      </p>
      <p className="footer-copy">© {anno} {nome}</p>
    </footer>
  )
}
