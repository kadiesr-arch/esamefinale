import './FotoPiatto.css'

/** Per "/foto/PZ-01.webp" restituisce la copia piccola "/foto/480/PZ-01.webp". */
function versionePiccola(foto) {
  return foto.startsWith('/foto/') ? foto.replace('/foto/', '/foto/480/') : null
}

/**
 * Foto del piatto in formato 4:3.
 * Le foto stanno in public/foto/ (1008 px) con una copia piccola in public/foto/480/:
 * il browser scarica quella adatta allo schermo (sul telefono la piccola, più veloce).
 * Dopo aver aggiunto una foto: python3 scripts/foto-piccole.py
 * Se il campo `foto` di menu.json è vuoto resta uno spazio tinta unita.
 */
export default function FotoPiatto({ piatto, grande = false }) {
  const piccola = piatto.foto ? versionePiccola(piatto.foto) : null

  return (
    <span className={`foto-piatto${grande ? ' foto-piatto--grande' : ''}`}>
      {piatto.foto && (
        <img
          src={piatto.foto}
          srcSet={piccola ? `${piccola} 480w, ${piatto.foto} 1008w` : undefined}
          // Quanto è larga la foto sullo schermo: scheda nel menu oppure scheda completa del piatto
          sizes={grande ? '(min-width: 768px) 520px, 100vw' : '(min-width: 1200px) 300px, (min-width: 768px) 260px, 50vw'}
          alt={`${piatto.nome}: ${piatto.descrizione}`}
          loading="lazy"
          decoding="async"
          width="1008"
          height="756"
        />
      )}
    </span>
  )
}
