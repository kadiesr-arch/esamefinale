import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import ElencoEtichette from '../../components/ElencoEtichette.jsx'
import FotoPiatto from '../../components/FotoPiatto.jsx'
import TitoloSezione from '../../components/TitoloSezione.jsx'
import { ICONE_CATEGORIE } from '../../config/icone.js'
import menu from '../../data/menu.json'
import { euro } from '../../utils/formato.js'
import './MenuSito.css'

/**
 * Il menu completo da sfogliare (sola lettura): una sezione per categoria,
 * con foto, codice, descrizione, etichette, allergeni e prezzo.
 * Per ordinare si passa alla schermata d'asporto.
 */
export default function MenuSito() {
  return (
    <div className="pagina-sito">
      <div className="contenitore">
        <TitoloSezione id="t-menu" occhiello="Er Forno · Trastevere" livello={1}>
          Il menu
        </TitoloSezione>
        <p className="menu-sito__intro">
          Pizza romana, cucina di casa, dolci fatti da noi. Coperto {euro(menu.coperto)} a persona, pane fatto in casa
          incluso (non si paga d’asporto).
        </p>
        <p className="sezione__azioni">
          <Link to="/asporto" className="pulsante pulsante--primario pulsante--grande">
            <ShoppingBag aria-hidden="true" size={20} strokeWidth={1.8} /> Ordina d’asporto
          </Link>
        </p>
      </div>

      {/* Indice delle categorie: resta in alto mentre si scorre */}
      <nav className="menu-sito__indice" aria-label="Categorie del menu">
        <ul className="contenitore">
          {menu.categorie.map((c) => {
            const Icona = ICONE_CATEGORIE[c.id]
            return (
              <li key={c.id}>
                <a href={`#${c.id}`}>
                  {c.icona ? <img src={c.icona} alt="" width="32" height="32" /> : Icona && <Icona aria-hidden="true" size={20} />}
                  {c.nome}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="contenitore">
        {menu.categorie.map((c) => {
          const piatti = menu.piatti.filter((p) => p.categoria === c.id && p.disponibile !== false)
          return (
            <section key={c.id} id={c.id} className="menu-sito__categoria" aria-labelledby={`t-${c.id}`}>
              <div className="menu-sito__testa">
                {c.icona && <img src={c.icona} alt="" width="64" height="64" loading="lazy" />}
                <div>
                  <h2 id={`t-${c.id}`}>{c.nome}</h2>
                  <p>{c.descrizione}</p>
                </div>
              </div>
              <ul className="menu-sito__piatti">
                {piatti.map((p) => (
                  <li key={p.codice} className="voce-menu">
                    <FotoPiatto piatto={p} />
                    <div className="voce-menu__testi">
                      <p className="voce-menu__codice">{p.codice}</p>
                      <h3>{p.nome}</h3>
                      <p className="voce-menu__descrizione">{p.descrizione}</p>
                      <ElencoEtichette etichette={p.etichette} className="voce-menu__etichette" />
                      {p.allergeni.length > 0 && (
                        <p className="voce-menu__allergeni">
                          Allergeni: {p.allergeni.map((a) => menu.allergeni[a]?.toLowerCase() ?? a).join(', ')}
                        </p>
                      )}
                    </div>
                    <p className="voce-menu__prezzo">{euro(p.prezzo)}</p>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}

        <p className="menu-sito__nota">
          Gli allergeni sono indicativi: per allergie o intolleranze chiedi sempre al personale. Alcuni prodotti possono
          essere surgelati all’origine.
        </p>
      </div>
    </div>
  )
}
