# Sterngucker 0.3

## Änderungen
- Neue azimutale äquidistante Sternkartenprojektion statt linearer Demo-Projektion.
- Karte zentriert auf Azimut und Höhe; im Live-Modus folgt das Zentrum den Gerätesensoren.
- Sensorstatus ist eindeutig: Freigabe erteilt, Daten empfangen, aktiv oder nicht verfügbar.
- iOS-Kompassheading (`webkitCompassHeading`) wird bevorzugt; Fallback über `alpha`.
- Geräte-Neigung wird für die Höhenrichtung ausgewertet. Für verlässlichere Ergebnisse iPhone im Hochformat halten.
- Kompass-Nullpunkt kann manuell übernommen werden.
- Sternpositionen werden weiterhin aus J2000-Katalogkoordinaten und lokaler Sternzeit berechnet.
- Service-Worker-Cache auf `sterngucker-v0.3` angehoben.

## Bereitstellung
Alle Dateien aus diesem Ordner in den Root des GitHub-Repositorys `MaruVinn1984/Sterngucker` hochladen/ersetzen. GitHub Pages: Branch `main`, Ordner `/ (root)`.

## Testhinweise
- Live-Modus öffnen und einmal ausdrücklich „Sensoren freigeben“ antippen.
- iPhone im Hochformat möglichst aufrecht halten und langsam drehen.
- Die Kartenmitte sollte sich mit Kompassrichtung und Neigung bewegen.
- Kompassmessungen können durch Gebäude, Metall und Magnete gestört sein.
- Die Live-Ansicht ist eine erste Browser-Implementierung, kein zertifiziertes Navigationsinstrument. Vor-Ort-Abgleich unter freiem Himmel erforderlich.
