import { ICONE_CATEGORIE } from '../config/icone.js'
import './BarraCategorie.css'

/**
 * Elenco delle categorie del menu.
 * Su telefono è una fila che scorre in orizzontale sotto l'intestazione;
 * da tablet in su diventa una colonna a sinistra.
 * `conteggi`: quanti piatti mostra ogni categoria con i filtri attivi.
 */
export default function BarraCategorie({ categorie, attiva, onScegli, conteggi }) {
  return (
    <nav className="barra-categorie" aria-label="Categorie del menu">
      <ul>
        {categorie.map((c) => {
          const Icona = ICONE_CATEGORIE[c.id]
          const selezionata = c.id === attiva
          return (
            <li key={c.id}>
              <button
                type="button"
                className="barra-categorie__voce"
                aria-current={selezionata ? 'true' : undefined}
                onClick={() => onScegli(c.id)}
              >
                {Icona && <Icona aria-hidden="true" size={22} strokeWidth={1.5} />}
                <span className="barra-categorie__nome">{c.nome}</span>
                <span className="barra-categorie__conteggio" aria-label={`${conteggi[c.id] ?? 0} piatti`}>
                  {conteggi[c.id] ?? 0}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
