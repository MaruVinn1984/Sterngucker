# Sterngucker – Version 0.1

Erstes HTML/PWA-Grundgerüst für iPhone und Android.

## Enthalten
- Responsive Dark-Space-Oberfläche und Navigation
- Interaktive illustrative Demo-Sternenkarte (ziehen/zoomen)
- Sensorfreigabe und Anzeige von Geräteausrichtung als technischer Test
- Standortfreigabe
- Lokale Geräteverwaltung und Beobachtungsbuch mit IndexedDB
- PWA-Manifest und Service Worker

## Wichtiger Statushinweis
Die Sternenkarte in 0.1 ist ausdrücklich eine illustrative Demo und noch keine astronomisch korrekte Echtzeitkarte. Die Sensorwerte werden noch nicht in Himmelskoordinaten umgerechnet. Es gibt noch keine vollständige Sternendatenbank, Planetenkatalog-Engine, Wetterintegration oder Cloud-Synchronisation.

## Lokal testen
Einfach `index.html` in einem aktuellen Browser öffnen. IndexedDB funktioniert im normalen Browserkontext. Sensorzugriff und PWA-Service-Worker benötigen in der Regel HTTPS oder localhost.

Für einen lokalen Testserver beispielsweise im Projektordner:

```bash
python -m http.server 8000
```

Dann `http://localhost:8000` öffnen.

## Nächste technische Etappe
1. Astronomy Engine lokal einbinden und Version/Lizenz dokumentieren.
2. Standort und Zeit in astronomische Horizontkoordinaten umrechnen.
3. Verifizierten Sternkatalog einbinden.
4. Canvas-Karte aus echten Azimut-/Höhenwinkeln rendern.
5. Gerätesensoren kalibrieren und Live-Karte daran ausrichten.
