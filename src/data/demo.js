// Dati finti per il mockup (Step 2).
// Nello Step 3 saranno sostituiti dall'archivio sincronizzato tra le schede.

/** Numero di tavoli della sala. */
export const NUMERO_TAVOLI = 20

/** Coperti di un tavolo appena aperto dalla Sala (finto). */
export const COPERTI_DEMO = 2

/** Il codice di 4 cifre per agganciarsi al tavolo: nel mockup va bene qualsiasi codice. */
export function codiceTavoloValido(codice) {
  return /^\d{4}$/.test(codice)
}
