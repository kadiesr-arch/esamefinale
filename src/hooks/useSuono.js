import { useCallback, useEffect, useRef, useState } from 'react'

// Avviso sonoro per le nuove comande. I browser lasciano suonare una pagina
// solo dopo un tocco: per questo c’è un pulsante per attivarlo (reparti e Sala).
// Il suono è creato dal browser (Web Audio), niente file audio.

export function useSuono() {
  const [attivo, setAttivo] = useState(false)
  const contesto = useRef(null)

  // Uscendo dalla pagina il suono del browser si chiude (tablet acceso tutta la sera)
  useEffect(() => () => contesto.current?.close(), [])

  const suona = useCallback(() => {
    const ctx = contesto.current
    if (!ctx) return
    // Due note brevi, "din-don"
    ;[880, 660].forEach((frequenza, i) => {
      const inizio = ctx.currentTime + i * 0.18
      const osc = ctx.createOscillator()
      const volume = ctx.createGain()
      osc.frequency.value = frequenza
      volume.gain.setValueAtTime(0.0001, inizio)
      volume.gain.exponentialRampToValueAtTime(0.25, inizio + 0.02)
      volume.gain.exponentialRampToValueAtTime(0.0001, inizio + 0.16)
      osc.connect(volume).connect(ctx.destination)
      osc.start(inizio)
      osc.stop(inizio + 0.17)
    })
  }, [])

  const cambia = useCallback(() => {
    if (attivo) {
      contesto.current?.close()
      contesto.current = null
      setAttivo(false)
      return
    }
    const Audio = window.AudioContext ?? window.webkitAudioContext
    if (!Audio) return
    contesto.current = new Audio()
    setAttivo(true)
    suona() // prova: si sente subito che funziona
  }, [attivo, suona])

  return { attivo, cambia, suona }
}
