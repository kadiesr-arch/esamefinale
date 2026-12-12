import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, Phone } from 'lucide-react'
import TitoloSezione from '../../components/TitoloSezione.jsx'
import { inviaPrenotazione, postiLiberi } from '../../data/prenotazioni.js'
import { useArchivio } from '../../hooks/useArchivio.js'
import locale, { linkTelefono } from '../../data/locale.js'
import { chiaveGiorno, minuti, orariPrenotabili } from '../../utils/orari.js'
import './Prenota.css'

const GIORNI_AVANTI = 60 // si prenota fino a 2 mesi prima

/** Data in formato "AAAA-MM-GG" (quello degli <input type="date">), nell'ora locale. */
function isoLocale(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** "2026-12-12" → Date a mezzogiorno (evita sorprese con i fusi orari) */
const daIso = (s) => new Date(`${s}T12:00:00`)

const VUOTO = { data: '', ora: '', persone: '2', nome: '', telefono: '', email: '', note: '' }

/**
 * Prenotazione di un tavolo. Nel mockup la prenotazione NON viene inviata:
 * dopo i controlli compare un riepilogo. Arriva alla Sala (archivio).
 */
export default function Prenota() {
  const [campi, setCampi] = useState(VUOTO)
  const [errori, setErrori] = useState({})
  const [confermata, setConfermata] = useState(null)
  const { personeMax, intervalloMinuti, ultimoIngressoPrimaChiusura, postiPrenotabili, durataTavoloMinuti } = locale.prenotazioni
  const archivio = useArchivio()
  // orario pieno: non restano abbastanza posti per le persone scelte
  const pieno = (o) => postiLiberi(archivio, campi.data, o, postiPrenotabili, durataTavoloMinuti) < Number(campi.persone)

  const [oggi] = useState(() => new Date())
  const min = isoLocale(oggi)
  const massimo = new Date(oggi)
  massimo.setDate(oggi.getDate() + GIORNI_AVANTI)
  const max = isoLocale(massimo)

  // Orari disponibili nel giorno scelto (oggi: solo da mezz'ora in poi)
  let orari = []
  if (campi.data) {
    orari = orariPrenotabili(locale.orari[chiaveGiorno(daIso(campi.data))], intervalloMinuti, ultimoIngressoPrimaChiusura)
    if (campi.data === min) {
      const fra30 = oggi.getHours() * 60 + oggi.getMinutes() + 30
      orari = orari.filter((o) => minuti(o) >= fra30)
    }
  }

  const giornoChiuso = campi.data && (locale.orari[chiaveGiorno(daIso(campi.data))] ?? []).length === 0

  function cambia(e) {
    const { name, value } = e.target
    setCampi((c) => ({ ...c, [name]: value, ...(name === 'data' ? { ora: '' } : {}) }))
  }

  function valida() {
    const e = {}
    if (!campi.data) e.data = 'Scegli il giorno.'
    else if (campi.data < min || campi.data > max) e.data = 'Si può prenotare da oggi a due mesi.'
    else if (giornoChiuso) e.data = 'Quel giorno siamo chiusi: scegline un altro.'
    if (campi.data && !giornoChiuso && !campi.ora) e.ora = orari.length ? 'Scegli l’orario.' : 'Per oggi non ci sono più orari: scegli un altro giorno.'
    else if (campi.ora && pieno(campi.ora)) e.ora = 'A quest’ora non ci sono più posti per tante persone: scegli un altro orario.'
    if (campi.nome.trim().length < 2) e.nome = 'Scrivi il tuo nome.'
    if (!/^\+?[\d\s]{8,15}$/.test(campi.telefono.trim())) e.telefono = 'Scrivi un numero di telefono valido (solo cifre).'
    if (campi.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campi.email)) e.email = 'L’email non sembra corretta.'
    return e
  }

  function invia(evento) {
    evento.preventDefault()
    const e = valida()
    setErrori(e)
    if (Object.keys(e).length > 0) {
      // Porta il focus sul primo campo sbagliato
      document.getElementById(`pren-${Object.keys(e)[0]}`)?.focus()
      return
    }
    const codice = inviaPrenotazione(campi)
    if (!codice) {
      setErrori({ invio: 'Non riesco a salvare la prenotazione: riprova o chiamaci.' })
      return
    }
    setConfermata({ ...campi, codice })
    window.scrollTo({ top: 0 })
  }

  if (confermata) {
    const quando = daIso(confermata.data).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
    return (
      <div className="pagina-sito contenitore prenota">
        <div className="prenota__conferma" role="status">
          <CalendarCheck aria-hidden="true" size={48} strokeWidth={1.4} />
          <h1>Richiesta ricevuta!</h1>
          <p>
            Grazie {confermata.nome.trim()}: tavolo per <strong>{confermata.persone}</strong>{' '}
            {confermata.persone === '1' ? 'persona' : 'persone'}, <strong>{quando}</strong> alle{' '}
            <strong>{confermata.ora}</strong>.
          </p>
          <p>
            Codice prenotazione: <strong className="prenota__codice">{confermata.codice}</strong>
          </p>
          <p className="testo-secondario">
            Demo d’esame: la prenotazione arriva alla Sala di questo browser. Nella versione completa la Sala la
            conferma con un SMS.
          </p>
          <button
            type="button"
            className="pulsante"
            onClick={() => {
              setConfermata(null)
              setCampi(VUOTO)
            }}
          >
            Fai un’altra prenotazione
          </button>
        </div>
      </div>
    )
  }

  const campo = (nome) => ({
    id: `pren-${nome}`,
    name: nome,
    value: campi[nome],
    onChange: cambia,
    'aria-invalid': Boolean(errori[nome]),
    'aria-describedby': errori[nome] ? `err-${nome}` : undefined,
  })
  const errore = (nome) =>
    errori[nome] && (
      <p id={`err-${nome}`} className="campo__errore">
        {errori[nome]}
      </p>
    )

  return (
    <div className="pagina-sito contenitore prenota">
      <TitoloSezione id="t-prenota" occhiello="Ti aspettiamo" livello={1}>
        Prenota un tavolo
      </TitoloSezione>
      <p className="prenota__intro">
        Per gruppi di più di {personeMax} persone chiamaci al{' '}
        <a href={linkTelefono()}>
          <Phone aria-hidden="true" size={14} /> {locale.telefono}
        </a>
        . D’asporto?{' '}
        <Link to="/asporto">Ordina online</Link>.
      </p>

      <form className="prenota__modulo scheda-sito" onSubmit={invia} noValidate>
        {Object.keys(errori).length > 0 && (
          <p className="messaggio messaggio--errore" role="alert">
            Controlla i campi segnati in rosso.
          </p>
        )}

        <div className="prenota__riga">
          <div className="campo">
            <label htmlFor="pren-data">Giorno</label>
            <input type="date" min={min} max={max} {...campo('data')} />
            {errore('data')}
          </div>
          <div className="campo">
            <label htmlFor="pren-persone">Persone</label>
            <select {...campo('persone')}>
              {Array.from({ length: personeMax }, (_, i) => String(i + 1)).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset
          className="prenota__orari"
          aria-describedby={errori.ora ? 'err-ora' : orari.length === 0 ? 'aiuto-ora' : undefined}
        >
          <legend>Orario</legend>
          {!campi.data && <p id="aiuto-ora" className="campo__aiuto">Scegli prima il giorno.</p>}
          {giornoChiuso && <p id="aiuto-ora" className="campo__aiuto">Quel giorno siamo chiusi: scegline un altro.</p>}
          {campi.data && !giornoChiuso && orari.length === 0 && (
            <p id="aiuto-ora" className="campo__aiuto">Per oggi non ci sono più orari disponibili.</p>
          )}
          {orari.length > 0 && (
            <div className="prenota__scelte-ora">
              {orari.map((o, i) => {
                const oraPiena = pieno(o)
                return (
                <label key={o} className={`scelta-ora${oraPiena ? ' scelta-ora--pieno' : ''}`}>
                  {/* il primo orario ha l'id usato per portarci il cursore in caso di errore */}
                  <input type="radio" name="ora" value={o} id={i === 0 ? 'pren-ora' : undefined} checked={campi.ora === o} onChange={cambia} disabled={oraPiena && campi.ora !== o} />
                  <span className="scelta-ora__ora">{o}</span>
                  {oraPiena && <span className="scelta-ora__pieno">pieno</span>}
                </label>
                )
              })}
            </div>
          )}
          {errore('ora')}
        </fieldset>

        <div className="prenota__riga">
          <div className="campo">
            <label htmlFor="pren-nome">Nome</label>
            <input autoComplete="name" maxLength="40" {...campo('nome')} />
            {errore('nome')}
          </div>
          <div className="campo">
            <label htmlFor="pren-telefono">Telefono</label>
            <input type="tel" inputMode="tel" autoComplete="tel" maxLength="16" {...campo('telefono')} />
            {errore('telefono')}
          </div>
        </div>

        <div className="campo">
          <label htmlFor="pren-email">Email (facoltativa)</label>
          <input type="email" autoComplete="email" maxLength="80" {...campo('email')} />
          {errore('email')}
        </div>

        <div className="campo">
          <label htmlFor="pren-note">Note (facoltative)</label>
          <textarea rows="3" maxLength="300" placeholder="Es. seggiolone, allergie, tavolo fuori…" {...campo('note')} />
        </div>

        {errori.invio && <p className="campo__errore" role="alert">{errori.invio}</p>}
        <button type="submit" className="pulsante pulsante--primario pulsante--grande pulsante--largo">
          <CalendarCheck aria-hidden="true" size={20} strokeWidth={1.8} /> Invia la richiesta
        </button>
      </form>
    </div>
  )
}
