import { useRivela } from '../hooks/useRivela.js'
import './Rivela.css'

/**
 * Contenitore che fa "salire e apparire" il suo contenuto quando entra nello schermo.
 * `effetto`: 'sali' (default), 'sinistra', 'destra', 'zoom'. `ritardo` in millisecondi.
 * `come`: il tag da usare (div, section, li…).
 */
export default function Rivela({ come: Tag = 'div', effetto = 'sali', ritardo = 0, className = '', children, ...altri }) {
  const [rif, visibile] = useRivela()
  return (
    <Tag
      ref={rif}
      className={`rivela rivela--${effetto}${visibile ? ' rivela--visibile' : ''} ${className}`.trim()}
      style={ritardo ? { '--ritardo': `${ritardo}ms` } : undefined}
      {...altri}
    >
      {children}
    </Tag>
  )
}
