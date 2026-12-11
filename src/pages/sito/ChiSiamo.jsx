import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import TitoloSezione from '../../components/TitoloSezione.jsx'

// Testi di fantasia per il progetto d'esame: si possono cambiare liberamente.
const VALORI = [
  { titolo: 'Impasto lento', testo: 'Farine italiane, poco lievito e 48 ore di riposo: la pizza è leggera e si digerisce bene.' },
  { titolo: 'Forno a legna', testo: 'Legna di faggio e quercia: la pizza romana cuoce bassa e diventa scrocchiarella.' },
  { titolo: 'Prodotti del Lazio', testo: 'Pecorino romano, guanciale, carciofi romaneschi, vino dei Castelli e del Cesanese.' },
  { titolo: 'Ricette di casa', testo: 'In cucina si fanno i piatti della tradizione romana, come li faceva la nonna.' },
]

/** Pagina "Chi siamo": storia, foto del pizzaiolo e della sala, cosa ci rende diversi. */
export default function ChiSiamo() {
  return (
    <div className="pagina-sito">
      <div className="contenitore">
        <TitoloSezione id="t-chi" occhiello="La nostra storia" livello={1}>
          Chi siamo
        </TitoloSezione>

        <div className="due-colonne">
          <picture>
            <source media="(max-width: 700px)" srcSet="/sito/chi-siamo-pizzaiolo-piccola.webp" />
            <img
              className="foto-sito"
              src="/sito/chi-siamo-pizzaiolo.webp"
              alt="Il pizzaiolo fa volteggiare l’impasto in aria nella cucina della pizzeria"
              width="1400"
              height="934"
            />
          </picture>
          <div className="testo-lungo">
            <h2>Una pizzeria di quartiere, a Trastevere</h2>
            <p>
              Er Forno nasce in un vicolo di Trastevere, tra i sampietrini e le trattorie storiche. L’idea è semplice: la
              pizza romana come si fa a Roma, bassa e scrocchiarella, e i piatti della cucina di casa.
            </p>
            <p>
              Il forno a legna è il cuore del locale: si accende la mattina e lavora fino a mezzanotte. Intorno, una sala
              con le pareti in pietra, le tovaglie bianche e il profumo del pane appena sfornato.
            </p>
            <p>
              Oggi puoi ordinare anche dal tablet al tavolo, dal telefono con il QR o d’asporto dal sito: cambia il modo,
              non la pizza.
            </p>
          </div>
        </div>
      </div>

      <section className="sezione" aria-labelledby="t-valori">
        <div className="contenitore">
          <TitoloSezione id="t-valori" occhiello="Cosa ci rende diversi">I nostri ingredienti segreti</TitoloSezione>
          <ul className="griglia-valori">
            {VALORI.map((v, i) => (
              <li key={v.titolo} className="scheda-sito">
                <span className="griglia-valori__numero" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3>{v.titolo}</h3>
                <p>{v.testo}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="contenitore due-colonne due-colonne--inverse">
        <div className="testo-lungo">
          <h2>La sala</h2>
          <p>
            Una sessantina di coperti, il muro in pietra e una veranda luminosa. D’estate qualche tavolo anche fuori, nel
            vicolo. Per le serate più piene è meglio prenotare.
          </p>
          <p className="sezione__azioni sezione__azioni--sinistra">
            <Link to="/prenota" className="pulsante pulsante--primario">
              Prenota un tavolo <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </p>
        </div>
        <picture>
          <source media="(max-width: 700px)" srcSet="/sito/sala-piccola.webp" />
          <img
            className="foto-sito foto-sito--verticale"
            src="/sito/sala.webp"
            alt="La sala della trattoria con il muro in pietra, i tavoli apparecchiati con tovaglie bianche e la veranda luminosa"
            width="1000"
            height="1333"
            loading="lazy"
          />
        </picture>
      </div>
    </div>
  )
}
