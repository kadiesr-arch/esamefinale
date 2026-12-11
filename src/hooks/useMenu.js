import { useCallback, useEffect, useState } from 'react'
import { caricaMenu } from '../data/menu.js'

/**
 * Carica il menu e ne segue lo stato: 'caricamento' → 'pronto' oppure 'errore'.
 * `riprova` serve al pulsante "Riprova" del messaggio di errore.
 */
export function useMenu() {
  const [stato, setStato] = useState({ fase: 'caricamento', menu: null })
  const [tentativo, setTentativo] = useState(0)

  useEffect(() => {
    let attivo = true
    caricaMenu()
      .then((menu) => attivo && setStato({ fase: 'pronto', menu }))
      .catch(() => attivo && setStato({ fase: 'errore', menu: null }))
    return () => {
      attivo = false
    }
  }, [tentativo])

  const riprova = useCallback(() => {
    setStato({ fase: 'caricamento', menu: null })
    setTentativo((t) => t + 1)
  }, [])

  return { ...stato, riprova }
}
