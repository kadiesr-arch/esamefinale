import { useCallback, useEffect, useState } from 'react'

// Chiavi usate in localStorage (le stesse lette dallo script in index.html)
export const CHIAVE_TEMA = 'erforno:tema'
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

function temaIniziale() {
  const salvato = leggi(CHIAVE_TEMA)
  if (salvato === 'chiaro' || salvato === 'scuro') return salvato
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'scuro' : 'chiaro'
}

/** Tema chiaro/scuro, salvato in localStorage e applicato a <html data-tema>. */
export function useTema() {
  const [tema, setTema] = useState(temaIniziale)

  useEffect(() => {
    document.documentElement.dataset.tema = tema
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'scuro' ? '#1E1614' : '#7A1414')
    scrivi(CHIAVE_TEMA, tema)
  }, [tema])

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
