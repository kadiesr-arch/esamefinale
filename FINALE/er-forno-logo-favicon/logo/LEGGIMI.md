# Er Forno – logo e favicon

Stile scelto: **medaglione con la corona d'alloro** (fondo crema, rosso vino `#7A1414`, oro `#C9A23A`, tricolore nel nastro).
Apri `anteprima.html` con doppio clic per vedere tutto.

## File

| File | A cosa serve |
| --- | --- |
| `logo-er-forno.svg` · `.png` | Il logo (medaglione). PNG da 1024 px con fondo trasparente |
| `logo-er-forno-orizzontale.svg` · `.png` | Marchio orizzontale per fondi chiari (barra in alto, ricevute) |
| `logo-er-forno-orizzontale-chiaro.svg` · `.png` | Marchio orizzontale per fondi scuri |
| `favicon.ico` | Favicon con 16, 32 e 48 px (il 16 px è disegnato a mano, pixel per pixel) |
| `favicon-16.png` · `favicon-32.png` · `favicon-48.png` · `favicon-96.png` | Favicon alle misure esatte |
| `favicon.svg` | Favicon vettoriale, per usi grandi |
| `apple-touch-icon.png` | Icona per iPhone e iPad (180 px) |
| `icon-192.png` · `icon-512.png` · `site.webmanifest` | Icone e dati per Android |
| `icona-app.svg` | Disegno da cui nascono le icone del telefono |
| `marchio.svg` | Il disco con ER e la corona, senza quadrato: per la barra in alto (32–40 px) |

Le scritte sono trasformate in tracciati: il logo è identico su ogni computer, anche senza internet e senza caratteri installati.
Caratteri usati per disegnarle: Playfair Display e Playfair Display SC (licenza SIL Open Font License).

## Da incollare nel `<head>` di ogni pagina

```html
<link rel="icon" href="favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" type="image/png" sizes="16x16" href="favicon-16.png">
<link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png">
<link rel="icon" type="image/png" sizes="96x96" href="favicon-96.png">
<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<meta name="theme-color" content="#7A1414">
<meta name="apple-mobile-web-app-title" content="Er Forno">
```

Il favicon SVG non è nel `<head>` di proposito: Chrome e Firefox lo userebbero anche a 16 px, dove viene sfocato;
così invece usano il 16 px disegnato a mano. Per usarlo lo stesso, aggiungere
`<link rel="icon" href="favicon.svg" type="image/svg+xml">`.

## Controlli fatti

- Verificatore di RealFaviconGenerator (`@realfavicongenerator/check-favicon`): tutto ok per computer, iPhone/iPad e Android, tranne l'avviso sul favicon SVG spiegato sopra.
- Anteprima aperta nel browser: tutte le immagini si caricano.

## Dove sono usati

- **Gestionale** (`app/public/`): favicon e icone nel `<head>` e nel manifest, `logo-er-forno.svg` nella pagina di accesso, `marchio.svg` nella barra in alto.
- **Demo** (`demo/index.html`): stessi disegni, ma incorporati nel file (la demo è un file unico). Se si cambia il logo, va ricopiato anche lì.
