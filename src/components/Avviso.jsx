import { useEffect } from 'react'
import { Check } from 'lucide-react'
import './Avviso.css'

/**
 * Messaggio breve che compare sopra la barra in basso e sparisce da solo (es. "Aggiunto all'ordine").
 * La zona aria-live c'è sempre, così il lettore di schermo annuncia ogni nuovo messaggio.
 */
export default function Avviso({ messaggio, onFine, durata = 2600 }) {
  useEffect(() => {
    if (!messaggio) return
    const timer = setTimeout(onFine, durata)
    return () => clearTimeout(timer)
  }, [messaggio, onFine, durata])

  return (
    <div className="avviso-zona" role="status" aria-live="polite">
      {messaggio && (
        <p key={messaggio.id} className="avviso">
          <Check aria-hidden="true" size={18} strokeWidth={2.2} />
          {messaggio.testo}
        </p>
      )}
    </div>
  )
}
