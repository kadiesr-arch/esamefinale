import { useCallback, useEffect, useState } from 'react'

// Chiavi usate in localStorage (le stesse lette dallo script in index.html)
export const CHIAVE_TEMA = 'erforno:tema'
// Il sito vetrina ha un tema suo, scuro all'inizio (stile elegante), separato da quello del gestionale
export const CHIAVE_TEMA_SITO = 'erforno:tema-sito'
export const CHIAVE_DISLESSIA = 'erforno:dislessia'

function leggi(chiave) {
  try {
    return localStorage.getItem(chiave)
  } catch {
    return null // es. navigazione privata con storage bloccato
  }
}

function scrivi(chiave, valore) {
  try {
    localStorage.setItem(chiave, valore)
  } catch {
    /* se non si può salvare, la preferenza vale solo per questa visita */
  }
}

function temaIniziale(area) {
  const salvato = leggi(area === 'sito' ? CHIAVE_TEMA_SITO : CHIAVE_TEMA)
  if (salvato === 'chiaro' || salvato === 'scuro') return salvato
  if (area === 'sito') return 'scuro'
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'scuro' : 'chiaro'
}

/**
 * Tema chiaro/scuro, salvato in localStorage e applicato a <html data-tema>.
 * `area`: 'gestionale' (ordini e personale) oppure 'sito' (sito vetrina, scuro all'inizio).
 * Ogni area ricorda la sua scelta: entrando in una pagina si applica il tema di quell'area.
 */
export function useTema(area = 'gestionale') {
  const [tema, setTema] = useState(() => temaIniziale(area))

  useEffect(() => {
    document.documentElement.dataset.tema = tema
    const colore = tema === 'chiaro' ? '#7A1414' : area === 'sito' ? '#140C0B' : '#1C1C1E'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colore)
    scrivi(area === 'sito' ? CHIAVE_TEMA_SITO : CHIAVE_TEMA, tema)
  }, [tema, area])

  const alterna = useCallback(() => setTema((t) => (t === 'scuro' ? 'chiaro' : 'scuro')), [])
  return { tema, alterna }
}

/** Modalità lettura facilitata: classe .dyslexia-mode su <html>, salvata in localStorage. */
export function useDislessia() {
  const [attiva, setAttiva] = useState(() => leggi(CHIAVE_DISLESSIA) === '1')

  useEffect(() => {
    document.documentElement.classList.toggle('dyslexia-mode', attiva)
    scrivi(CHIAVE_DISLESSIA, attiva ? '1' : '0')
  }, [attiva])

  const alterna = useCallback(() => setAttiva((a) => !a), [])
  return { attiva, alterna }
}
