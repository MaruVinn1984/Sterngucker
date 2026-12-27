# Sterngucker 0.2

Mobile-first PWA für iPhone und Android.

## Neu in 0.2
- Die Demo-Sternpunkte wurden durch einen lokalen Katalog von 50 hellen Sternen mit J2000-Rektaszension und -Deklination ersetzt.
- Sternpositionen werden für Datum/Uhrzeit und Beobachterstandort in horizontale Koordinaten umgerechnet.
- Ausgewählte Sternbild-Verbindungslinien werden anhand der berechneten Sternpositionen gezeichnet.
- Sterne können angetippt werden, um Name, Sternbild und scheinbare Helligkeit zu sehen.
- Hannover ist der voreingestellte Ausgangsstandort; GPS und manuelle Koordinateneingabe sind möglich.
- Live-Sensorstatus und Freigabeablauf sind getrennt und verständlicher. Die gemeldeten iPhone-Sensortests aus 0.1 (Werte ändern sich beim Drehen) fließen in diese Version ein.
- Zoom, Verschieben, Navigation, lokale Geräte und Beobachtungen bleiben erhalten.

## Ehrliche Funktionsgrenzen
- Der Sternkatalog ist eine kuratierte Auswahl heller Sterne, kein vollständiger Gaia-Katalog.
- Die Karte berechnet Sternpositionen; Planeten, Sonne, Mond und Deep-Sky-Objekte sind in 0.2 noch nicht enthalten.
- Die Live-Ansicht nutzt die verfügbaren Geräteorientierungsdaten. Browser- und Gerätesensoren können unterschiedlich kalibriert sein; Kompassabweichungen sind möglich. Eine belastbare Ausrichtung muss auf mehreren Geräten im Freien geprüft werden.
- Die Sternkoordinaten sind J2000-Werte; Eigenbewegung und Präzession/Nutation werden in dieser Version nicht modelliert. Für eine Einsteigerkarte ist das eine erste Näherung, keine hochpräzise Planetariumsberechnung.

## Veröffentlichung
Alle Dateien im Repository-Root ablegen und GitHub Pages auf `main` / `/(root)` stellen. Die App benötigt HTTPS für Geolocation und Bewegungssensoren.
