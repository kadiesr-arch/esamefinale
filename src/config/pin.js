// Ruoli del personale: nome, icona illustrata (public/icone/) e PIN.
// PIN del personale letti dalle variabili d'ambiente (vedi ISTRUZIONI-PIN.md).
// Nessun PIN è scritto nel codice.

export const RUOLI_STAFF = [
  { id: 'cassa', nome: 'Cassa', icona: '/icone/ruolo-cassa.webp', pin: import.meta.env.VITE_PIN_CASSA },
  { id: 'sala', nome: 'Sala', icona: '/icone/ruolo-sala.webp', pin: import.meta.env.VITE_PIN_SALA },
  { id: 'pizza', nome: 'Pizzeria', icona: '/icone/ruolo-pizza.webp', pin: import.meta.env.VITE_PIN_PIZZA },
  { id: 'cucina', nome: 'Cucina', icona: '/icone/ruolo-cucina.webp', pin: import.meta.env.VITE_PIN_CUCINA },
  { id: 'bar', nome: 'Bar', icona: '/icone/ruolo-bar.webp', pin: import.meta.env.VITE_PIN_BAR },
]

/** Restituisce il ruolo che corrisponde al PIN, oppure null. */
export function ruoloDaPin(pin) {
  if (!/^\d{4}$/.test(pin)) return null
  return RUOLI_STAFF.find((r) => r.pin === pin) ?? null
}

/** Ruoli senza PIN valido nel file .env (utile per avvisare chi installa). */
export function ruoliSenzaPin() {
  return RUOLI_STAFF.filter((r) => !/^\d{4}$/.test(r.pin ?? '')).map((r) => r.nome)
}
