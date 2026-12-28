# Sterngucker 0.4

## Schwerpunkt: iPhone im Hochformat
- Die bekannte Testsituation wurde übernommen: iPhone im Hochformat, langsam in verschiedene Richtungen drehen und nach oben/unten neigen.
- Sensorstatus und Freigabe-Button werden synchronisiert.
- Kompasswinkel werden zirkulär geglättet, damit der Übergang 359°/0° nicht springt.
- Neigungswerte werden aus beta und gamma gemeinsam abgeleitet und geglättet.
- Bildschirmorientierung 0°/180° wird berücksichtigt; Querformat wird nicht als primärer Testfall vorausgesetzt.
- Sensorverbindung wird überwacht und bei ausbleibenden Daten als unterbrochen angezeigt.
- Zeichenaufrufe werden über requestAnimationFrame gebündelt.

## Grenzen / Testhinweis
Die Browser-Schnittstelle DeviceOrientationEvent ist je nach iOS-Version und Safari unterschiedlich. Die verwendeten Winkel sind eine robuste erste Näherung, aber noch keine vollständige 3D-Fusionslösung aus Gyroskop, Beschleunigungssensor und Magnetometer. Insbesondere die genaue Azimutrichtung der Bildschirm-Normalen muss im Freien gegen bekannte Himmelsrichtungen validiert werden. Diese Version deshalb als Testversion betrachten.

## Veröffentlichung
Dateien aus diesem Ordner in den Root des GitHub-Repositorys `MaruVinn1984/Sterngucker` hochladen und gleichnamige Dateien ersetzen. GitHub Pages: `main` / `/(root)`.
