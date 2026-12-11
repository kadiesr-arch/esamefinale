import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Mail, MapPin, Phone } from 'lucide-react'
import StatoApertura from '../../components/StatoApertura.jsx'
import locale, { indirizzoCompleto, linkMappa, linkTelefono } from '../../data/locale.js'
import { GIORNI, chiaveGiorno, testoFasce } from '../../utils/orari.js'

/** Blocco riutilizzato in Home e Contatti: orari della settimana (oggi evidenziato) + indirizzo e contatti. */
export default function OrariEContatti() {
  const [oggi] = useState(() => chiaveGiorno(new Date()))

  return (
    <div className="orari-contatti">
      <div className="scheda-sito">
        <h3>Orari</h3>
        <StatoApertura />
        <table className="tabella-orari">
          <caption className="solo-sr">Orari di apertura della settimana</caption>
          <tbody>
            {GIORNI.map(([id, nome]) => (
              <tr key={id} className={id === oggi ? 'oggi' : undefined} aria-current={id === oggi ? 'date' : undefined}>
                <th scope="row">
                  {nome}
                  {id === oggi && <span className="tabella-orari__oggi"> · oggi</span>}
                </th>
                <td>{testoFasce(locale.orari[id])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="scheda-sito">
        <h3>Dove siamo</h3>
        <ul className="elenco-contatti">
          <li>
            <MapPin aria-hidden="true" size={20} strokeWidth={1.6} />
            <span>
              {indirizzoCompleto()}
              <br />
              <span className="testo-secondario">{locale.indirizzo.quartiere}</span>
            </span>
          </li>
          <li>
            <Phone aria-hidden="true" size={20} strokeWidth={1.6} />
            <a href={linkTelefono()}>{locale.telefono}</a>
          </li>
          <li>
            <Mail aria-hidden="true" size={20} strokeWidth={1.6} />
            <a href={`mailto:${locale.email}`}>{locale.email}</a>
          </li>
        </ul>
        <div className="orari-contatti__azioni">
          <a className="pulsante" href={linkMappa()} target="_blank" rel="noopener noreferrer">
            <MapPin aria-hidden="true" size={18} strokeWidth={1.8} /> Apri in Google Maps
            <span className="solo-sr"> (nuova scheda)</span>
          </a>
          <Link className="pulsante pulsante--primario" to="/prenota">
            <CalendarDays aria-hidden="true" size={18} strokeWidth={1.8} /> Prenota un tavolo
          </Link>
        </div>
      </div>
    </div>
  )
}
