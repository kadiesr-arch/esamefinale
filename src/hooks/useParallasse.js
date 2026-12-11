import { useEffect, useRef } from 'react'

/**
 * Effetto profondità: l'elemento si sposta più lentamente dello scorrimento.
 * `velocita` 0.3 = la foto scorre al 30% (sembra più lontana). Disattivato con "riduci movimento".
 */
export function useParallasse(velocita = 0.3) {
  const rif = useRef(null)

  useEffect(() => {
    const el = rif.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let richiesta = 0
    const aggiorna = () => {
      richiesta = 0
      el.style.transform = `translate3d(0, ${window.scrollY * velocita}px, 0)`
    }
    const scorri = () => {
      if (!richiesta) richiesta = requestAnimationFrame(aggiorna)
    }
    aggiorna()
    window.addEventListener('scroll', scorri, { passive: true })
    return () => {
      window.removeEventListener('scroll', scorri)
      cancelAnimationFrame(richiesta)
    }
  }, [velocita])

  return rif
}
