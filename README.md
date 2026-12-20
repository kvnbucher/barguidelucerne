# Luzern Gastro-Finder

Mobile-first PWA, um in Luzern das passende Lokal für einen Anlass zu finden – basierend auf allen 64 Karten des **Luzerner Bar-Quartetts** (A1–P4), ergänzt um **Flora** (ex ROK Klub) und **Bar 59**, angereichert mit Web-Recherche (Stand Dez. 2026).

- **Empfehlung:** Freitext wie «mit 6 Kollegen gemütlich essen und trinken» → Top 3–5 mit Begründung. Läuft komplett clientseitig (Stichwörter, Gruppengrösse, Tageszeit, Vibe + Quartett-Werte).
- **Alle Lokale:** Karteikarten mit Volltextsuche, Filtern (Art, Preis, Anlass, Status) und Detailansicht (Karte, Website, Anrufen).
- **Offline:** Service Worker cached App und Daten.

## Aufbau

```
index.html · styles.css · app.js     App (Vanilla, kein Build)
data/locations.json                  Datenbank
manifest.json · service-worker.js    PWA
icons/                               App-Icons
```

## Neues Lokal ergänzen

Eintrag in `data/locations.json` → `locations` hinzufügen:

```json
{
  "id": "mein-lokal",
  "name": "Mein Lokal",
  "kurzname": "Mein Lokal",
  "quartett": null,
  "status": "offen",
  "kategorie": "Bar",
  "kueche": "Cocktails",
  "quartier": "Altstadt",
  "adresse": "Musterstrasse 1, 6004 Luzern",
  "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Mein%20Lokal%20Luzern",
  "website": null,
  "telefon": null,
  "preisniveau": 2,
  "oeffnungszeiten": "Di–Sa 17–00:30",
  "reservation": "empfohlen",
  "tags": ["date", "cocktails", "gemuetlich", "ruhig"],
  "highlights": ["Kurzer Pluspunkt"],
  "fazit": "Ein bis zwei Sätze.",
  "verifiziert": "mittel",
  "quellen": []
}
```

Wichtige Tags für die Empfehlung: `date gruppe kollegen freunde eltern familie kinder ruhig gemuetlich kaffee essen bier wein cocktails apero tanzen party live_musik sport_tv terrasse aussicht seesicht spaet guenstig gehoben schick laptop vegan raucher`.
`status`: `offen`, `geschlossen` oder `umbenannt` (nur `offen` wird empfohlen). Unbekanntes bleibt `null`.

Nach Änderungen `VERSION` in `service-worker.js` hochzählen, damit Offline-Caches aktualisiert werden.

## Lokal starten

```bash
python3 -m http.server 8000   # dann http://localhost:8000
```

Quartett-Werte (Letzte Runde, Schlägereipotenzial …) stammen von den Karten und sind humoristisch gemeint. Angaben ohne Gewähr.
