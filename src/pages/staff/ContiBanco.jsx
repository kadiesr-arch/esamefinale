import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import MessaggioStato from '../../components/MessaggioStato.jsx'
import Pannello from '../../components/Pannello.jsx'
import { ICONE_ORDINE } from '../../config/icone.js'
import { apriContoBanco, cambiaRigaBanco, chiudiContoBanco, contiBanco, riapriContoBanco, totaleConto } from '../../data/banco.js'
import { repartoDi } from '../../data/menu.js'
import { euro, minutiFa } from '../../utils/formato.js'
import './ContiBanco.css'

/**
 * Banco bar: conti di chi consuma al bancone. Il Bar apre un conto, aggiunge bevande e dolci
 * e lo chiude: il conto aspetta la Cassa. Più conti aperti insieme.
 */
export default function ContiBanco({ archivio, menu, adesso }) {
  const [nuovoAperto, setNuovoAperto] = useState(false)
  const [nome, setNome] = useState('')
  const [contoAperto, setContoAperto] = useState(null) // id del conto in modifica
  const conti = contiBanco(archivio)
  const aperti = conti.filter((c) => c.stato === 'aperto')
  const daIncassare = conti.filter((c) => c.stato === 'da-incassare')
  // Primo "Banco N" non usato dai conti ancora aperti
  let n = 1
  while (conti.some((c) => c.nome === `Banco ${n}`)) n++
  const nomePredefinito = `Banco ${n}`
  const [errore, setErrore] = useState(false)
  const conto = conti.find((c) => c.id === contoAperto && c.stato === 'aperto') ?? null

  // Al banco si servono solo bevande e dolci (i piatti del reparto Bar), disponibili
  const piattiBar = menu.piatti.filter((p) => repartoDi(menu, p) === 'bar' && p.disponibile !== false && !archivio.esauriti.includes(p.codice))

  function crea(e) {
    e.preventDefault()
    const id = apriContoBanco(nome || nomePredefinito)
    setErrore(!id)
    if (!id) return
    setNome('')
    setNuovoAperto(false)
    setContoAperto(id)
  }

  return (
    <section className="banco" aria-labelledby="titolo-banco">
      <div className="banco__testa">
        <h2 id="titolo-banco">
          <img src={ICONE_ORDINE.banco} alt="" width="36" height="36" /> Banco
        </h2>
        <button type="button" className="pulsante pulsante--primario" onClick={() => {
          setErrore(false)
          setNuovoAperto(true)
        }}>
          <Plus aria-hidden="true" size={20} /> Conto banco
        </button>
      </div>

      {conti.length === 0 ? (
        <p className="reparto__vuoto">Nessun conto al banco.</p>
      ) : (
        <ul className="banco__conti" aria-live="polite">
          {aperti.map((c) => (
            <li key={c.id}>
              <button type="button" className="banco__conto" onClick={() => setContoAperto(c.id)}>
                <strong>{c.nome}</strong>
                <span>{c.righe.reduce((s, r) => s + r.quantita, 0)} pezzi · {euro(totaleConto(c))}</span>
                <span className="banco__ora">aperto {minutiFa(c.creato, adesso)}</span>
              </button>
            </li>
          ))}
          {daIncassare.map((c) => (
            <li key={c.id} className="banco__conto banco__conto--chiuso">
              <strong>{c.nome}</strong>
              <span>{euro(totaleConto(c))}</span>
              <span className="stato stato--preparazione">Alla Cassa</span>
              <button type="button" className="pulsante" onClick={() => riapriContoBanco(c.id)} aria-label={`Riapri il conto ${c.nome}`}>
                Riapri
              </button>
            </li>
          ))}
        </ul>
      )}

      <Pannello aperto={nuovoAperto} onChiudi={() => setNuovoAperto(false)} titolo="Nuovo conto banco">
        <form className="banco__nuovo" onSubmit={crea}>
          <div className="campo">
            <label htmlFor="banco-nome">Nome o numero (facoltativo)</label>
            <input id="banco-nome" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={30} autoComplete="off" />
            <p className="campo__aiuto">Es. “Marco” o “Signora col cappello”. Vuoto: “{nomePredefinito}”.</p>
            {errore && <p className="campo__errore" role="alert">Conto non salvato: riprova.</p>}
          </div>
          <button type="submit" className="pulsante pulsante--primario pulsante--largo">Apri il conto</button>
        </form>
      </Pannello>

      <Pannello
        aperto={Boolean(conto)}
        onChiudi={() => setContoAperto(null)}
        titolo={conto ? `Conto: ${conto.nome}` : 'Conto'}
        piede={
          conto && (
            <div className="riepilogo">
              <p className="riepilogo__totale">
                <span>Totale</span>
                <strong>{euro(totaleConto(conto))}</strong>
              </p>
              <button
                type="button"
                className="pulsante pulsante--primario pulsante--largo"
                onClick={() => {
                  chiudiContoBanco(conto.id)
                  setContoAperto(null)
                }}
              >
                {conto.righe.length === 0 ? 'Chiudi (conto vuoto: viene tolto)' : 'Chiudi e manda alla Cassa'}
              </button>
            </div>
          )
        }
      >
        {conto && (
          piattiBar.length === 0 ? (
            <MessaggioStato titolo="Niente da servire">Bevande e dolci sono tutti esauriti.</MessaggioStato>
          ) : (
            <ul className="banco__piatti">
              {piattiBar.map((p) => {
                const q = conto.righe.find((r) => r.codice === p.codice)?.quantita ?? 0
                return (
                  <li key={p.codice} className={q > 0 ? 'banco__piatto banco__piatto--scelto' : 'banco__piatto'}>
                    <span>
                      <span className="reparto__codice">{p.codice}</span> {p.nome}
                      <span className="banco__prezzo">{euro(p.prezzo)}</span>
                    </span>
                    <span className="banco__quantita">
                      <button type="button" className="pulsante-icona" disabled={q === 0} onClick={() => cambiaRigaBanco(conto.id, p, -1)} aria-label={`Togli un ${p.nome}`}>
                        <Minus aria-hidden="true" size={20} />
                      </button>
                      <strong aria-live="polite">{q}</strong>
                      <button type="button" className="pulsante-icona" onClick={() => cambiaRigaBanco(conto.id, p, 1)} aria-label={`Aggiungi un ${p.nome}`}>
                        <Plus aria-hidden="true" size={20} />
                      </button>
                    </span>
                  </li>
                )
              })}
            </ul>
          )
        )}
      </Pannello>
    </section>
  )
}
