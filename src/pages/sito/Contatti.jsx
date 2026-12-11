import TitoloSezione from '../../components/TitoloSezione.jsx'
import OrariEContatti from './OrariEContatti.jsx'

/** Pagina Contatti: orari (oggi evidenziato, aperto ora), indirizzo, telefono, email, mappa e prenotazione. */
export default function Contatti() {
  return (
    <div className="pagina-sito">
      <div className="contenitore">
        <TitoloSezione id="t-contatti" occhiello="Vieni a trovarci" livello={1}>
          Contatti
        </TitoloSezione>
        <h2 className="solo-sr">Orari e indirizzo</h2>
        <OrariEContatti />

        <section className="contatti-come" aria-labelledby="t-come">
          <h2 id="t-come">Come arrivare</h2>
          <ul>
            <li>
              <strong>Tram 8</strong> fermata Belli o Trastevere/Mastai, poi 5 minuti a piedi.
            </li>
            <li>
              <strong>A piedi</strong> da Ponte Sisto o dall’Isola Tiberina, in 10 minuti.
            </li>
            <li>
              <strong>In auto</strong> Trastevere è zona a traffico limitato la sera: meglio i parcheggi sul Lungotevere.
            </li>
          </ul>
        </section>
      </div>
    </div>
  )
}
