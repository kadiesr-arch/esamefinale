import { useContext } from 'react'
import { ContestoStaff } from '../context/contestoStaff.js'

/** { ruolo, accedi(pin), esci() } del personale. Va usato dentro <SessioneStaffProvider>. */
export function useSessioneStaff() {
  const valore = useContext(ContestoStaff)
  if (!valore) throw new Error('useSessioneStaff va usato dentro <SessioneStaffProvider>')
  return valore
}
