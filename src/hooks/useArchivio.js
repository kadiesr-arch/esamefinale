import { useSyncExternalStore } from 'react'
import { iscriviti, leggiArchivio } from '../data/archivio.js'

/** L'archivio condiviso, sempre aggiornato (anche quando cambia in un'altra scheda). */
export function useArchivio() {
  return useSyncExternalStore(iscriviti, leggiArchivio)
}
