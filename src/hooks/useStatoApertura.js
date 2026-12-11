import { useEffect, useState } from 'react'
import locale from '../data/locale.js'
import { statoApertura } from '../utils/orari.js'

/** "Aperto ora / Chiuso" aggiornato ogni minuto. */
export function useStatoApertura() {
  const [stato, setStato] = useState(() => statoApertura(locale.orari))
  useEffect(() => {
    const t = setInterval(() => setStato(statoApertura(locale.orari)), 60_000)
    return () => clearInterval(t)
  }, [])
  return stato
}
