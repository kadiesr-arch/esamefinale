import { ETICHETTE } from '../config/icone.js'

/** Etichette di un piatto (vegetariano, piccante…) con icona. Non mostra nulla se non ce ne sono. */
export default function ElencoEtichette({ etichette, className }) {
  const valide = etichette.filter((e) => ETICHETTE[e])
  if (valide.length === 0) return null

  return (
    <ul className={className} aria-label="Caratteristiche">
      {valide.map((e) => {
        const { nome, Icona } = ETICHETTE[e]
        return (
          <li key={e} className="etichetta">
            <Icona aria-hidden="true" size={14} strokeWidth={2} />
            {nome}
          </li>
        )
      })}
    </ul>
  )
}
