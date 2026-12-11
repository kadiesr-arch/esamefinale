import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarDays, ChevronDown, ShoppingBag } from 'lucide-react'
import Rivela from '../../components/Rivela.jsx'
import StatoApertura from '../../components/StatoApertura.jsx'
import TitoloSezione from '../../components/TitoloSezione.jsx'
import { ICONE_ORDINE } from '../../config/icone.js'
import locale from '../../data/locale.js'
import menu from '../../data/menu.json'
import { useParallasse } from '../../hooks/useParallasse.js'
import CaroselloSpecialita from './CaroselloSpecialita.jsx'
import OrariEContatti from './OrariEContatti.jsx'
import './Home.css'

const MODI = [
  { icona: ICONE_ORDINE.tavolo, titolo: 'Al tavolo', testo: 'Dal tablet sul tavolo o dal tuo telefono con il QR: la comanda arriva subito al forno.' },
  { icona: ICONE_ORDINE.asporto, titolo: 'D’asporto', testo: 'Ordini online, paghi subito o al ritiro e passi a prenderla calda. Niente coperto.' },
  { icona: ICONE_ORDINE.banco, titolo: 'Al banco', testo: 'Un caffè, un dolce o una birra al volo al bancone del bar, senza sederti.' },
]

const PAROLE_NASTRO = ['Pizza romana', 'Forno a legna', 'Impasto 48 ore', 'Trastevere', 'Cucina di casa', 'Scrocchiarella']
const MOSAICO = ['PZ-04', 'AN-01', 'PR-03', 'DO-02', 'PZ-06', 'SE-01', 'PR-02', 'BE-08']

/** Il video parte solo se l'utente non ha chiesto "riduci movimento" o "risparmio dati". */
const videoPermesso = () =>
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData

const piatto = (codice) => menu.piatti.find((p) => p.codice === codice)

/** Home del sito vetrina: foto grande che si muove, nastro di parole, sezioni divise a metà, mosaico, orari. */
export default function Home() {
  const rifFoto = useParallasse(0.35)
  const [videoSi] = useState(videoPermesso)
  const specialita = locale.inEvidenza.map(piatto).filter(Boolean)

  return (
    <>
      {/* ---------- Apertura a tutto schermo ---------- */}
      <section className="apertura" aria-labelledby="titolo-home">
        <div className="apertura__foto" ref={rifFoto}>
          {/* Video (generato con l'AI): la pizza cruda entra nel forno e si cuoce. Parte da solo, senza audio,
              una volta sola e si ferma sulla pizza cotta. Con "riduci movimento" o "risparmio dati" resta la foto ferma. */}
          {videoSi ? (
            <video
              className="apertura__video"
              autoPlay
              muted
              playsInline
              preload="auto"
              poster="/sito/home-forno-inizio.webp"
              aria-label="Video: la pizza cruda viene infornata nel forno a legna e si cuoce"
            >
              <source src="/sito/home-forno.webm" type="video/webm" />
              <source src="/sito/home-forno.mp4" type="video/mp4" />
            </video>
          ) : (
            <picture>
              <source media="(max-width: 700px)" srcSet="/sito/home-forno-cotta-piccola.webp" />
              <img
                src="/sito/home-forno-cotta.webp"
                alt="Una pizza appena cotta nel forno a legna, con le fiamme dietro"
                width="1280"
                height="720"
                fetchPriority="high"
              />
            </picture>
          )}
        </div>

        <div className="apertura__testi">
          <p className="occhiello occhiello--chiaro apertura__entra" style={{ '--i': 0 }}>
            {locale.sottotitolo} · {locale.indirizzo.quartiere}
          </p>
          <h1 id="titolo-home" className="apertura__entra" style={{ '--i': 1 }}>
            La pizza romana,
            <em> scrocchiarella.</em>
          </h1>
          <p className="apertura__sotto apertura__entra" style={{ '--i': 2 }}>
            Forno a legna, impasto che riposa 48 ore e la cucina di casa, in un vicolo di {locale.indirizzo.quartiere}.
          </p>
          <div className="apertura__entra" style={{ '--i': 3 }}>
            <StatoApertura chiara />
          </div>
          <div className="apertura__azioni apertura__entra" style={{ '--i': 4 }}>
            <Link to="/prenota" className="pulsante pulsante--primario pulsante--grande">
              <CalendarDays aria-hidden="true" size={20} strokeWidth={1.8} /> Prenota un tavolo
            </Link>
            <Link to="/asporto" className="pulsante pulsante--oro pulsante--grande">
              <ShoppingBag aria-hidden="true" size={20} strokeWidth={1.8} /> Ordina d’asporto
            </Link>
            <Link to="/menu" className="pulsante pulsante--chiaro pulsante--grande">
              <BookOpen aria-hidden="true" size={20} strokeWidth={1.8} /> Sfoglia il menu
            </Link>
          </div>
        </div>

        <a href="#scopri" className="apertura__scorri" aria-label="Scorri giù per scoprire di più">
          <ChevronDown aria-hidden="true" size={28} strokeWidth={1.5} />
        </a>
      </section>

      {/* ---------- Nastro di parole che scorre ---------- */}
      <div className="nastro" aria-hidden="true">
        <div className="nastro__binario">
          {[0, 1].map((copia) => (
            <span key={copia} className="nastro__gruppo">
              {PAROLE_NASTRO.map((p) => (
                <span key={p}>
                  {p}
                  <span className="nastro__stella">✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ---------- Il menu: foto a sinistra, testo a destra ---------- */}
      <section id="scopri" className="divisa" aria-labelledby="t-menu-home">
        <Rivela className="divisa__foto" effetto="sinistra">
          <picture>
            <source media="(max-width: 700px)" srcSet="/sito/forno-pala-piccola.webp" />
            <img src="/sito/forno-pala.webp" alt="Una pizza appena sfornata sulla pala, davanti al fuoco del forno a legna" width="1600" height="1068" loading="lazy" />
          </picture>
        </Rivela>
        <Rivela className="divisa__testo" ritardo={150}>
          <TitoloSezione id="t-menu-home" occhiello="Il menu" allineamento="sinistra">
            Scopri il nostro menu
          </TitoloSezione>
          <p>
            Dieci pizze romane, i primi della tradizione, i secondi di casa e dolci fatti da noi. Sfoglialo come un vero
            menu di carta.
          </p>
          <Link to="/menu" className="pulsante pulsante--primario pulsante--grande">
            <BookOpen aria-hidden="true" size={20} strokeWidth={1.8} /> Sfoglia il menu
          </Link>
        </Rivela>
      </section>

      {/* ---------- Specialità ---------- */}
      <section className="sezione contenitore" aria-labelledby="t-specialita">
        <Rivela>
          <TitoloSezione id="t-specialita" occhiello="Dal nostro forno">Le specialità della casa</TitoloSezione>
        </Rivela>
        <Rivela>
          <CaroselloSpecialita piatti={specialita} />
        </Rivela>
      </section>

      {/* ---------- Chi siamo: testo a sinistra, foto a destra ---------- */}
      <section className="divisa divisa--inversa" aria-labelledby="t-chi">
        <Rivela className="divisa__foto" effetto="destra">
          <picture>
            <source media="(max-width: 700px)" srcSet="/sito/chi-siamo-pizzaiolo-piccola.webp" />
            <img src="/sito/chi-siamo-pizzaiolo.webp" alt="Il pizzaiolo fa volteggiare l’impasto in aria" width="1400" height="934" loading="lazy" />
          </picture>
        </Rivela>
        <Rivela className="divisa__testo" ritardo={150}>
          <TitoloSezione id="t-chi" occhiello="Chi siamo" allineamento="sinistra">
            Impasto lento, forno a legna, ricette di casa
          </TitoloSezione>
          <p>
            La pizza romana come si fa a Roma: bassa, sottile e scrocchiarella. L’impasto riposa 48 ore, il forno va a
            legna e in cucina si fanno i piatti di sempre, dalla carbonara alla coda alla vaccinara.
          </p>
          <Link to="/chi-siamo" className="link-freccia">
            La nostra storia <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </Rivela>
      </section>

      {/* ---------- Come vuoi mangiare ---------- */}
      <section className="sezione contenitore" aria-labelledby="t-modi">
        <Rivela>
          <TitoloSezione id="t-modi" occhiello="Da Er Forno">Come vuoi mangiare?</TitoloSezione>
        </Rivela>
        <ul className="modi">
          {MODI.map((m, i) => (
            <Rivela key={m.titolo} come="li" className="modi__voce" ritardo={i * 120}>
              <img src={m.icona} alt="" width="104" height="104" loading="lazy" />
              <h3>{m.titolo}</h3>
              <p>{m.testo}</p>
            </Rivela>
          ))}
        </ul>
      </section>

      {/* ---------- Prenota: foto della sala e invito ---------- */}
      <section className="invito" aria-labelledby="t-invito">
        <picture>
          <source media="(max-width: 700px)" srcSet="/sito/sala-piccola.webp" />
          <img className="invito__foto" src="/sito/sala.webp" alt="" width="1000" height="1333" loading="lazy" />
        </picture>
        <Rivela className="invito__testi" effetto="zoom">
          <p className="occhiello occhiello--chiaro">Ti aspettiamo</p>
          <h2 id="t-invito">Prenota un tavolo nella nostra sala in pietra</h2>
          <Link to="/prenota" className="pulsante pulsante--oro pulsante--grande">
            <CalendarDays aria-hidden="true" size={20} strokeWidth={1.8} /> Prenota ora
          </Link>
        </Rivela>
      </section>

      {/* ---------- Mosaico di foto ---------- */}
      <section className="sezione" aria-labelledby="t-mosaico">
        <div className="contenitore">
          <Rivela>
            <TitoloSezione id="t-mosaico" occhiello="Galleria">Chi ama la pizza, ci segue</TitoloSezione>
          </Rivela>
        </div>
        <ul className="mosaico">
          {MOSAICO.map((c, i) => {
            const p = piatto(c)
            return (
              <Rivela key={c} come="li" effetto="zoom" ritardo={(i % 4) * 90}>
                <Link to="/galleria" className="mosaico__voce">
                  <img src={p.foto.replace('/foto/', '/foto/480/')} alt={p.nome} width="480" height="360" loading="lazy" />
                </Link>
              </Rivela>
            )
          })}
        </ul>
        <p className="sezione__azioni">
          <Link to="/galleria" className="pulsante">
            Apri la galleria <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </p>
      </section>

      {/* ---------- Orari e dove siamo ---------- */}
      <section className="sezione contenitore" aria-labelledby="t-orari">
        <Rivela>
          <TitoloSezione id="t-orari" occhiello="Vieni a trovarci">Orari e dove siamo</TitoloSezione>
        </Rivela>
        <Rivela ritardo={100}>
          <OrariEContatti />
        </Rivela>
      </section>
    </>
  )
}
