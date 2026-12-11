import { Link } from 'react-router-dom'
import { Flame, Leaf, Wheat } from 'lucide-react'
import LayoutSito from '../../components/LayoutSito.jsx'
import { LOCALE } from '../../config/locale.js'
import { useTitolo } from '../../hooks/useTitolo.js'
import logo from '../../assets/logo/logo-er-forno.svg'
import logoScuro from '../../assets/logo/logo-er-forno-scuro.svg'
import './PaginaInfo.css'

// Storia e punti di forza: testi di fantasia (dichiarati nel piè di pagina)
const PUNTI = [
  {
    Icona: Wheat,
    titolo: 'Impasto a lunga lievitazione',
    testo: 'Farine macinate a pietra e 48 ore di riposo: la base sottile resta leggera e scrocchiarella.',
  },
  {
    Icona: Flame,
    titolo: 'Forno a legna',
    testo: 'Lo stesso forno dal primo giorno. Ogni pizza esce in pochi minuti, con il bordo appena bruciacchiato.',
  },
  {
    Icona: Leaf,
    titolo: 'Cucina romana di stagione',
    testo: 'Carciofi, fiori di zucca, pecorino e guanciale dai produttori del Lazio, quando è il loro momento.',
  },
]

const anni = new Date().getFullYear() - LOCALE.apertura

export default function ChiSiamo() {
  useTitolo('Chi siamo')

  return (
    <LayoutSito>
      <div className="sezione pagina-info">
        <div className="pagina-info__apertura">
          <img className="logo-chiaro pagina-info__logo" src={logo} alt="Logo di Er Forno, pizzeria e trattoria a Roma" width="140" height="140" />
          <img className="logo-scuro pagina-info__logo" src={logoScuro} alt="Logo di Er Forno, pizzeria e trattoria a Roma" width="140" height="140" />
          <div>
            <p className="sezione__occhiello">La nostra storia</p>
            <h1 className="sezione__titolo">Chi siamo</h1>
          </div>
        </div>

        <div className="pagina-info__testo">
          <p>
            {LOCALE.nome} apre nel {LOCALE.apertura} in un vicolo di {LOCALE.quartiere}: un forno a legna, dieci tavoli
            e le ricette di famiglia. Da {anni} anni facciamo la pizza romana come piace a noi, bassa e croccante,
            e la cucina di casa: supplì, carbonara, cacio e pepe, coda alla vaccinara.
          </p>
          <p>
            Oggi si ordina anche dal tablet al tavolo o con il QR dal telefono, e si può prendere tutto d’asporto.
            La sostanza però non cambia: ingredienti buoni, porzioni oneste e un sorriso in sala.
          </p>
        </div>

        <ul className="pagina-info__punti">
          {PUNTI.map(({ Icona, titolo, testo }) => (
            <li key={titolo} className="pagina-info__riquadro">
              <Icona aria-hidden="true" size={28} strokeWidth={1.5} />
              <h2>{titolo}</h2>
              <p>{testo}</p>
            </li>
          ))}
        </ul>

        <div className="pagina-info__azioni">
          <Link to="/menu" className="pulsante pulsante--primario">Guarda il menu</Link>
          <Link to="/contatti" className="pulsante">Come trovarci</Link>
        </div>
      </div>
    </LayoutSito>
  )
}
