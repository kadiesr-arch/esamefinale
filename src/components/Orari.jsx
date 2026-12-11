import { useState } from 'react'
import { ORARI } from '../config/locale.js'
import './Orari.css'

/** Tabella degli orari di apertura (da src/config/locale.js); il giorno di oggi è evidenziato. */
export default function Orari() {
  // getDay(): 0 = domenica … 6 = sabato; ORARI parte dal lunedì
  const [oggi] = useState(() => (new Date().getDay() + 6) % 7)

  return (
    <table className="orari">
      <caption className="solo-sr">Orari di apertura</caption>
      <tbody>
        {ORARI.map((o, i) => (
          <tr key={o.giorno} className={i === oggi ? 'orari__oggi' : undefined}>
            <th scope="row">
              {o.giorno}
              {i === oggi && <span className="orari__etichetta">oggi</span>}
            </th>
            <td>
              {o.fasce.length > 0 ? o.fasce.map((f) => <span key={f} className="orari__fascia">{f}</span>) : 'Chiuso'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
