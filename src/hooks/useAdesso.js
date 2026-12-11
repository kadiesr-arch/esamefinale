import { useEffect, useState } from 'react'

/** L'ora attuale, aggiornata ogni `ogniMs` (per scritte come "7 min fa"). */
export function useAdesso(ogniMs = 30000) {
  const [adesso, setAdesso] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setAdesso(Date.now()), ogniMs)
    return () => clearInterval(t)
  }, [ogniMs])
  return adesso
}
