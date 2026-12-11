import { useEffect } from 'react'

/** Titolo della scheda del browser per ogni pagina (lo leggono anche i lettori di schermo). */
export function useTitolo(titolo) {
  useEffect(() => {
    document.title = titolo ? `${titolo} · Er Forno` : 'Er Forno · Pizzeria e Trattoria a Roma'
  }, [titolo])
}
