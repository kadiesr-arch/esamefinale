import { useState } from 'react'
import Intestazione from '../../components/Intestazione.jsx'
import { codiceTavoloValido } from '../../data/demo.js'
import marchio from '../../assets/logo/logo-er-forno.svg'
import marchioScuro from '../../assets/logo/logo-er-forno-scuro.svg'
import './AccessoTavolo.css'

/**
 * Chi inquadra il QR del tavolo col proprio telefono inserisce il codice di 4 cifre
 * (lo dà il cameriere quando apre il tavolo) e il proprio nome.
 * Nel mockup qualsiasi codice di 4 cifre è accettato.
 */
export default function AccessoTavolo({ numero, onEntra }) {
  const [codice, setCodice] = useState('')
  const [nome, setNome] = useState('')
  const [errori, setErrori] = useState({})

  function invia(evento) {
    evento.preventDefault()
    const nuovi = {}
    if (!codiceTavoloValido(codice)) nuovi.codice = 'Il codice è di 4 cifre: chiedilo al cameriere.'
    if (nome.trim().length < 2) nuovi.nome = 'Scrivi il tuo nome (almeno 2 lettere).'
    setErrori(nuovi)
    if (Object.keys(nuovi).length === 0) onEntra(nome.trim())
  }

  return (
    <>
      <Intestazione sottotitolo={`Tavolo ${numero}`} />
      <main id="contenuto" className="accesso">
        <img className="accesso__logo logo-chiaro" src={marchio} alt="" width="120" height="120" />
        <img className="accesso__logo logo-scuro" src={marchioScuro} alt="" width="120" height="120" />
        <h1>Benvenuti al tavolo {numero}</h1>
        <p>Inserisci il codice che ti ha dato il cameriere e il tuo nome: poi ordini dal telefono.</p>

        <form className="accesso__modulo" onSubmit={invia} noValidate>
          <div className="campo">
            <label htmlFor="codice-tavolo">Codice del tavolo</label>
            <input
              id="codice-tavolo"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength="4"
              placeholder="4 cifre"
              value={codice}
              onChange={(e) => setCodice(e.target.value.replace(/\D/g, ''))}
              aria-invalid={Boolean(errori.codice)}
              aria-describedby={errori.codice ? 'errore-codice' : 'aiuto-codice'}
              className="accesso__codice"
            />
            {errori.codice ? (
              <p id="errore-codice" className="campo__errore">{errori.codice}</p>
            ) : (
              <p id="aiuto-codice" className="campo__aiuto">Demo: va bene qualsiasi numero di 4 cifre.</p>
            )}
          </div>

          <div className="campo">
            <label htmlFor="nome-cliente">Il tuo nome</label>
            <input
              id="nome-cliente"
              autoComplete="given-name"
              maxLength="30"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              aria-invalid={Boolean(errori.nome)}
              aria-describedby={errori.nome ? 'errore-nome' : undefined}
            />
            {errori.nome && <p id="errore-nome" className="campo__errore">{errori.nome}</p>}
          </div>

          <button type="submit" className="pulsante pulsante--primario pulsante--largo">
            Entra e ordina
          </button>
        </form>
      </main>
    </>
  )
}
