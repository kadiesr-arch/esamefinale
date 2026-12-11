import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import './CaroselloSpecialita.css'

const INTERVALLO = 5000 // ms tra un giro e l'altro
const VISIBILI = 2 // schede visibili per lato

// Quanto dista la scheda i dalla scheda attiva, sul giro più corto (es. -1, 0, 2)
function distanza(i, attiva, totale) {
  let k = (((i - attiva) % totale) + totale) % totale
  if (k > totale / 2) k -= totale
  return k
}

const riduciMovimento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Carosello a ruota 3D: la scheda centrale è dritta, le laterali inclinate.
 * Gira da solo, si ferma con mouse/tocco/focus, fuori schermo o con il pulsante pausa.
 * Con "riduci movimento" diventa una fila ferma da scorrere a mano.
 */
export default function CaroselloSpecialita({ piatti }) {
  const totale = piatti.length
  const [attiva, setAttiva] = useState(0)
  const [inPausa, setInPausa] = useState(false) // pausa scelta dall'utente
  const [sospeso, setSospeso] = useState(false) // mouse sopra o focus dentro
  const [visibile, setVisibile] = useState(false)
  const [fermo] = useState(riduciMovimento)
  const radice = useRef(null)
  const tocco = useRef(null)

  const vai = useCallback((passo) => setAttiva((a) => (a + passo + totale) % totale), [totale])

  // Parte solo quando il carosello è sullo schermo
  useEffect(() => {
    const el = radice.current
    if (!el || !('IntersectionObserver' in window)) return setVisibile(true)
    const oss = new IntersectionObserver(([v]) => setVisibile(v.isIntersecting), { threshold: 0.3 })
    oss.observe(el)
    return () => oss.disconnect()
  }, [])

  // Giro automatico (verso destra: la scheda di sinistra arriva al centro)
  const gira = !fermo && !inPausa && !sospeso && visibile && totale > 1
  useEffect(() => {
    if (!gira) return
    const t = setInterval(() => {
      if (!document.hidden) vai(-1)
    }, INTERVALLO)
    return () => clearInterval(t)
  }, [gira, vai])

  if (totale === 0) return null

  // Scorrimento col dito
  const inizioTocco = (e) => {
    tocco.current = e.touches[0].clientX
    setSospeso(true)
  }
  const fineTocco = (e) => {
    const dx = e.changedTouches[0].clientX - (tocco.current ?? 0)
    if (Math.abs(dx) > 40) vai(dx > 0 ? -1 : 1)
    tocco.current = null
    setSospeso(false)
  }

  const tasti = (e) => {
    if (e.key === 'ArrowLeft') vai(-1)
    else if (e.key === 'ArrowRight') vai(1)
    else return
    e.preventDefault()
  }

  if (fermo) {
    return (
      <ul className="ruota-fila" aria-label="Specialità della casa">
        {piatti.map((p) => (
          <li key={p.codice} className="ruota__scheda ruota__scheda--fila">
            <Scheda piatto={p} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div
      ref={radice}
      className="ruota"
      role="region"
      aria-roledescription="carosello"
      aria-label="Specialità della casa"
      onMouseEnter={() => setSospeso(true)}
      onMouseLeave={() => setSospeso(false)}
      onFocus={() => setSospeso(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setSospeso(false)}
      onKeyDown={tasti}
    >
      <div className="ruota__palco" onTouchStart={inizioTocco} onTouchEnd={fineTocco} aria-live={gira ? 'off' : 'polite'}>
        {piatti.map((p, i) => {
          const k = distanza(i, attiva, totale)
          const lontana = Math.abs(k) > VISIBILI
          return (
            <div
              key={p.codice}
              className={`ruota__scheda${k === 0 ? ' ruota__scheda--centro' : ''}`}
              style={{ '--k': k, '--ak': Math.abs(k) }}
              role="group"
              aria-roledescription="scheda"
              aria-label={`${i + 1} di ${totale}`}
              aria-hidden={k !== 0}
              data-lontana={lontana || undefined}
              onClick={k !== 0 ? () => vai(k) : undefined}
            >
              <Scheda piatto={p} />
            </div>
          )
        })}
      </div>

      <div className="ruota__comandi">
        <button type="button" className="ruota__btn" onClick={() => vai(-1)} aria-label="Piatto precedente">
          <ChevronLeft aria-hidden="true" size={22} strokeWidth={1.8} />
        </button>
        <div className="ruota__punti">
          {piatti.map((p, i) => (
            <button
              key={p.codice}
              type="button"
              className="ruota__punto"
              aria-label={`Mostra ${p.nome}`}
              aria-current={i === attiva || undefined}
              onClick={() => setAttiva(i)}
            />
          ))}
        </div>
        <button type="button" className="ruota__btn" onClick={() => vai(1)} aria-label="Piatto successivo">
          <ChevronRight aria-hidden="true" size={22} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          className="ruota__btn"
          onClick={() => setInPausa((v) => !v)}
          aria-label={inPausa ? 'Riprendi lo scorrimento' : 'Metti in pausa lo scorrimento'}
          aria-pressed={inPausa}
        >
          {inPausa ? <Play aria-hidden="true" size={18} strokeWidth={1.8} /> : <Pause aria-hidden="true" size={18} strokeWidth={1.8} />}
        </button>
      </div>
    </div>
  )
}

function Scheda({ piatto }) {
  return (
    <>
      <img
        src={piatto.foto.replace('/foto/', '/foto/480/')}
        alt={`${piatto.nome}: ${piatto.descrizione}`}
        width="480"
        height="360"
        loading="lazy"
        decoding="async"
        draggable="false"
      />
      <div className="ruota__testi">
        <h3>{piatto.nome}</h3>
        <p>{piatto.descrizione}</p>
      </div>
    </>
  )
}
