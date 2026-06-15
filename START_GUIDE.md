# Start Guide

## Schnellstart für Cloudflare

```bash
cd frontend
npm install
npm run build
```

Lade danach am besten die Datei `cloudflare-single-file/index.html` bei Cloudflare Pages hoch.

Falls Cloudflare einen Ordner verlangt, nimm den Ordner `cloudflare-upload`.

Wichtig: Nicht den ganzen Projektordner und nicht `frontend` hochladen, weil `node_modules` sonst das Cloudflare-Limit von 1000 Dateien sprengt.

## Lokal ausprobieren

```bash
cd frontend
npm install
npm start
```

Die App öffnet sich normalerweise unter `http://localhost:3000`.

## Nutzung

1. Im Tab **Teams Verwaltung** Teams prüfen, bearbeiten oder neue Teams anlegen.
2. Im Tab **Vorhersage** Heimteam, Auswärtsteam und Wetter auswählen.
3. **Vorhersage erstellen** klicken.
4. Ergebnisse, Wahrscheinlichkeiten und xG-Werte ansehen.

## Keine Backend-Schritte mehr nötig

Die App ist jetzt statisch:

- kein Flask-Server
- keine API unter `localhost:5000`
- keine Datenbank
- keine Docker-Konfiguration für den Cloudflare-Upload

Alle Berechnungen laufen im Browser. Teams und Vorhersage-Zähler werden lokal im Browser gespeichert.
