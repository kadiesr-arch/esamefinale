# Foto base dei piatti (non pubblicate sul sito)

Servono per creare nuove foto con lo **stesso stile** di quelle in `public/foto/` (Nano Banana / Gemini).

| File | Per | Origine |
|---|---|---|
| `base-pizze.jpg` | pizze `PZ-` | Pexels 31708263 |
| `base-primi-antipasti-secondi.jpg` | primi `PR-`, antipasti `AN-`, secondi `SE-` | Pexels 17499766 |
| `base-dolci-piatto-vuoto.jpg` | dolci `DO-` | variante con piatto vuoto, tazzina e chicchi di caffè |
| `base-bevande-bancone-bar.jpg` | bevande `BE-` | bancone bar in marmo chiaro |

**Come si usa:** carica la base in Nano Banana e chiedi di cambiare **solo il piatto** (condimento o bevanda),
mantenendo inquadratura, luce, piatto e sfondo. Per le pizze: pizza romana sottile e scrocchiarella.
Per le bevande: etichetta "Er Forno" (logo + nome), nessun marchio di altri, ritaglio stretto sulla bevanda.

**Dopo:** salva la foto come `public/foto/<codice>.webp` (1008×756), lancia `python3 scripts/foto-piccole.py`
e collega la foto in `src/data/menu.json`. All'esame va dichiarato che le foto sono generate con l'AI.
