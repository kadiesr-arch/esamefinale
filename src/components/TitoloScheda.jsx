import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const BASE = 'Er Forno'
const PREDEFINITO = 'Er Forno · Pizzeria e Trattoria a Roma'

// Indirizzo → titolo della scheda del browser
const TITOLI = [
  [/^\/$/, PREDEFINITO],
  [/^\/menu$/, 'Menu'],
  [/^\/chi-siamo$/, 'Chi siamo'],
  [/^\/galleria$/, 'Galleria'],
  [/^\/contatti$/, 'Contatti'],
  [/^\/prenota$/, 'Prenota un tavolo'],
  [/^\/asporto\/ordine\//, 'Il tuo ordine d’asporto'],
  [/^\/asporto$/, 'Ordina d’asporto'],
  [/^\/(tablet|tavolo)\/(\d+)/, (m) => `Ordina al tavolo ${m[2]}`],
  [/^\/staff$/, 'Accesso personale'],
  [/^\/staff\//, 'Gestionale'],
]

/** Cambia il titolo della scheda in base alla pagina aperta. Non disegna nulla. */
export default function TitoloScheda() {
  const { pathname } = useLocation()

  useEffect(() => {
    let titolo = 'Pagina non trovata'
    for (const [regola, valore] of TITOLI) {
      const m = pathname.match(regola)
      if (m) {
        titolo = typeof valore === 'function' ? valore(m) : valore
        break
      }
    }
    document.title = titolo === PREDEFINITO ? titolo : `${titolo} · ${BASE}`
  }, [pathname])

  return null
}
