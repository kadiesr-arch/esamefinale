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
