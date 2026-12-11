import { Link } from 'react-router-dom'
import LayoutSito from '../../components/LayoutSito.jsx'
import { useTitolo } from '../../hooks/useTitolo.js'
import './PaginaInfo.css'

// Scorciatoie per provare l'app durante l'esame (raggiungibili dal piè di pagina)
const PROVE = [
  { to: '/tablet/5', nome: 'Tablet del tavolo 5', testo: 'Il tablet fisso sul tavolo: si ordina subito.' },
  { to: '/tavolo/5', nome: 'QR del tavolo 5', testo: 'Dal telefono: prima codice di 4 cifre e nome.' },
  { to: '/asporto', nome: 'Ordine d’asporto', testo: 'Dal sito: senza coperto né cameriere.' },
  { to: '/staff', nome: 'Area personale', testo: 'Cassa, Sala, Pizzeria, Cucina e Bar entrano con il PIN.' },
]

export default function Demo() {
  useTitolo('Demo per l’esame')

  return (
    <LayoutSito>
      <div className="sezione pagina-info pagina-info--stretta">
        <p className="sezione__occhiello">Progetto d’esame</p>
        <h1 className="sezione__titolo">Demo per l’esame</h1>
        <p>Scorciatoie per provare le schermate che un cliente vero raggiunge dal tablet, dal QR o dal sito.</p>
        <ul className="pagina-info__prove">
          {PROVE.map((p) => (
            <li key={p.to}>
              <Link to={p.to}>
                <strong>{p.nome}</strong>
                <span>{p.testo}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </LayoutSito>
  )
}
