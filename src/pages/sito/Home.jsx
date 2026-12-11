import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, ShoppingBag } from 'lucide-react'
import FotoPiatto from '../../components/FotoPiatto.jsx'
import StatoApertura from '../../components/StatoApertura.jsx'
import TitoloSezione from '../../components/TitoloSezione.jsx'
import { ICONE_ORDINE } from '../../config/icone.js'
import locale from '../../data/locale.js'
import menu from '../../data/menu.json'
import { euro } from '../../utils/formato.js'
import OrariEContatti from './OrariEContatti.jsx'

const MODI = [
  {
    icona: ICONE_ORDINE.tavolo,
    titolo: 'Al tavolo',
    testo: 'Ordini dal tablet sul tavolo o dal tuo telefono con il QR: la comanda arriva subito in cucina.',
  },
  {
    icona: ICONE_ORDINE.asporto,
    titolo: 'D’asporto',
    testo: 'Scegli dal menu online, paghi subito o al ritiro, e passi a prenderla calda. Niente coperto.',
    link: { to: '/asporto', testo: 'Ordina d’asporto' },
  },
  {
    icona: ICONE_ORDINE.banco,
    titolo: 'Al banco',
    testo: 'Un caffè, un dolce o una birra al volo al bancone del bar, senza sederti.',
  },
]

/** Home del sito vetrina. */
export default function Home() {
  const inEvidenza = locale.inEvidenza.map((c) => menu.piatti.find((p) => p.codice === c)).filter(Boolean)

  return (
    <>
      {/* ---------- Apertura con foto grande ---------- */}
      <section className="home-apertura" aria-labelledby="titolo-home">
        <picture>
          <source media="(max-width: 700px)" srcSet="/sito/home-forno-piccola.webp" />
          <img
            className="home-apertura__foto"
            src="/sito/home-forno.webp"
            alt="Una pizza appena sfornata sulla pala, davanti al fuoco del forno a legna"
            width="1920"
            height="1281"
            fetchPriority="high"
          />
        </picture>
        <div className="home-apertura__testi">
          <p className="occhiello occhiello--chiaro">
            {locale.sottotitolo} · {locale.indirizzo.quartiere}, {locale.indirizzo.citta}
          </p>
          <h1 id="titolo-home">La pizza romana, scrocchiarella, come a casa.</h1>
          <p className="home-apertura__slogan">Forno a legna, impasto che riposa 48 ore e la cucina di casa, nel cuore di {locale.indirizzo.quartiere}.</p>
          <StatoApertura chiara />
          <div className="home-apertura__azioni">
            <Link to="/asporto" className="pulsante pulsante--primario pulsante--grande">
              <ShoppingBag aria-hidden="true" size={20} strokeWidth={1.8} /> Ordina d’asporto
            </Link>
            <Link to="/prenota" className="pulsante pulsante--chiaro pulsante--grande">
              <CalendarDays aria-hidden="true" size={20} strokeWidth={1.8} /> Prenota un tavolo
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Come vuoi mangiare ---------- */}
      <section className="sezione contenitore" aria-labelledby="t-modi">
        <TitoloSezione id="t-modi" occhiello="Da Er Forno">Come vuoi mangiare?</TitoloSezione>
        <ul className="griglia-tre">
          {MODI.map((m) => (
            <li key={m.titolo} className="scheda-sito scheda-sito--centro">
              <img src={m.icona} alt="" width="96" height="96" loading="lazy" />
              <h3>{m.titolo}</h3>
              <p>{m.testo}</p>
              {m.link && (
                <Link to={m.link.to} className="link-freccia">
                  {m.link.testo} <ArrowRight aria-hidden="true" size={16} />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Specialità ---------- */}
      <section className="sezione sezione--fascia" aria-labelledby="t-specialita">
        <div className="contenitore">
          <TitoloSezione id="t-specialita" occhiello="Dal nostro forno">Le specialità della casa</TitoloSezione>
          <ul className="griglia-piatti-sito">
            {inEvidenza.map((p) => (
              <li key={p.codice} className="scheda-sito scheda-sito--piatto">
                <FotoPiatto piatto={p} />
                <div className="scheda-sito__testi">
                  <h3>{p.nome}</h3>
                  <p>{p.descrizione}</p>
                </div>
                <p className="scheda-sito__prezzo">{euro(p.prezzo)}</p>
              </li>
            ))}
          </ul>
          <p className="sezione__azioni">
            <Link to="/menu" className="pulsante">
              Guarda tutto il menu <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </p>
        </div>
      </section>

      {/* ---------- Chi siamo (anteprima) ---------- */}
      <section className="sezione contenitore due-colonne" aria-labelledby="t-chi">
        <picture>
          <source media="(max-width: 700px)" srcSet="/sito/chi-siamo-pizzaiolo-piccola.webp" />
          <img
            className="foto-sito"
            src="/sito/chi-siamo-pizzaiolo.webp"
            alt="Il pizzaiolo fa volteggiare l’impasto in aria nella cucina della pizzeria"
            width="1400"
            height="934"
            loading="lazy"
          />
        </picture>
        <div>
          <TitoloSezione id="t-chi" occhiello="Chi siamo" allineamento="sinistra">
            Impasto lento, forno a legna, ricette di casa
          </TitoloSezione>
          <p>
            Da Er Forno la pizza è quella romana: bassa, sottile e scrocchiarella. L’impasto riposa 48 ore, il forno è a
            legna e in cucina si fanno i piatti della tradizione, dalla carbonara alla coda alla vaccinara.
          </p>
          <p className="sezione__azioni sezione__azioni--sinistra">
            <Link to="/chi-siamo" className="link-freccia">
              La nostra storia <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </p>
        </div>
      </section>

      {/* ---------- Galleria (anteprima) ---------- */}
      <section className="sezione sezione--fascia" aria-labelledby="t-galleria">
        <div className="contenitore">
          <TitoloSezione id="t-galleria" occhiello="Galleria">Un assaggio con gli occhi</TitoloSezione>
          <ul className="anteprima-galleria">
            {['PZ-04', 'AN-02', 'PR-03', 'DO-01', 'PZ-06', 'BE-08'].map((codice) => {
              const p = menu.piatti.find((x) => x.codice === codice)
              return (
                <li key={codice}>
                  <FotoPiatto piatto={p} />
                </li>
              )
            })}
          </ul>
          <p className="sezione__azioni">
            <Link to="/galleria" className="pulsante">
              Apri la galleria <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </p>
        </div>
      </section>

      {/* ---------- Orari e dove siamo ---------- */}
      <section className="sezione contenitore" aria-labelledby="t-orari">
        <TitoloSezione id="t-orari" occhiello="Vieni a trovarci">Orari e dove siamo</TitoloSezione>
        <OrariEContatti />
      </section>
    </>
  )
}
