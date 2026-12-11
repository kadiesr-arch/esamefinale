// Piccoli dati che restano solo nella scheda del browser (sessionStorage):
// nome del cliente al tavolo, carrello non ancora inviato, chi ordina d'asporto.
// Si perdono chiudendo la scheda. Unico punto che usa sessionStorage per questi dati.

export function leggiSessione(chiave) {
  try {
    return sessionStorage.getItem(chiave)
  } catch {
    return null
  }
}

export function scriviSessione(chiave, valore) {
  try {
    sessionStorage.setItem(chiave, valore)
  } catch {
    // spazio pieno o non disponibile: il dato resta solo finché la pagina è aperta
  }
}
