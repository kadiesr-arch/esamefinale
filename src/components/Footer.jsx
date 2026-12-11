// Piè di pagina comune: dati del locale e avviso sulle foto dei piatti generate con AI.
import menu from '../data/menu.json'
import './Footer.css'

const anno = new Date().getFullYear()

export default function Footer() {
  const { nome, sottotitolo, quartiere, citta } = menu.locale

  return (
    <footer className="footer">
      <p className="footer-locale">
        <strong>{nome}</strong> · {sottotitolo} · {quartiere}, {citta}
      </p>
      <p className="footer-nota">
        Le immagini dei piatti sono illustrative e generate con l'intelligenza artificiale.
      </p>
      <p className="footer-copy">© {anno} {nome}</p>
    </footer>
  )
}
