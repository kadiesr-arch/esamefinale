import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Footer from './Footer.jsx'
import Intestazione from './Intestazione.jsx'
import NavigazioneSito from './NavigazioneSito.jsx'
import './LayoutSito.css'

/**
 * Cornice comune delle pagine del sito pubblico (Home, Menu, Chi siamo, Contatti, Demo):
 * link "Salta al contenuto", intestazione con il menu del sito, contenuto e piè di pagina completo.
 */
export default function LayoutSito({ children, className = '' }) {
  const { pathname } = useLocation()

  // Cambiando pagina si riparte dall'alto
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="sito">
      <a className="salta-contenuto" href="#contenuto">Salta al contenuto</a>
      <Intestazione>
        <NavigazioneSito />
      </Intestazione>
      <main id="contenuto" className={`sito__contenuto ${className}`} tabIndex={-1}>
        {children}
      </main>
      <Footer linkSito />
    </div>
  )
}
