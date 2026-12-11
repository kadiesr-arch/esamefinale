import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import FooterSito from '../../components/FooterSito.jsx'
import IntestazioneSito from '../../components/IntestazioneSito.jsx'
import './Sito.css'

/** Struttura comune delle pagine del sito vetrina: intestazione, contenuto, footer. */
export default function LayoutSito() {
  const { pathname, hash } = useLocation()

  // Cambiando pagina si riparte dall'alto (tranne i link a un punto della pagina, es. /menu#pizze)
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0 })
  }, [pathname, hash])

  return (
    <div className="sito">
      <a className="salta-contenuto" href="#contenuto">Salta al contenuto</a>
      <IntestazioneSito sopraFoto={pathname === '/'} />
      <main id="contenuto" tabIndex={-1}>
        <Outlet />
      </main>
      <FooterSito />
    </div>
  )
}
