import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import BarraCategorie from '../../components/BarraCategorie.jsx'
import InfoPiatto from '../../components/InfoPiatto.jsx'
import LayoutSito from '../../components/LayoutSito.jsx'
import MessaggioStato from '../../components/MessaggioStato.jsx'
import SchedaPiatto from '../../components/SchedaPiatto.jsx'
import { piattiDisponibili } from '../../data/menu.js'
import { useMenu } from '../../hooks/useMenu.js'
import { useTitolo } from '../../hooks/useTitolo.js'
import { euro } from '../../utils/formato.js'
import './MenuPubblico.css'

/**
 * Menu del sito pubblico: stesse categorie e schede della schermata d'ordine
 * (dati sempre da src/data/menu.js), ma senza carrello. In basso un pulsante fisso "Ordina d'asporto".
 */
export default function MenuPubblico() {
  useTitolo('Menu')
  const { fase, menu, riprova } = useMenu()
  const [categoria, setCategoria] = useState('pizze')
  const [piattoAperto, setPiattoAperto] = useState(null)

  const disponibili = useMemo(() => (menu ? piattiDisponibili(menu) : []), [menu])
  const conteggi = useMemo(() => {
    const c = {}
    for (const p of disponibili) c[p.categoria] = (c[p.categoria] ?? 0) + 1
    return c
  }, [disponibili])
  const piattiCategoria = disponibili.filter((p) => p.categoria === categoria)
  const infoCategoria = menu?.categorie.find((c) => c.id === categoria)

  function scegliCategoria(id) {
    setCategoria(id)
    window.scrollTo({ top: 0 })
  }

  const pulsanteAsporto = (
    <Link to="/asporto" className="pulsante pulsante--primario pulsante--largo">
      <ShoppingBag aria-hidden="true" size={20} strokeWidth={1.8} />
      Ordina d’asporto
    </Link>
  )

  return (
    <LayoutSito className="menu-pubblico">
      {fase === 'caricamento' && (
        <div className="menu-pubblico__corpo" aria-busy="true">
          <h1 className="solo-sr">Menu</h1>
          <p className="solo-sr" role="status">Caricamento del menu…</p>
          <div className="menu-pubblico__scheletro-categorie" aria-hidden="true" />
          <div className="menu-pubblico__piatti" aria-hidden="true">
            <ul className="menu-pubblico__griglia">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="menu-pubblico__scheletro" />
              ))}
            </ul>
          </div>
        </div>
      )}

      {fase === 'errore' && (
        <div className="sezione">
          <h1 className="solo-sr">Menu</h1>
          <MessaggioStato
            tipo="errore"
            titolo="Non riusciamo a caricare il menu"
            azione={<button type="button" className="pulsante pulsante--primario" onClick={riprova}>Riprova</button>}
          >
            Controlla la connessione e riprova.
          </MessaggioStato>
        </div>
      )}

      {fase === 'pronto' && (
        <div className="menu-pubblico__corpo">
          <BarraCategorie categorie={menu.categorie} attiva={categoria} onScegli={scegliCategoria} conteggi={conteggi} />

          <div className="menu-pubblico__piatti">
            <div className="menu-pubblico__titolo">
              <p className="sezione__occhiello">Il nostro menu</p>
              <h1>{infoCategoria?.nome}</h1>
              {infoCategoria?.descrizione && <p>{infoCategoria.descrizione}</p>}
            </div>

            {piattiCategoria.length === 0 ? (
              <MessaggioStato titolo="Nessun piatto disponibile">
                In questa categoria oggi non c’è niente: prova le altre.
              </MessaggioStato>
            ) : (
              <ul className="menu-pubblico__griglia">
                {piattiCategoria.map((p) => (
                  <li key={p.codice}>
                    <SchedaPiatto piatto={p} onApri={() => setPiattoAperto(p)} />
                  </li>
                ))}
              </ul>
            )}

            <p className="menu-pubblico__nota">
              Tocca un piatto per vedere allergeni e caratteristiche. Coperto al tavolo {euro(menu.coperto)}; per l’asporto niente coperto.
            </p>
          </div>
        </div>
      )}

      {/* Pulsante fisso in basso, sempre a portata di pollice */}
      <div className="menu-pubblico__barra">{pulsanteAsporto}</div>

      {menu && (
        <InfoPiatto
          piatto={piattoAperto}
          nomiAllergeni={menu.allergeni}
          onChiudi={() => setPiattoAperto(null)}
          azione={pulsanteAsporto}
        />
      )}
    </LayoutSito>
  )
}
