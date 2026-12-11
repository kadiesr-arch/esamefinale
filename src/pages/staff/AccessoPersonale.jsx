import { useCallback, useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import SchermataBenvenuto from '../../components/SchermataBenvenuto.jsx'
import Tastierino from '../../components/Tastierino.jsx'
import { ruoliSenzaPin } from '../../config/pin.js'
import { useSessioneStaff } from '../../hooks/useSessioneStaff.js'
import './AccessoPersonale.css'

const LUNGHEZZA = 4
const TENTATIVI_MAX = 5 // dopo 5 PIN sbagliati di fila…
const PAUSA_SECONDI = 30 // …il tastierino si blocca per 30 secondi

/** Ingresso del personale: un PIN di 4 cifre per ruolo (Cassa, Sala, Pizzeria, Cucina, Bar). */
export default function AccessoPersonale() {
  const { ruolo, accedi } = useSessioneStaff()
  const vai = useNavigate()
  const [pin, setPin] = useState('')
  const [errore, setErrore] = useState('')
  const [sbagliati, setSbagliati] = useState(0)
  const [secondiBlocco, setSecondiBlocco] = useState(0)
  const [scossa, setScossa] = useState(0) // cambia a ogni errore per far ripartire l'animazione
  const mancanti = ruoliSenzaPin()
  const bloccato = secondiBlocco > 0

  // Conto alla rovescia del blocco
  useEffect(() => {
    if (!bloccato) return
    const t = setTimeout(() => setSecondiBlocco((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [bloccato, secondiBlocco])

  const verifica = useCallback(
    (completo) => {
      const trovato = accedi(completo)
      if (trovato) {
        vai(`/staff/${trovato.id}`, { replace: true })
        return
      }
      const nuovi = sbagliati + 1
      setSbagliati(nuovi)
      setPin('')
      setScossa((s) => s + 1)
      navigator.vibrate?.(150)
      if (nuovi >= TENTATIVI_MAX) {
        setSbagliati(0)
        setSecondiBlocco(PAUSA_SECONDI)
        setErrore('')
      } else {
        setErrore(`PIN non valido. Tentativi rimasti: ${TENTATIVI_MAX - nuovi}.`)
      }
    },
    [accedi, sbagliati, vai],
  )

  const cifra = useCallback(
    (c) => {
      if (bloccato || pin.length >= LUNGHEZZA) return
      setErrore('')
      const nuovo = pin + c
      setPin(nuovo)
      // Alla quarta cifra si controlla subito, senza premere "OK" (piccola pausa per vedere il 4° pallino)
      if (nuovo.length === LUNGHEZZA) setTimeout(() => verifica(nuovo), 150)
    },
    [bloccato, pin, verifica],
  )

  const cancella = useCallback(() => setPin((p) => p.slice(0, -1)), [])

  // Da computer: si scrive il PIN anche con la tastiera
  useEffect(() => {
    function tasto(e) {
      if (e.target.closest?.('dialog, input, textarea')) return
      if (/^\d$/.test(e.key)) cifra(e.key)
      else if (e.key === 'Backspace') cancella()
    }
    window.addEventListener('keydown', tasto)
    return () => window.removeEventListener('keydown', tasto)
  }, [cifra, cancella])

  // Già dentro? Vai direttamente alla propria pagina
  if (ruolo) return <Navigate to={`/staff/${ruolo.id}`} replace />

  return (
    <SchermataBenvenuto sottotitolo="Area personale" titolo="Inserisci il tuo PIN">
      <div className="accesso-staff">
        <p className="accesso-staff__aiuto">Ogni ruolo ha il suo PIN di 4 cifre. Puoi usare anche la tastiera del computer.</p>

        {mancanti.length > 0 && (
          <p className="messaggio messaggio--errore" role="alert">
            Mancano i PIN per: {mancanti.join(', ')}. Segui le istruzioni in ISTRUZIONI-PIN.md.
          </p>
        )}

        <div key={scossa} className={`accesso-staff__puntini${scossa ? ' accesso-staff__puntini--errore' : ''}`} aria-hidden="true">
          {Array.from({ length: LUNGHEZZA }, (_, i) => (
            <span key={i} className={i < pin.length ? 'pieno' : ''} />
          ))}
        </div>
        <p className="solo-sr" aria-live="polite">
          {pin.length} cifre su {LUNGHEZZA}
        </p>

        <p className="accesso-staff__errore" role="alert">
          {bloccato ? `Troppi tentativi. Riprova tra ${secondiBlocco} secondi.` : errore}
        </p>

        <Tastierino onCifra={cifra} onCancella={cancella} disabilitato={bloccato} />
      </div>
    </SchermataBenvenuto>
  )
}
