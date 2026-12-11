import { useEffect, useRef, useState } from 'react'

/**
 * Animazione "comparsa allo scorrimento": restituisce [rif, visibile].
 * `visibile` diventa true la prima volta che l'elemento entra nello schermo.
 * Con "riduci movimento" attivo nel sistema (o senza IntersectionObserver) è subito visibile.
 */
export function useRivela(soglia = 0.15) {
  const rif = useRef(null)
  const [visibile, setVisibile] = useState(
    () => typeof window === 'undefined' || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    if (visibile || !rif.current) return
    const osservatore = new IntersectionObserver(
      ([voce]) => {
        if (voce.isIntersecting) {
          setVisibile(true)
          osservatore.disconnect()
        }
      },
      { threshold: soglia, rootMargin: '0px 0px -8% 0px' },
    )
    osservatore.observe(rif.current)
    return () => osservatore.disconnect()
  }, [visibile, soglia])

  return [rif, visibile]
}
