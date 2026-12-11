import { BookOpenText, Moon, Sun } from 'lucide-react'
import { useDislessia, useTema } from '../hooks/usePreferenze.js'
import './InterruttoriAccessibilita.css'

/**
 * I due switch richiesti: tema scuro e lettura facilitata. Vanno nell'intestazione.
 * `area="sito"` per il sito vetrina, che ricorda il suo tema a parte.
 */
export default function InterruttoriAccessibilita({ area = 'gestionale' }) {
  const { tema, alterna: alternaTema } = useTema(area)
  const { attiva: dislessia, alterna: alternaDislessia } = useDislessia()
  const scuro = tema === 'scuro'

  return (
    <div className="interruttori" role="group" aria-label="Preferenze di lettura">
      <button
        type="button"
        className="interruttore"
        onClick={alternaDislessia}
        aria-pressed={dislessia}
        aria-label="Lettura facilitata"
        title={dislessia ? 'Disattiva lettura facilitata' : 'Attiva lettura facilitata'}
      >
        <BookOpenText aria-hidden="true" size={20} strokeWidth={1.8} />
      </button>
      <button
        type="button"
        className="interruttore"
        onClick={alternaTema}
        aria-pressed={scuro}
        aria-label="Tema scuro"
        title={scuro ? 'Passa al tema chiaro' : 'Passa al tema scuro'}
      >
        {scuro ? <Sun aria-hidden="true" size={20} strokeWidth={1.8} /> : <Moon aria-hidden="true" size={20} strokeWidth={1.8} />}
      </button>
    </div>
  )
}
