/**
 * Titolo di una sezione del sito: occhiello oro, titolo e filetto decorativo.
 * `livello`: 2 di solito; 1 per il titolo principale di una pagina.
 */
export default function TitoloSezione({ id, occhiello, children, livello = 2, allineamento = 'centro' }) {
  const Titolo = `h${livello}`
  return (
    <div className={`titolo-sezione titolo-sezione--${allineamento}`}>
      {occhiello && <p className="occhiello">{occhiello}</p>}
      <Titolo id={id}>{children}</Titolo>
      <svg className="filetto" viewBox="0 0 160 12" width="140" height="11" aria-hidden="true">
        <line x1="0" y1="6" x2="66" y2="6" />
        <circle cx="68" cy="6" r="1.5" />
        <path d="M80 1 L86 6 L80 11 L74 6 Z" />
        <circle cx="92" cy="6" r="1.5" />
        <line x1="94" y1="6" x2="160" y2="6" />
      </svg>
    </div>
  )
}
