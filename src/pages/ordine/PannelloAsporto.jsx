import { useEffect, useMemo, useRef, useState } from 'react'
import Pannello from '../../components/Pannello.jsx'
import locale from '../../data/locale.js'
import { minuti, orariRitiro } from '../../utils/orari.js'
import { euro } from '../../utils/formato.js'
import './Pannelli.css'

const VUOTI = { nome: '', telefono: '', email: '', ora: '', pagamento: 'ritiro', carta: '', scadenza: '', cvc: '' }

/**
 * Dati dell'ordine d'asporto: nome, telefono, email (facoltativa), orario di ritiro e pagamento.
 * Il pagamento online è SIMULATO: nessun dato viene inviato né salvato.
 */
export default function PannelloAsporto({ aperto, onChiudi, totale, onConferma }) {
  const [campi, setCampi] = useState(VUOTI)
  const [errori, setErrori] = useState({})
  const [inCorso, setInCorso] = useState(false)
  const timer = useRef(null)
  // Cambiando pagina durante il finto pagamento, il timer si ferma
  useEffect(() => () => clearTimeout(timer.current), [])
  // Se la finestra si chiude durante il finto pagamento, l'ordine non parte
  function chiudi() {
    clearTimeout(timer.current)
    setInCorso(false)
    onChiudi()
  }
  // Gli orari si ricalcolano a ogni apertura della finestra
  const ritiro = useMemo(() => (aperto ? orariRitiro(locale.orari) : null), [aperto])

  function cambia(e) {
    setCampi((c) => ({ ...c, [e.target.name]: e.target.value }))
    setErrori((er) => ({ ...er, [e.target.name]: undefined }))
  }

  function controlla() {
    const er = {}
    if (campi.nome.trim().length < 2) er.nome = 'Scrivi il tuo nome.'
    if (campi.telefono.replace(/\D/g, '').length < 8) er.telefono = 'Scrivi un numero di telefono valido.'
    if (campi.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campi.email)) er.email = 'L’email non sembra giusta (puoi anche lasciarla vuota).'
    if (!campi.ora) er.ora = 'Scegli l’orario di ritiro.'
    else {
      // La finestra può essere rimasta aperta a lungo: l'orario dev'essere ancora valido
      const ora = orariRitiro(locale.orari)
      if (!ora || ora.data.getTime() !== ritiro.data.getTime() || !ora.orari.includes(campi.ora)) er.ora = 'Questo orario non è più disponibile: chiudi e riapri per vedere quelli nuovi.'
    }
    if (campi.pagamento === 'online') {
      if (campi.carta.replace(/\D/g, '').length !== 16) er.carta = 'Il numero della carta ha 16 cifre.'
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(campi.scadenza)) er.scadenza = 'Scrivi la scadenza come MM/AA.'
      if (!/^\d{3}$/.test(campi.cvc)) er.cvc = 'Il CVC ha 3 cifre.'
    }
    return er
  }

  function invia(e) {
    e.preventDefault()
    const er = controlla()
    setErrori(er)
    if (Object.keys(er).length > 0) {
      // Porta il focus sul primo campo sbagliato
      const primo = Object.keys(er)[0]
      e.currentTarget.querySelector(`[name="${primo}"]`)?.focus()
      return
    }
    const quando = new Date(ritiro.data)
    quando.setMinutes(minuti(campi.ora))
    const dati = {
      nome: campi.nome.trim(),
      telefono: campi.telefono.trim(),
      email: campi.email.trim(),
      ritiro: quando.toISOString(),
      pagamento: campi.pagamento,
      pagato: campi.pagamento === 'online',
    }
    if (campi.pagamento === 'online') {
      // Finto pagamento: una breve attesa come una banca vera
      setInCorso(true)
      timer.current = setTimeout(() => {
        setInCorso(false)
        if (onConferma(dati)) setCampi(VUOTI)
      }, 1200)
    } else if (onConferma(dati)) {
      setCampi(VUOTI)
    }
  }

  const campo = (nome, etichetta, props = {}, aiuto) => (
    <div className="campo">
      <label htmlFor={`asp-${nome}`}>{etichetta}</label>
      <input
        id={`asp-${nome}`}
        name={nome}
        value={campi[nome]}
        onChange={cambia}
        aria-invalid={errori[nome] ? true : undefined}
        aria-describedby={errori[nome] ? `asp-err-${nome}` : aiuto ? `asp-aiuto-${nome}` : undefined}
        {...props}
      />
      {aiuto && !errori[nome] && <p id={`asp-aiuto-${nome}`} className="campo__aiuto">{aiuto}</p>}
      {errori[nome] && <p id={`asp-err-${nome}`} className="campo__errore">{errori[nome]}</p>}
    </div>
  )

  return (
    <Pannello aperto={aperto} onChiudi={chiudi} titolo="Ritiro d’asporto">
      {!ritiro ? (
        <p>Al momento non accettiamo ordini d’asporto: chiamaci al {locale.telefono}.</p>
      ) : (
        <form className="modulo-asporto" onSubmit={invia} noValidate>
          {campo('nome', 'Nome', { autoComplete: 'given-name', required: true })}
          {campo('telefono', 'Telefono', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', required: true }, 'Ti chiamiamo solo se c’è un problema con l’ordine.')}
          {campo('email', 'Email (facoltativa)', { type: 'email', autoComplete: 'email' })}

          <fieldset className="campo" aria-invalid={errori.ora ? true : undefined} aria-describedby={errori.ora ? 'asp-err-ora' : undefined}>
            <legend>
              Orario di ritiro <span className="campo__aiuto">· {ritiro.quando}</span>
            </legend>
            {ritiro.quando !== 'oggi' && (
              <p className="campo__aiuto">Per oggi non ci sono più orari: puoi ordinare per {ritiro.quando}.</p>
            )}
            <div className="scelte">
              {ritiro.orari.map((o) => (
                <label key={o} className="scelta">
                  <input type="radio" name="ora" value={o} checked={campi.ora === o} onChange={cambia} />
                  {o}
                </label>
              ))}
            </div>
            {errori.ora && <p id="asp-err-ora" className="campo__errore">{errori.ora}</p>}
          </fieldset>

          <fieldset className="campo">
            <legend>Pagamento</legend>
            <div className="scelte scelte--colonna">
              <label className="scelta">
                <input type="radio" name="pagamento" value="ritiro" checked={campi.pagamento === 'ritiro'} onChange={cambia} />
                Pago al ritiro (contanti o carta)
              </label>
              <label className="scelta">
                <input type="radio" name="pagamento" value="online" checked={campi.pagamento === 'online'} onChange={cambia} />
                Pago adesso con carta
              </label>
            </div>
          </fieldset>

          {campi.pagamento === 'online' && (
            <div className="modulo-asporto__carta">
              <p className="campo__aiuto">
                <strong>Pagamento simulato</strong> per il progetto d’esame: non scrivere i dati di una carta vera.
                Prova con 4242 4242 4242 4242.
              </p>
              {campo('carta', 'Numero della carta', { inputMode: 'numeric', autoComplete: 'off', maxLength: 19 })}
              <div className="modulo-asporto__riga">
                {campo('scadenza', 'Scadenza (MM/AA)', { inputMode: 'numeric', autoComplete: 'off', maxLength: 5, placeholder: '12/28' })}
                {campo('cvc', 'CVC', { inputMode: 'numeric', autoComplete: 'off', maxLength: 3 })}
              </div>
            </div>
          )}

          <button type="submit" className="pulsante pulsante--primario pulsante--largo" disabled={inCorso}>
            {inCorso ? 'Pagamento in corso…' : campi.pagamento === 'online' ? `Paga ${euro(totale)} e invia` : `Invia l’ordine · ${euro(totale)}`}
          </button>
        </form>
      )}
    </Pannello>
  )
}
