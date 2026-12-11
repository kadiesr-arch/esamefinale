import { Component } from 'react'
import MessaggioStato from './MessaggioStato.jsx'

/**
 * "Rete di sicurezza": se un pezzo dell'app non si scarica (es. il tablet perde il Wi-Fi)
 * invece della pagina bianca mostra un messaggio con il pulsante Ricarica.
 * (In React questa funzione esiste solo con i componenti "a classe".)
 */
export default class ErroreCaricamento extends Component {
  state = { errore: false }

  static getDerivedStateFromError() {
    return { errore: true }
  }

  render() {
    if (!this.state.errore) return this.props.children
    return (
      <div style={{ padding: 'var(--sp-5) var(--sp-4)', display: 'grid', justifyItems: 'center' }}>
        <MessaggioStato
          tipo="errore"
          titolo="Non riesco a caricare la pagina"
          azione={
            <button type="button" className="pulsante pulsante--primario" onClick={() => window.location.reload()}>
              Ricarica
            </button>
          }
        >
          Controlla la connessione a internet e riprova.
        </MessaggioStato>
      </div>
    )
  }
}
