import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import './CaroselloSpecialita.css'

const SECONDI_PER_SCHEDA = 4 // velocità del giro continuo
const VISIBILI = 2 // schede visibili per lato

// Quanto dista la scheda i dalla posizione della ruota, sul giro più corto (es. -1.3, 0, 2)
function distanza(i, posizione, totale) {
  let k = (((i - posizione) % totale) + totale) % totale
  if (k > totale / 2) k -= totale
  return k
}

// "Riduci movimento": segue l'impostazione anche se cambia con la pagina aperta
const QUERY_MOVIMENTO = '(prefers-reduced-motion: reduce)'
const leggiMovimento = () => window.matchMedia?.(QUERY_MOVIMENTO).matches ?? false
const ascoltaMovimento = (avvisa) => {
  const mq = window.matchMedia?.(QUERY_MOVIMENTO)
  mq?.addEventListener('change', avvisa)
  return () => mq?.removeEventListener('change', avvisa)
}

/**
 * Carosello a ruota 3D: la scheda centrale è dritta, le laterali inclinate.
 * Gira da solo, si ferma con mouse/tocco/focus, fuori schermo o con il pulsante pausa.
 * Con "riduci movimento" diventa una fila ferma da scorrere a mano.
 */
export default function CaroselloSpecialita({ piatti }) {
  const totale = piatti.length
  const [attiva, setAttiva] = useState(0)
  const [inPausa, setInPausa] = useState(false) // pausa scelta dall'utente
  const [sospeso, setSospeso] = useState(false) // mouse sopra, dito o focus dentro
  const [visibile, setVisibile] = useState(false)
  const fermo = useSyncExternalStore(ascoltaMovimento, leggiMovimento, () => false)
  const radice = useRef(null)
  const schede = useRef([])
  const pos = useRef(0) // posizione continua della ruota (in schede)
  const meta = useRef(null) // dove deve arrivare dopo un comando
  const tocco = useRef(null)

  // Comandi: la ruota scivola morbida fino alla scheda scelta
  const vai = useCallback((passo) => {
    meta.current = Math.round(meta.current ?? pos.current) + passo
  }, [])
  const mostra = useCallback(
    (i) => {
      const base = meta.current ?? pos.current
      meta.current = base + distanza(i, base, totale)
    },
    [totale],
  )

  // Parte solo quando il carosello è sullo schermo
  useEffect(() => {
    const el = radice.current
    if (!el || !('IntersectionObserver' in window)) return setVisibile(true)
    const oss = new IntersectionObserver(([v]) => setVisibile(v.isIntersecting), { threshold: 0.2 })
    oss.observe(el)
    return () => oss.disconnect()
  }, [fermo]) // si riaggancia quando la ruota ricompare

  // Movimento continuo: un fotogramma alla volta, senza ridisegnare React
  const automatico = !inPausa && !sospeso
  useEffect(() => {
    if (fermo || !visibile || totale === 0) return
    let id
    let prima = performance.now()
    const passo = (ora) => {
      const dt = Math.min(ora - prima, 64) / 1000
      prima = ora
      if (meta.current !== null) {
        const diff = meta.current - pos.current
        pos.current += diff * Math.min(1, dt * 6)
        if (Math.abs(diff) < 0.002) {
          pos.current = meta.current
          meta.current = null
        }
      } else if (automatico && !document.hidden) {
        pos.current -= dt / SECONDI_PER_SCHEDA // gira verso destra
      }
      schede.current.forEach((el, i) => {
        if (!el) return
        const k = distanza(i, pos.current, totale)
        el.style.setProperty('--k', k.toFixed(4))
        el.style.setProperty('--ak', Math.abs(k).toFixed(4))
        el.style.zIndex = String(100 - Math.round(Math.abs(k) * 10))
        el.toggleAttribute('data-lontana', Math.abs(k) > VISIBILI + 0.4)
      })
      const centro = (((Math.round(pos.current) % totale) + totale) % totale)
      setAttiva((a) => (a === centro ? a : centro))
      id = requestAnimationFrame(passo)
    }
    id = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(id)
  }, [fermo, visibile, automatico, totale])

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
      <div className="ruota__palco" onTouchStart={inizioTocco} onTouchEnd={fineTocco} aria-live={automatico ? 'off' : 'polite'}>
        {piatti.map((p, i) => (
          <div
            key={p.codice}
            ref={(el) => (schede.current[i] = el)}
            className={`ruota__scheda${i === attiva ? ' ruota__scheda--centro' : ''}`}
            style={{ '--k': distanza(i, 0, totale), '--ak': Math.abs(distanza(i, 0, totale)) }}
            role="group"
            aria-roledescription="scheda"
            aria-label={`${i + 1} di ${totale}`}
            aria-hidden={i !== attiva}
            onClick={i !== attiva ? () => mostra(i) : undefined}
          >
            <Scheda piatto={p} />
          </div>
        ))}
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
              onClick={() => mostra(i)}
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
        <p>{piatto.descrizioneBreve ?? piatto.descrizione}</p>
      </div>
    </>
  )
}
