"""Crea le versioni piccole (480 px di larghezza) delle foto dei piatti.

Da lanciare dopo aver aggiunto o cambiato una foto in public/foto/:
    python3 scripts/foto-piccole.py

Le copie piccole finiscono in public/foto/480/ con lo stesso nome.
Il browser sceglie da solo: piccola sul telefono, grande su tablet e computer.
Serve la libreria Pillow (pip install pillow).
"""
from pathlib import Path

from PIL import Image

CARTELLA = Path(__file__).resolve().parent.parent / "public" / "foto"
LARGHEZZA = 480

uscita = CARTELLA / str(LARGHEZZA)
uscita.mkdir(exist_ok=True)

for foto in sorted(CARTELLA.glob("*.webp")):
    with Image.open(foto) as im:
        altezza = round(im.height * LARGHEZZA / im.width)
        piccola = im.convert("RGB").resize((LARGHEZZA, altezza), Image.LANCZOS)
        piccola.save(uscita / foto.name, "WEBP", quality=78, method=6)
    print(f"{foto.name} → {LARGHEZZA}/{foto.name}")
