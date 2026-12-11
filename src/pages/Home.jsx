// Home provvisoria (Step 2, pezzo 1): il sito pubblico vero arriva nel pezzo 3.
// Per ora serve a raggiungere comodamente le schermate d'ordine da provare.
import { Link } from 'react-router-dom'
import Footer from '../components/Footer.jsx'
import Intestazione from '../components/Intestazione.jsx'
import logo from '../assets/logo/logo-er-forno.svg'
import logoScuro from '../assets/logo/logo-er-forno-scuro.svg'
import './PaginaSemplice.css'

const PROVE = [
  { to: '/tablet/5', nome: 'Tablet del tavolo 5', testo: 'Il tablet fisso sul tavolo: si ordina subito.' },
  { to: '/tavolo/5', nome: 'QR del tavolo 5', testo: 'Dal telefono: prima codice di 4 cifre e nome.' },
  { to: '/asporto', nome: 'Ordine d’asporto', testo: 'Dal sito: senza coperto né cameriere.' },
  { to: '/staff', nome: 'Area personale', testo: 'Cassa, Sala, Pizzeria, Cucina e Bar entrano con il PIN.' },
]

export default function Home() {
  return (
    <>
      <a className="salta-contenuto" href="#contenuto">Salta al contenuto</a>
      <Intestazione />
      <main id="contenuto" className="pagina-semplice">
        <img className="logo-chiaro pagina-semplice__logo" src={logo} alt="Logo Er Forno, pizzeria e trattoria a Roma" width="160" height="160" />
        <img className="logo-scuro pagina-semplice__logo" src={logoScuro} alt="Logo Er Forno, pizzeria e trattoria a Roma" width="160" height="160" />
        <p className="pagina-semplice__occhiello">Step 2 · Mockup</p>
        <h1>Er Forno</h1>
        <p>Il sito pubblico arriva più avanti. Intanto puoi provare le schermate d’ordine e l’accesso del personale:</p>
        <ul className="pagina-semplice__prove">
          {PROVE.map((p) => (
            <li key={p.to}>
              <Link to={p.to}>
                <strong>{p.nome}</strong>
                <span>{p.testo}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  )
}
