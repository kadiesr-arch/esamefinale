// Icone a linea sottile (lucide-react) per categorie ed etichette del menu.
import { Beef, CakeSlice, CookingPot, Flame, Leaf, Pizza, Salad, Sprout, Wine } from 'lucide-react'

export const ICONE_CATEGORIE = {
  pizze: Pizza,
  antipasti: Salad,
  primi: CookingPot,
  secondi: Beef,
  dolci: CakeSlice,
  bevande: Wine,
}

export const ETICHETTE = {
  vegetariano: { nome: 'Vegetariano', Icona: Leaf },
  vegano: { nome: 'Vegano', Icona: Sprout },
  piccante: { nome: 'Piccante', Icona: Flame },
  alcolico: { nome: 'Alcolico', Icona: Wine },
}

/** Icone illustrate dei tipi di ordine (public/icone/): conti della Cassa, intestazioni, sito. */
export const ICONE_ORDINE = {
  tavolo: '/icone/ordine-tavolo.webp',
  asporto: '/icone/ordine-asporto.webp',
  banco: '/icone/ordine-banco.webp',
}

/** Pizze della mappa dei tavoli in Sala: impasto = libero, Margherita = occupato. */
export const ICONE_TAVOLO = {
  libero: '/icone/tavolo-libero.webp',
  occupato: '/icone/tavolo-occupato.webp',
}
