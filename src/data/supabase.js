// Collegamento a Supabase (facoltativo).
// Se in .env (o su Netlify) ci sono VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY,
// l'archivio del locale viene salvato in UNA riga della tabella "archivio"
// (colonne: id = 1, dati = jsonb) e arriva in tempo reale a tutti i dispositivi.
// Senza queste variabili il sito funziona come prima, solo nel browser.
import { createClient } from '@supabase/supabase-js'

const URL = import.meta.env.VITE_SUPABASE_URL
const CHIAVE = import.meta.env.VITE_SUPABASE_ANON_KEY
const TABELLA = 'archivio'
const RIGA = 1

export const supabase = URL && CHIAVE ? createClient(URL, CHIAVE) : null

/** Legge i dati salvati su Supabase (null se non c'è ancora niente o in caso di errore). */
export async function scaricaArchivio() {
  if (!supabase) return null
  const { data, error } = await supabase.from(TABELLA).select('dati').eq('id', RIGA).maybeSingle()
  if (error) {
    console.warn('Supabase: lettura non riuscita', error.message)
    return null
  }
  return data?.dati ?? null
}

/** Salva tutto l'archivio su Supabase. */
export async function caricaArchivio(dati) {
  if (!supabase) return
  const { error } = await supabase.from(TABELLA).upsert({ id: RIGA, dati, aggiornato: new Date().toISOString() })
  if (error) console.warn('Supabase: salvataggio non riuscito', error.message)
}

/** Chiama `funzione(dati)` ogni volta che un altro dispositivo cambia l'archivio. */
export function ascoltaArchivio(funzione) {
  if (!supabase) return () => {}
  const canale = supabase
    .channel('archivio')
    .on('postgres_changes', { event: '*', schema: 'public', table: TABELLA, filter: `id=eq.${RIGA}` }, (e) => {
      if (e.new?.dati) funzione(e.new.dati)
    })
    .subscribe()
  return () => supabase.removeChannel(canale)
}
