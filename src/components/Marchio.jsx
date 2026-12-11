/**
 * Logo piccolo "ER" per l'intestazione (40 px): disco rosso vino con bordo crema,
 * filo oro, lettere "ER" crema e nastrino tricolore come nel logo grande.
 * È un SVG dentro la pagina (non un file <img>) così le lettere usano il font
 * Playfair Display già caricato dal sito e restano nitide a ogni misura.
 * Il font è scritto qui di proposito: con la lettura facilitata il logo non cambia.
 */
export default function Marchio({ dimensione = 40 }) {
  return (
    <svg
      className="marchio"
      viewBox="0 0 64 64"
      width={dimensione}
      height={dimensione}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="32" cy="32" r="31.5" fill="#fbf3e6" />
      <circle cx="32" cy="32" r="29.5" fill="#7a1414" />
      <circle cx="32" cy="32" r="26.6" fill="none" stroke="#c9a23a" strokeWidth="1.3" />
      <text
        x="32"
        y="39"
        textAnchor="middle"
        fontFamily="'Playfair Display', Georgia, serif"
        fontWeight="700"
        fontSize="23"
        letterSpacing="-0.5"
        fill="#fbf3e6"
      >
        ER
      </text>
      {/* Nastrino tricolore: verde, bianco, rosso */}
      <rect x="22" y="45" width="20" height="4.2" rx="1" fill="#fbf3e6" />
      <rect x="22.6" y="45.6" width="6.3" height="3" fill="#2e7d3a" />
      <rect x="28.9" y="45.6" width="6.3" height="3" fill="#fbf3e6" />
      <rect x="35.2" y="45.6" width="6.2" height="3" fill="#c8202e" />
    </svg>
  )
}
