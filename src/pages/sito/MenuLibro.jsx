import { useCallback, useEffect, useRef, useState } from 'react'
import { PageFlip } from 'page-flip/dist/js/page-flip.module.js'
import 'page-flip/src/Style/stPageFlip.css'
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react'
import menu from '../../data/menu.json'
import logo from '../../assets/logo/logo-er-forno.svg'
import { euro } from '../../utils/formato.js'
import './MenuLibro.css'

const PER_PAGINA = 5

// Foto grande che apre ogni categoria
const FOTO_CATEGORIA = {
  pizze: 'PZ-01',
  antipasti: 'AN-01',
  primi: 'PR-01',
  secondi: 'SE-02',
  dolci: 'DO-02',
  bevande: 'BE-08',
}

// Sigle delle etichette sulla carta; `nome` è quello letto dal lettore di schermo
const ETICHETTE = {
  vegetariano: { sigla: 'V', nome: 'vegetariano' },
  vegano: { sigla: 'VG', nome: 'vegano' },
  piccante: { sigla: '🌶', nome: 'piccante' },
}

/** Divide una lista in gruppi da `n`. */
const aGruppi = (lista, n) => Array.from({ length: Math.ceil(lista.length / n) }, (_, i) => lista.slice(i * n, i * n + n))

/** Prepara l'elenco delle pagine del libro e la pagina d'inizio di ogni categoria. */
function preparaPagine() {
  const pagine = [{ tipo: 'copertina' }, { tipo: 'benvenuto' }]
  const inizio = {}
  for (const c of menu.categorie) {
    const piatti = menu.piatti.filter((p) => p.categoria === c.id && p.disponibile !== false)
    inizio[c.id] = pagine.length
    pagine.push({ tipo: 'apertura', categoria: c })
    aGruppi(piatti, PER_PAGINA).forEach((gruppo, i, tutti) =>
      pagine.push({ tipo: 'piatti', categoria: c, piatti: gruppo, parte: tutti.length > 1 ? `${i + 1}/${tutti.length}` : '' }),
    )
  }
  // Con la quarta di copertina il totale deve essere pari, così il libro si chiude bene
  if ((pagine.length + 1) % 2 === 1) pagine.push({ tipo: 'vuota' })
  pagine.push({ tipo: 'retro' })
  return { pagine, inizio }
}

const { pagine: PAGINE, inizio: INIZIO } = preparaPagine()

const COLORI_NASTRI = ['vino', 'oro', 'salvia', 'bruno', 'rosa', 'blu']

/** "Riduci movimento" attivo nel sistema? */
const menoMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Fruscio di carta generato dal browser (Web Audio): un breve rumore filtrato che sale e si spegne.
 * Niente file audio da scaricare.
 */
function fruscio(contesto) {
  const durata = 0.38
  const campioni = Math.floor(contesto.sampleRate * durata)
  const buffer = contesto.createBuffer(1, campioni, contesto.sampleRate)
  const dati = buffer.getChannelData(0)
  for (let i = 0; i < campioni; i++) dati[i] = Math.random() * 2 - 1

  const fonte = contesto.createBufferSource()
  fonte.buffer = buffer
  const filtro = contesto.createBiquadFilter()
  filtro.type = 'bandpass'
  filtro.frequency.value = 2200 + Math.random() * 1200
  filtro.Q.value = 0.8
  const volume = contesto.createGain()
  const ora = contesto.currentTime
  volume.gain.setValueAtTime(0.0001, ora)
  volume.gain.exponentialRampToValueAtTime(0.18, ora + 0.06)
  volume.gain.exponentialRampToValueAtTime(0.0001, ora + durata)

  fonte.connect(filtro).connect(volume).connect(contesto.destination)
  fonte.start(ora)
  fonte.stop(ora + durata)
}

/** Il contenuto di una pagina (solo testo e immagini: viene copiato dentro il libro). */
function Pagina({ pagina, numero }) {
  const duro = pagina.tipo === 'copertina' || pagina.tipo === 'retro'
  return (
    <div className={`foglio foglio--${pagina.tipo}`} data-density={duro ? 'hard' : 'soft'}>
      {pagina.tipo === 'copertina' && (
        <div className="foglio__copertina">
          <img src={logo} alt="" width="190" height="190" />
          <p className="foglio__titolo-copertina">Il Menu</p>
          <p className="foglio__sotto">Pizzeria · Trattoria · Trastevere</p>
          <p className="foglio__invito">Sfoglia →</p>
        </div>
      )}

      {pagina.tipo === 'benvenuto' && (
        <div className="foglio__testo">
          <p className="foglio__occhiello">Benvenuti da Er Forno</p>
          <h2>La nostra carta</h2>
          <p>
            Pizza romana bassa e scrocchiarella, cotta nel forno a legna. In cucina i piatti della tradizione romana; i
            dolci li facciamo noi, ogni giorno.
          </p>
          <ul className="foglio__indice">
            {menu.categorie.map((c) => (
              <li key={c.id}>
                <span>{c.nome}</span>
                <span className="foglio__puntini" />
                <span>{INIZIO[c.id] + 1}</span>
              </li>
            ))}
          </ul>
          <p className="foglio__nota">
            Coperto {euro(menu.coperto)} · pane fatto in casa incluso.
            <br />V vegetariano · VG vegano · 🌶 piccante. Allergeni: chiedi al personale.
          </p>
        </div>
      )}

      {pagina.tipo === 'apertura' && (
        <div className="foglio__apertura">
          {(() => {
            const p = menu.piatti.find((x) => x.codice === FOTO_CATEGORIA[pagina.categoria.id])
            return p ? <img src={p.foto} alt="" width="1008" height="756" loading="lazy" /> : null
          })()}
          <div className="foglio__apertura-testi">
            {pagina.categoria.icona && <img className="foglio__icona" src={pagina.categoria.icona} alt="" width="72" height="72" />}
            <h2>{pagina.categoria.nome}</h2>
            <p>{pagina.categoria.descrizione}</p>
          </div>
        </div>
      )}

      {pagina.tipo === 'piatti' && (
        <div className="foglio__testo">
          <p className="foglio__occhiello">
            {pagina.categoria.nome} {pagina.parte && <span>· {pagina.parte}</span>}
          </p>
          <ul className="foglio__piatti">
            {pagina.piatti.map((p) => (
              <li key={p.codice}>
                <img src={p.foto.replace('/foto/', '/foto/480/')} alt="" width="75" height="56" loading="lazy" />
                <div>
                  <p className="foglio__riga">
                    <span className="foglio__nome">{p.nome}</span>
                    <span className="foglio__puntini" />
                    <span className="foglio__prezzo">{euro(p.prezzo)}</span>
                  </p>
                  <p className="foglio__ingredienti">
                    {p.descrizione}
                    {p.etichette
                      .filter((e) => ETICHETTE[e])
                      .map((e) => (
                        <span key={e} className="foglio__etichette" role="img" aria-label={ETICHETTE[e].nome}>
                          {' '}
                          {ETICHETTE[e].sigla}
                        </span>
                      ))}
                  </p>
                  <p className="foglio__codice">{p.codice}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {pagina.tipo === 'retro' && (
        <div className="foglio__copertina foglio__copertina--retro">
          <p className="foglio__titolo-copertina">Grazie!</p>
          <p className="foglio__sotto">Er Forno · Trastevere, Roma</p>
          <p className="foglio__nota">Foto dei piatti illustrative, generate con l’intelligenza artificiale.</p>
        </div>
      )}

      {numero > 0 && pagina.tipo !== 'retro' && <span className="foglio__numero">{numero + 1}</span>}
    </div>
  )
}

/**
 * Menu da sfogliare come un libro vero (libreria page-flip).
 * Le pagine sono scritte da React in una "fonte" nascosta e poi copiate nel libro:
 * così la libreria può spostarle e animarle senza disturbare React.
 * Su schermi stretti si vede una pagina alla volta.
 */
export default function MenuLibro() {
  const rifFonte = useRef(null)
  const rifContenitore = useRef(null)
  const rifLibro = useRef(null)
  const rifPalco = useRef(null)
  const rifSuono = useRef(null) // AudioContext, creato solo quando si attiva il suono
  const [pagina, setPagina] = useState(0)
  const [doppia, setDoppia] = useState(false) // due pagine affiancate (schermo largo) o una sola
  const [chiuso, setChiuso] = useState('inizio') // libro chiuso: 'inizio' (copertina), 'fine' (retro) o null
  const [metaPagina, setMetaPagina] = useState(0) // mezza pagina in px: di quanto spostare il libro chiuso
  const [suono, setSuono] = useState(false)

  useEffect(() => {
    const contenitore = rifContenitore.current
    const libro = document.createElement('div')
    libro.className = 'libro__pagine'
    contenitore.appendChild(libro)
    const copie = [...rifFonte.current.children].map((n) => n.cloneNode(true))
    copie.forEach((n) => libro.appendChild(n))

    const pf = new PageFlip(libro, {
      width: 460,
      height: 640,
      size: 'stretch',
      minWidth: 260,
      maxWidth: 560,
      minHeight: 360,
      maxHeight: 780,
      showCover: true,
      usePortrait: true,
      mobileScrollSupport: true,
      maxShadowOpacity: 0.45,
      // Con "riduci movimento" la pagina cambia subito, senza animazione
      flippingTime: menoMovimento() ? 1 : 700,
      drawShadow: true,
    })

    const ultima = PAGINE.length - 1
    const chiusura = (indice) => setChiuso(indice === 0 ? 'inizio' : indice >= ultima ? 'fine' : null)
    const misura = () => setMetaPagina(pf.getBoundsRect().pageWidth / 2)

    pf.on('init', (e) => {
      setDoppia(e.data.mode === 'landscape')
      misura()
    })
    pf.on('flip', (e) => {
      setPagina(e.data)
      chiusura(e.data)
    })
    pf.on('changeOrientation', (e) => {
      setDoppia(e.data === 'landscape')
      misura()
    })
    // Quando la finestra cambia misura, cambia anche la mezza pagina di cui spostare il libro chiuso
    const osservatore = new ResizeObserver(misura)
    osservatore.observe(contenitore)
    pf.on('changeState', (e) => {
      // Appena la pagina parte, il libro chiuso scivola al centro e si apre; se la girata si annulla, torna com'era
      if (e.data === 'flipping' || e.data === 'user_fold') {
        setChiuso(null)
        const audio = rifSuono.current
        if (e.data === 'flipping' && audio) {
          // Il browser può mettere in pausa l'audio (per esempio su iPhone dopo un cambio di app)
          if (audio.state === 'suspended') audio.resume()
          fruscio(audio)
        }
      }
      if (e.data === 'read') chiusura(pf.getCurrentPageIndex())
    })
    pf.loadFromHTML(copie)
    rifLibro.current = pf

    // Invito a sfogliare: l'angolo della copertina si solleva una volta da solo
    const timer = []
    if (!menoMovimento()) {
      timer.push(
        setTimeout(() => {
          if (pf.getCurrentPageIndex() !== 0 || pf.getState() !== 'read') return
          const r = pf.getBoundsRect()
          pf.getFlipController().showCorner({ x: r.left + r.width - 2, y: r.top + r.height - 2 })
          timer.push(setTimeout(() => pf.getFlipController().showCorner({ x: -1, y: -1 }), 900))
        }, 1400),
      )
    }

    return () => {
      timer.forEach(clearTimeout)
      osservatore.disconnect()
      pf.destroy()
      rifLibro.current = null
      contenitore.replaceChildren()
    }
  }, [])

  // Spegne il suono quando si esce dalla pagina
  useEffect(() => () => rifSuono.current?.close(), [])

  // Porta il libro in vista (utile su telefono, dove i comandi stanno sotto la pagina)
  const inVista = () => rifPalco.current?.scrollIntoView({ block: 'nearest', behavior: menoMovimento() ? 'auto' : 'smooth' })

  const vai = useCallback((passo) => {
    const pf = rifLibro.current
    if (!pf) return
    if (passo > 0) pf.flipNext()
    else pf.flipPrev()
    rifPalco.current?.scrollIntoView({ block: 'nearest', behavior: menoMovimento() ? 'auto' : 'smooth' })
  }, [])

  // Frecce della tastiera ← →
  useEffect(() => {
    const tasti = (e) => {
      // Non "rubare" le frecce: se c'è una finestra aperta o il cursore è su un campo o su un gruppo di pulsanti
      if (document.querySelector('dialog[open]')) return
      if (e.target.closest?.('input, textarea, select, nav, [role="group"]')) return
      if (e.key === 'ArrowRight') vai(1)
      if (e.key === 'ArrowLeft') vai(-1)
    }
    window.addEventListener('keydown', tasti)
    return () => window.removeEventListener('keydown', tasti)
  }, [vai])

  const apri = (n) => {
    rifLibro.current?.flip(n)
    inVista()
  }
  // Su due pagine si legge "Pagine 2–3": la pagina di sinistra è quella dispari del libro
  const testoPagina =
    doppia && pagina > 0 && pagina < PAGINE.length - 1
      ? `Pagine ${pagina % 2 ? pagina + 1 : pagina}–${pagina % 2 ? pagina + 2 : pagina + 1} di ${PAGINE.length}`
      : `Pagina ${pagina + 1} di ${PAGINE.length}`
  const categoriaAttuale = [...menu.categorie].reverse().find((c) => pagina >= INIZIO[c.id])

  // Spessore delle pagine ai lati: a destra quelle ancora da leggere, a sinistra quelle già girate (da 0 a 1)
  const letto = pagina / (PAGINE.length - 1)

  const cambiaSuono = () => {
    if (!suono && !rifSuono.current) rifSuono.current = new AudioContext()
    if (suono) {
      rifSuono.current?.close()
      rifSuono.current = null
    }
    setSuono(!suono)
  }

  return (
    <div className={`libro${doppia ? ' libro--doppio' : ''}`}>
      <nav className="libro__capitoli" aria-label="Vai a una categoria del menu">
        {menu.categorie.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => apri(INIZIO[c.id])}
            aria-current={categoriaAttuale?.id === c.id ? 'true' : undefined}
          >
            {c.icona && <img src={c.icona} alt="" width="28" height="28" />}
            {c.nome}
          </button>
        ))}
      </nav>

      <div className="libro__palco" ref={rifPalco}>
        <div
          className="libro__volume"
          data-chiuso={doppia && chiuso ? chiuso : undefined}
          style={{ '--meta-pagina': `${metaPagina}px`, '--letto': letto }}
        >
          {/* Qui la libreria costruisce il libro */}
          <div ref={rifContenitore} className="libro__contenitore" aria-label="Menu da sfogliare" role="region" />

          {/* Segnalibri a nastro: le categorie sul bordo del libro (solo con due pagine affiancate) */}
          {doppia && (
            <nav className="libro__nastri" aria-label="Segnalibri delle categorie">
              {menu.categorie.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  className={`libro__nastro libro__nastro--${COLORI_NASTRI[i % COLORI_NASTRI.length]}`}
                  onClick={() => apri(INIZIO[c.id])}
                  aria-current={categoriaAttuale?.id === c.id ? 'true' : undefined}
                >
                  {c.icona && <img src={c.icona} alt="" width="22" height="22" />}
                  <span>{c.nome}</span>
                </button>
              ))}
            </nav>
          )}

          {/* Nastrino di stoffa che pende dal libro: solo decorazione */}
          <span className="libro__segnalibro" aria-hidden="true" />
        </div>
      </div>

      <div className="libro__comandi">
        <button type="button" className="libro__freccia" onClick={() => vai(-1)} disabled={pagina === 0} aria-label="Pagina precedente">
          <ChevronLeft aria-hidden="true" size={26} />
        </button>
        <p aria-live="polite">{testoPagina}</p>
        <button
          type="button"
          className="libro__freccia"
          onClick={() => vai(1)}
          disabled={pagina >= PAGINE.length - 1}
          aria-label="Pagina successiva"
        >
          <ChevronRight aria-hidden="true" size={26} />
        </button>
        <button
          type="button"
          className="libro__suono"
          onClick={cambiaSuono}
          aria-pressed={suono}
          aria-label="Suono quando giri pagina"
          title={suono ? 'Suono attivo' : 'Suono spento'}
        >
          {suono ? <Volume2 aria-hidden="true" size={20} /> : <VolumeX aria-hidden="true" size={20} />}
        </button>
      </div>
      <p className="libro__aiuto">Trascina l’angolo della pagina, tocca i bordi o usa le frecce ← → della tastiera.</p>

      {/* Fonte nascosta: React scrive qui le pagine, che vengono copiate nel libro */}
      <div ref={rifFonte} className="libro__fonte" aria-hidden="true">
        {PAGINE.map((p, i) => (
          <Pagina key={i} pagina={p} numero={i} />
        ))}
      </div>
    </div>
  )
}
