// Step 1 – pagina di prova del setup.
// Serve solo a verificare token, font, switch e dati. Nello Step 2 diventa il router dell'app.
import InterruttoriAccessibilita from './components/InterruttoriAccessibilita.jsx'
import Footer from './components/Footer.jsx'
import logo from './assets/logo/logo-er-forno.svg'
import logoScuro from './assets/logo/logo-er-forno-scuro.svg'
import menu from './data/menu.json'
import { RUOLI_STAFF, ruoliSenzaPin } from './config/pin.js'
import './App.css'

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })

const STATI = [
  ['inviata', 'Inviata'],
  ['preparazione', 'In preparazione'],
  ['pronta', 'Pronta'],
  ['servita', 'Servita'],
]

const COLORI = ['primario', 'accento', 'superficie', 'superficie-2', 'bordo', 'testo', 'testo-2']

export default function App() {
  const mancanti = ruoliSenzaPin()

  return (
    <>
      <a className="salta-contenuto" href="#contenuto">Salta al contenuto</a>

      <header className="prova-header">
        <div className="prova-marchio">
          <img className="logo-chiaro" src={logo} alt="" width="40" height="40" />
          <img className="logo-scuro" src={logoScuro} alt="" width="40" height="40" />
          <span>Er Forno</span>
        </div>
        <InterruttoriAccessibilita />
      </header>

      <main id="contenuto" className="prova">
        <section className="prova-hero">
          <img className="logo-chiaro" src={logo} alt="Logo Er Forno, pizzeria e trattoria a Roma" width="180" height="180" />
          <img className="logo-scuro" src={logoScuro} alt="Logo Er Forno, pizzeria e trattoria a Roma" width="180" height="180" />
          <div>
            <p className="occhiello">Step 1 · Setup</p>
            <h1>Pagina di prova</h1>
            <p>
              Qui controlliamo colori, font e i due interruttori in alto a destra (lettura facilitata e tema scuro).
              Ricarica la pagina: le scelte restano salvate.
            </p>
          </div>
        </section>

        <section aria-labelledby="t-colori">
          <h2 id="t-colori">Colori del tema</h2>
          <ul className="campioni">
            {COLORI.map((c) => (
              <li key={c}>
                <span className="campione" style={{ background: `var(--c-${c})` }} />
                {c}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="t-stati">
          <h2 id="t-stati">Stati delle comande</h2>
          <ul className="stati">
            {STATI.map(([id, nome]) => (
              <li key={id} className={`stato stato--${id}`}>{nome}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="t-menu">
          <h2 id="t-menu">Menu caricato</h2>
          <p>Coperto {euro.format(menu.coperto)} · {menu.piatti.length} piatti</p>
          <ul className="conteggi">
            {menu.categorie.map((c) => (
              <li key={c.id}>
                <strong>{c.nome}</strong>
                <span>{menu.piatti.filter((p) => p.categoria === c.id).length} piatti · {menu.reparti[c.reparto]}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="t-pin">
          <h2 id="t-pin">PIN del personale</h2>
          {mancanti.length === 0 ? (
            <p className="messaggio messaggio--ok" role="status">
              Tutti i {RUOLI_STAFF.length} PIN sono impostati nel file .env.
            </p>
          ) : (
            <p className="messaggio messaggio--errore" role="alert">
              Mancano i PIN per: {mancanti.join(', ')}. Segui ISTRUZIONI-PIN.md.
            </p>
          )}
        </section>
      </main>

      <Footer />
    </>
  )
}
