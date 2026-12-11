import Pannello from '../../components/Pannello.jsx'
import { FILTRI_VUOTI, allergeniPresenti, contaFiltri } from './filtri.js'
import './Pannelli.css'

/** Filtri: dieta, cose da escludere, allergeni da evitare. Si applicano subito. */
export default function PannelloFiltri({ aperto, onChiudi, menu, filtri, onCambia, risultati }) {
  const allergeni = allergeniPresenti(menu)

  const alterna = (lista, valore) =>
    filtri[lista].includes(valore) ? filtri[lista].filter((v) => v !== valore) : [...filtri[lista], valore]

  return (
    <Pannello
      aperto={aperto}
      onChiudi={onChiudi}
      titolo="Filtra il menu"
      piede={
        <div className="pannello-azioni">
          <button
            type="button"
            className="pulsante"
            onClick={() => onCambia(FILTRI_VUOTI)}
            disabled={contaFiltri(filtri) === 0}
          >
            Togli i filtri
          </button>
          <button type="button" className="pulsante pulsante--primario" onClick={onChiudi}>
            Mostra {risultati} {risultati === 1 ? 'piatto' : 'piatti'}
          </button>
        </div>
      }
    >
      <div className="filtri">
        <fieldset>
          <legend>Dieta</legend>
          <div className="scelte">
            {[
              [null, 'Tutto'],
              ['vegetariano', 'Vegetariano'],
              ['vegano', 'Vegano'],
            ].map(([valore, nome]) => (
              <label key={nome} className="scelta">
                <input
                  type="radio"
                  name="dieta"
                  checked={filtri.dieta === valore}
                  onChange={() => onCambia({ ...filtri, dieta: valore })}
                />
                {nome}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Escludi</legend>
          <div className="scelte">
            {[
              ['piccante', 'Piccante'],
              ['alcolico', 'Alcolici'],
            ].map(([valore, nome]) => (
              <label key={valore} className="scelta">
                <input
                  type="checkbox"
                  checked={filtri.escludi.includes(valore)}
                  onChange={() => onCambia({ ...filtri, escludi: alterna('escludi', valore) })}
                />
                {nome}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Senza allergeni</legend>
          <div className="scelte">
            {allergeni.map((a) => (
              <label key={a} className="scelta">
                <input
                  type="checkbox"
                  checked={filtri.senza.includes(a)}
                  onChange={() => onCambia({ ...filtri, senza: alterna('senza', a) })}
                />
                Senza {menu.allergeni[a].toLowerCase()}
              </label>
            ))}
          </div>
          <p className="campo__aiuto">Gli allergeni sono indicativi: chiedi sempre conferma al personale.</p>
        </fieldset>
      </div>
    </Pannello>
  )
}
