import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import TitoloSezione from '../../components/TitoloSezione.jsx'
import menu from '../../data/menu.json'
import './Galleria.css'

// Foto del locale (Pexels) + le 40 foto dei piatti (generate con l'AI)
const LOCALE = [
  { id: 'forno', gruppo: 'locale', src: '/sito/home-forno-cotta.webp', piccola: '/sito/home-forno-cotta-piccola.webp', titolo: 'Il forno a legna', alt: 'Una pizza appena cotta nel forno a legna, con le fiamme dietro' },
  { id: 'pizzaiolo', gruppo: 'locale', src: '/sito/chi-siamo-pizzaiolo.webp', piccola: '/sito/chi-siamo-pizzaiolo-piccola.webp', titolo: 'Il pizzaiolo al lavoro', alt: 'Il pizzaiolo fa volteggiare l’impasto in aria' },
  { id: 'sala', gruppo: 'locale', src: '/sito/sala.webp', piccola: '/sito/sala-piccola.webp', titolo: 'La sala', alt: 'La sala con il muro in pietra e i tavoli apparecchiati' },
]

const GRUPPI = [
  ['tutte', 'Tutte'],
  ['locale', 'Il locale'],
  ['pizze', 'Pizze'],
  ['cucina', 'Cucina'],
  ['dolci', 'Dolci'],
  ['bevande', 'Bevande'],
]

const FOTO = [
  ...LOCALE,
  ...menu.piatti.map((p) => ({
    id: p.codice,
    gruppo: ['antipasti', 'primi', 'secondi'].includes(p.categoria) ? 'cucina' : p.categoria,
    src: p.foto,
    piccola: p.foto.replace('/foto/', '/foto/480/'),
    titolo: p.nome,
    alt: `${p.nome}: ${p.descrizione}`,
  })),
]

/** Galleria: griglia di foto con filtri; toccando una foto si apre grande (frecce ← → per scorrere). */
export default function Galleria() {
  const [gruppo, setGruppo] = useState('tutte')
  const [aperta, setAperta] = useState(null) // indice nella lista filtrata
  const visibili = gruppo === 'tutte' ? FOTO : FOTO.filter((f) => f.gruppo === gruppo)

  return (
    <div className="pagina-sito contenitore">
      <TitoloSezione id="t-galleria" occhiello="Un assaggio con gli occhi" livello={1}>
        Galleria
      </TitoloSezione>

      <div className="galleria__filtri" role="group" aria-label="Mostra">
        {GRUPPI.map(([id, nome]) => (
          <button key={id} type="button" className="galleria__filtro" aria-pressed={gruppo === id} onClick={() => setGruppo(id)}>
            {nome}
          </button>
        ))}
      </div>

      <p className="solo-sr" role="status">
        {visibili.length} foto
      </p>

      <ul className="galleria__griglia">
        {visibili.map((f, i) => (
          <li key={f.id}>
            <button type="button" className="galleria__voce" onClick={() => setAperta(i)}>
              <img src={f.piccola} alt={f.alt} width="480" height="360" loading="lazy" />
              <span className="galleria__didascalia" aria-hidden="true">{f.titolo}</span>
            </button>
          </li>
        ))}
      </ul>

      <p className="galleria__nota">
        Foto dei piatti generate con l’intelligenza artificiale, a scopo illustrativo. Foto del locale: Pexels.
      </p>

      <Lightbox foto={visibili} indice={aperta} onCambia={setAperta} />
    </div>
  )
}

/** Foto ingrandita in una finestra <dialog>: Esc chiude, ← → scorrono. */
function Lightbox({ foto, indice, onCambia }) {
  const rif = useRef(null)
  const aperta = indice !== null
  const chiudi = useCallback(() => onCambia(null), [onCambia])
  const vai = useCallback((passo) => onCambia((i) => (i + passo + foto.length) % foto.length), [onCambia, foto.length])

  useEffect(() => {
    const d = rif.current
    if (aperta && !d.open) d.showModal()
    if (!aperta && d.open) d.close()
  }, [aperta])

  useEffect(() => {
    if (!aperta) return
    const tasti = (e) => {
      if (e.key === 'ArrowRight') vai(1)
      if (e.key === 'ArrowLeft') vai(-1)
    }
    window.addEventListener('keydown', tasti)
    return () => window.removeEventListener('keydown', tasti)
  }, [aperta, vai])

  const f = aperta ? foto[indice] : null

  return (
    <dialog
      ref={rif}
      className="lightbox"
      aria-label={f ? f.titolo : 'Foto'}
      onClose={chiudi}
      onClick={(e) => e.target === rif.current && chiudi()}
    >
      {f && (
        <figure>
          <img src={f.src} alt={f.alt} />
          <figcaption>
            {f.titolo} <span>· {indice + 1} di {foto.length}</span>
          </figcaption>
        </figure>
      )}
      <button type="button" className="lightbox__pulsante lightbox__chiudi" onClick={chiudi} aria-label="Chiudi">
        <X aria-hidden="true" size={24} />
      </button>
      <button type="button" className="lightbox__pulsante lightbox__prec" onClick={() => vai(-1)} aria-label="Foto precedente">
        <ChevronLeft aria-hidden="true" size={28} />
      </button>
      <button type="button" className="lightbox__pulsante lightbox__succ" onClick={() => vai(1)} aria-label="Foto successiva">
        <ChevronRight aria-hidden="true" size={28} />
      </button>
    </dialog>
  )
}
