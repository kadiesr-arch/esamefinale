import { useStatoApertura } from '../hooks/useStatoApertura.js'
import './StatoApertura.css'

/** Etichetta "Aperto ora · chiude alle 15:00" (verde) o "Chiuso · apre alle 19:00" (grigia). */
export default function StatoApertura({ chiara = false }) {
  const { aperto, testo } = useStatoApertura()
  return (
    <p className={`stato-apertura${aperto ? ' stato-apertura--aperto' : ''}${chiara ? ' stato-apertura--chiara' : ''}`}>
      <span className="stato-apertura__punto" aria-hidden="true" />
      {testo}
    </p>
  )
}
