import { useState } from 'react'
import Pannello from '../../components/Pannello.jsx'
import Quantita from '../../components/Quantita.jsx'
import { COPERTI_MAX, NUMERO_TAVOLI, apriTavolo, cambiaCoperti, liberaTavolo, tavoloAperto } from '../../data/tavoli.js'
import { ora } from '../../utils/formato.js'
import './MappaTavoli.css'

// Cosa dice l'anello colorato attorno alla pizza (in ordine di urgenza)
const STATI = {
  conto: 'Chiede il conto',
  confermare: 'Da confermare',
  pronti: 'Piatti pronti',
}

/** Situazione di un tavolo: aperto o no, e se c'è qualcosa da fare. */
function situazione(archivio, numero) {
  const tavolo = tavoloAperto(archivio, numero)
  const conto = archivio.chiamate.some((c) => c.tavolo === numero && c.tipo === 'conto' && !c.fatta)
  const daConfermare = archivio.giri.filter(
    (g) => g.tipo === 'tavolo' && g.tavolo === numero && !g.confermato && !g.annullato && !g.chiuso,
  ).length
  const giriAperti = archivio.giri.filter((g) => g.tipo === 'tavolo' && g.tavolo === numero && !g.chiuso && !g.annullato)
  // Solo i piatti pronti dei clienti di adesso (non quelli di chi si è già alzato)
  const idGiri = new Set(giriAperti.map((g) => g.id))
  const pronti = archivio.comande.filter((c) => idGiri.has(c.giroId) && c.stato === 'pronta').length
  const giri = giriAperti.length
  const stato = conto ? 'conto' : daConfermare > 0 ? 'confermare' : pronti > 0 ? 'pronti' : null
  return { numero, tavolo, stato, daConfermare, pronti, giri }
}

/**
 * Mappa della sala: una pizza per tavolo.
 * Impasto senza condimento = libero, pizza condita = occupato.
 * L'anello colorato dice cosa c'è da fare (con la scritta sotto, non solo il colore).
 */
export default function MappaTavoli({ archivio }) {
  const [scelto, setScelto] = useState(null)
  const tavoli = Array.from({ length: NUMERO_TAVOLI }, (_, i) => situazione(archivio, i + 1))
  const occupati = tavoli.filter((t) => t.tavolo).length

  return (
    <section className="mappa" aria-labelledby="titolo-mappa">
      <h2 id="titolo-mappa">
        Tavoli <span className="sala__conta">{occupati}/{NUMERO_TAVOLI}</span>
      </h2>
      <ul className="mappa__griglia">
        {tavoli.map((t) => (
          <li key={t.numero}>
            <button
              type="button"
              className={`tavolo${t.tavolo ? ' tavolo--occupato' : ''}${t.stato ? ` tavolo--${t.stato}` : ''}`}
              onClick={() => setScelto(t.numero)}
              aria-label={`Tavolo ${t.numero}: ${
                t.tavolo ? `occupato, ${t.tavolo.coperti} coperti` : 'libero'
              }${t.stato ? `, ${STATI[t.stato].toLowerCase()}` : ''}`}
            >
              <span className="tavolo__pizza">
                <Pizza condita={Boolean(t.tavolo)} />
                <span className="tavolo__numero" aria-hidden="true">{t.numero}</span>
              </span>
              <span className="tavolo__info" aria-hidden="true">
                {t.tavolo ? `${t.tavolo.coperti} pers.` : 'Libero'}
              </span>
              {t.stato && (
                <span className="tavolo__stato" aria-hidden="true">{STATI[t.stato]}</span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <PannelloTavolo
        dati={scelto ? situazione(archivio, scelto) : null}
        onChiudi={() => setScelto(null)}
      />
    </section>
  )
}

/** Disegno della pizza: solo impasto (libero) oppure condita (occupato). */
function Pizza({ condita }) {
  return (
    <svg className="pizza" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle className="pizza__anello" cx="50" cy="50" r="47" />
      <circle className="pizza__cornicione" cx="50" cy="50" r="41" />
      <circle className="pizza__impasto" cx="50" cy="50" r="34" />
      {condita && (
        <g>
          <circle className="pizza__pomodoro" cx="50" cy="50" r="33" />
          <circle className="pizza__mozzarella" cx="38" cy="38" r="7" />
          <circle className="pizza__mozzarella" cx="62" cy="40" r="6" />
          <circle className="pizza__mozzarella" cx="42" cy="64" r="6.5" />
          <circle className="pizza__mozzarella" cx="64" cy="62" r="5.5" />
          <ellipse className="pizza__basilico" cx="52" cy="30" rx="5" ry="2.6" transform="rotate(-30 52 30)" />
          <ellipse className="pizza__basilico" cx="29" cy="54" rx="5" ry="2.6" transform="rotate(40 29 54)" />
          <ellipse className="pizza__basilico" cx="70" cy="51" rx="5" ry="2.6" transform="rotate(70 70 51)" />
        </g>
      )}
    </svg>
  )
}

/** Finestra del tavolo: aprirlo (coperti) oppure vederne codice e coperti, e liberarlo. */
function PannelloTavolo({ dati, onChiudi }) {
  const [coperti, setCoperti] = useState(2)
  const [liberare, setLiberare] = useState(false)
  const [errore, setErrore] = useState(null)

  function chiudi() {
    setCoperti(2)
    setLiberare(false)
    setErrore(null)
    onChiudi()
  }

  function apri() {
    const codice = apriTavolo(dati.numero, coperti)
    setLiberare(false) // la conferma di "libera" non deve restare accesa dopo una nuova apertura
    setErrore(codice ? null : 'Tavolo non aperto: non è stato salvato. Riprova.')
  }

  function libera() {
    liberaTavolo(dati.numero)
    chiudi()
  }

  const tavolo = dati?.tavolo
  let piede = null
  if (dati && !tavolo) {
    piede = (
      <button type="button" className="pulsante pulsante--primario pulsante--largo" onClick={apri}>
        Apri il tavolo per {coperti} {coperti === 1 ? 'persona' : 'persone'}
      </button>
    )
  } else if (tavolo && !liberare) {
    piede = (
      <button type="button" className="pulsante pulsante--largo" onClick={() => setLiberare(true)}>
        Libera il tavolo
      </button>
    )
  } else if (tavolo) {
    piede = (
      <div className="pannello-tavolo__conferma">
        <p>
          Liberare il tavolo {dati.numero}? I clienti non vedranno più i loro ordini e servirà un codice nuovo.
          {dati.daConfermare > 0 && ` ${dati.daConfermare === 1 ? 'Un ordine da confermare verrà chiuso' : `${dati.daConfermare} ordini da confermare verranno chiusi`}.`}
        </p>
        <button type="button" className="pulsante" onClick={() => setLiberare(false)}>
          No, tienilo
        </button>
        <button type="button" className="pulsante pulsante--pericolo" onClick={libera}>
          Sì, libera
        </button>
      </div>
    )
  }

  return (
    <Pannello aperto={Boolean(dati)} onChiudi={chiudi} titolo={dati ? `Tavolo ${dati.numero}` : ''} piede={piede}>
      {dati && !tavolo && (
        <div className="pannello-tavolo">
          <p>Il tavolo è libero. Quante persone si siedono?</p>
          <Quantita
            valore={coperti}
            minimo={1}
            nome="coperti"
            onMeno={() => setCoperti((c) => Math.max(1, c - 1))}
            onPiu={() => setCoperti((c) => Math.min(COPERTI_MAX, c + 1))}
          />
          <p className="pannello-tavolo__nota">All’apertura nasce il codice di 4 cifre da dare a chi ordina con il QR.</p>
          {errore && <p className="campo__errore" role="alert">{errore}</p>}
        </div>
      )}

      {tavolo && (
        <div className="pannello-tavolo">
          <div className="pannello-tavolo__codice">
            <span>Codice per il QR</span>
            <strong>{tavolo.codice}</strong>
          </div>
          <dl className="pannello-tavolo__dati">
            <div>
              <dt>Aperto alle</dt>
              <dd>{ora(tavolo.aperto)}</dd>
            </div>
            <div>
              <dt>Ordini</dt>
              <dd>{dati.giri}</dd>
            </div>
            {dati.stato && (
              <div>
                <dt>Da fare</dt>
                <dd>{STATI[dati.stato]}</dd>
              </div>
            )}
          </dl>
          <div className="pannello-tavolo__coperti">
            <span>Coperti</span>
            <Quantita
              valore={tavolo.coperti}
              minimo={1}
              nome="coperti"
              onMeno={() => cambiaCoperti(dati.numero, Math.max(1, tavolo.coperti - 1))}
              onPiu={() => cambiaCoperti(dati.numero, Math.min(COPERTI_MAX, tavolo.coperti + 1))}
            />
          </div>
        </div>
      )}
    </Pannello>
  )
}
