# Luzern Gastro-Finder

Mobile-first PWA mit allen Lokalen – basierend auf allen 64 Karten des **Luzerner Bar-Quartetts** (A1–P4), ergänzt um **Flora** (ex ROK Klub) und **Bar 59**, angereichert mit Web-Recherche (Stand Dez. 2026).

- **Karte:** Alle Lokale als farbige Pins (nach Art) auf einer Luzern-Karte; Suche und Filter gelten auch für die Karte.
- **Karteikarten:** Karteikarten mit Volltextsuche, Filtern (Art, Preis, Anlass, Status) und Detailansicht (Karte, Website, Anrufen).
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
  "quellen": [],
  "geo": { "lat": 47.0527, "lng": 8.3062, "genau": true }
}
```

`geo` ist optional (ohne Koordinaten erscheint das Lokal nur in der Liste). Koordinaten findest du z. B. über map.geo.admin.ch.

Tags für den Anlass-Filter: `date gruppe kollegen freunde eltern familie kinder ruhig gemuetlich kaffee essen bier wein cocktails apero tanzen party live_musik sport_tv terrasse aussicht seesicht spaet guenstig gehoben schick laptop vegan raucher`.
`status`: `offen`, `geschlossen` oder `umbenannt` (standardmässig werden nur offene angezeigt). Unbekanntes bleibt `null`.

Nach Änderungen `VERSION` in `service-worker.js` hochzählen, damit Offline-Caches aktualisiert werden.

## Lokal starten

```bash
python3 -m http.server 8000   # dann http://localhost:8000
```

Quartett-Werte (Letzte Runde, Schlägereipotenzial …) stammen von den Karten und sind humoristisch gemeint. Angaben ohne Gewähr.
