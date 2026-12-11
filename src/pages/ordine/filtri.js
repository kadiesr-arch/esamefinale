// Filtri del menu per il cliente.

export const FILTRI_VUOTI = { dieta: null, escludi: [], senza: [] }

/** Quanti filtri sono attivi (per il pallino sul pulsante "Filtra"). */
export function contaFiltri(f) {
  return (f.dieta ? 1 : 0) + f.escludi.length + f.senza.length
}

/** true se il piatto passa tutti i filtri attivi. */
export function passaFiltri(piatto, f) {
  // "vegano" è più severo di "vegetariano": un piatto vegano va bene anche per i vegetariani
  if (f.dieta === 'vegetariano' && !piatto.etichette.some((e) => e === 'vegetariano' || e === 'vegano')) return false
  if (f.dieta === 'vegano' && !piatto.etichette.includes('vegano')) return false
  if (f.escludi.some((e) => piatto.etichette.includes(e))) return false
  if (f.senza.some((a) => piatto.allergeni.includes(a))) return false
  return true
}

/** Allergeni presenti almeno in un piatto (inutile proporre "senza lupini" se non ci sono). */
export function allergeniPresenti(menu) {
  const presenti = new Set(menu.piatti.flatMap((p) => p.allergeni))
  return Object.keys(menu.allergeni).filter((a) => presenti.has(a))
}
