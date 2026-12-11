import { useCallback, useMemo, useState } from 'react'

// Carrello dell'ordine in corso. Nello Step 2 vive solo nella pagina:
// ricaricando si svuota. Nello Step 3 passerà all'archivio sincronizzato.

/** Lo stesso piatto con note diverse è una riga diversa (es. "senza basilico"). */
const chiaveRiga = (codice, note) => `${codice}|${note.trim().toLowerCase()}`

export function useCarrello(menu) {
  const [righe, setRighe] = useState([])

  const aggiungi = useCallback((codice, quantita = 1, note = '') => {
    const chiave = chiaveRiga(codice, note)
    setRighe((attuali) => {
      const esistente = attuali.find((r) => r.chiave === chiave)
      if (esistente) {
        return attuali.map((r) => (r.chiave === chiave ? { ...r, quantita: r.quantita + quantita } : r))
      }
      return [...attuali, { chiave, codice, quantita, note: note.trim() }]
    })
  }, [])

  /** Aumenta o diminuisce di `delta`; a zero la riga sparisce. */
  const cambiaQuantita = useCallback((chiave, delta) => {
    setRighe((attuali) =>
      attuali
        .map((r) => (r.chiave === chiave ? { ...r, quantita: r.quantita + delta } : r))
        .filter((r) => r.quantita > 0),
    )
  }, [])

  const rimuovi = useCallback((chiave) => setRighe((attuali) => attuali.filter((r) => r.chiave !== chiave)), [])
  const svuota = useCallback(() => setRighe([]), [])

  // Righe con i dati del piatto (nome, prezzo…) già agganciati
  const dettaglio = useMemo(() => {
    if (!menu) return []
    return righe
      .map((r) => ({ ...r, piatto: menu.piatti.find((p) => p.codice === r.codice) }))
      .filter((r) => r.piatto)
  }, [righe, menu])

  const totale = dettaglio.reduce((somma, r) => somma + r.piatto.prezzo * r.quantita, 0)
  const pezzi = righe.reduce((somma, r) => somma + r.quantita, 0)

  /** Quanti pezzi di un piatto ci sono nel carrello (tutte le note insieme). */
  const quantitaDi = useCallback(
    (codice) => righe.filter((r) => r.codice === codice).reduce((s, r) => s + r.quantita, 0),
    [righe],
  )

  return { righe: dettaglio, totale, pezzi, aggiungi, cambiaQuantita, rimuovi, svuota, quantitaDi }
}
