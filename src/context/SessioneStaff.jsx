import { useCallback, useMemo, useState } from 'react'
import { accedi as accediDati, esci as esciDati, ruoloCorrente } from '../data/accesso.js'
import { ContestoStaff } from './contestoStaff.js'

/** Tiene in memoria chi del personale è entrato e lo passa a tutte le pagine. */
export function SessioneStaffProvider({ children }) {
  const [ruolo, setRuolo] = useState(ruoloCorrente)

  const accedi = useCallback((pin) => {
    const trovato = accediDati(pin)
    if (trovato) setRuolo(trovato)
    return trovato
  }, [])

  const esci = useCallback(() => {
    esciDati()
    setRuolo(null)
  }, [])

  const valore = useMemo(() => ({ ruolo, accedi, esci }), [ruolo, accedi, esci])
  return <ContestoStaff.Provider value={valore}>{children}</ContestoStaff.Provider>
}
