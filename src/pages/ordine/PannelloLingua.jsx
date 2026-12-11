import Pannello from '../../components/Pannello.jsx'
import './Pannelli.css'

/** Scelta della lingua. L'inglese arriva nello Step 4: per ora è visibile ma non selezionabile. */
export default function PannelloLingua({ aperto, onChiudi }) {
  return (
    <Pannello aperto={aperto} onChiudi={onChiudi} titolo="Lingua · Language">
      <fieldset className="filtri">
        <legend className="solo-sr">Scegli la lingua</legend>
        <div className="scelte scelte--colonna">
          <label className="scelta">
            <input type="radio" name="lingua" defaultChecked />
            Italiano
          </label>
          <label className="scelta">
            <input type="radio" name="lingua" disabled />
            English <span className="campo__aiuto">(coming soon)</span>
          </label>
        </div>
      </fieldset>
    </Pannello>
  )
}
