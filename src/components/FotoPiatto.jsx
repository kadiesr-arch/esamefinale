import './FotoPiatto.css'

/**
 * Foto del piatto in formato 4:3.
 * Finché il campo `foto` di menu.json è vuoto resta uno spazio tinta unita.
 * Per aggiungere le foto: mettere i file in public/foto/ (es. PZ-01.webp)
 * e scrivere in menu.json  "foto": "/foto/PZ-01.webp".
 */
export default function FotoPiatto({ piatto, grande = false }) {
  return (
    <span className={`foto-piatto${grande ? ' foto-piatto--grande' : ''}`}>
      {piatto.foto && (
        <img src={piatto.foto} alt={`${piatto.nome}: ${piatto.descrizione}`} loading="lazy" width="800" height="600" />
      )}
    </span>
  )
}
