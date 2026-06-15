# Fußball Prognose-System

Eine statische React-App zur Fußball-Spielergebnis-Vorhersage mit Dixon-Coles- und Poisson-Logik. Die App läuft komplett im Browser und braucht kein Python-Backend mehr.

## Cloudflare Upload

Am einfachsten ist jetzt die Ein-Datei-Version:

```text
cloudflare-single-file/index.html
```

Falls Cloudflare einen Ordner verlangt, nimm diesen Ordner:

```text
cloudflare-upload
```

Falls der Ordner noch nicht existiert, erstelle ihn so:

```bash
cd frontend
npm install
npm run build
```

Danach den Inhalt von `frontend/build` in `cloudflare-upload` kopieren oder den bereits vorbereiteten Ordner `cloudflare-upload` verwenden.

In Cloudflare Pages:

1. **Create application** öffnen.
2. **Pages** auswählen.
3. **Upload assets** oder **Direct Upload** wählen.
4. Entweder `cloudflare-single-file/index.html` oder den Ordner `cloudflare-upload` hochladen.

## Cloudflare Pages mit Git

Wenn du das Projekt per Git verbindest:

| Einstellung | Wert |
| --- | --- |
| Root directory | `frontend` |
| Build command | `npm run build` |
| Build output directory | `build` |

## Was geändert wurde

- Die frühere Flask-API unter `localhost:5000` wird nicht mehr gebraucht.
- Teams werden im Browser über `localStorage` gespeichert.
- Vorhersagen werden direkt im Frontend berechnet.
- Beispielteams werden beim ersten Öffnen automatisch angelegt.
- `frontend/public/_redirects` ist enthalten, damit Cloudflare bei direkten Seitenaufrufen auf `index.html` fällt.

## Lokal testen

```bash
cd frontend
npm install
npm start
```

Für den Produktions-Build:

```bash
cd frontend
npm run build
```

## Wichtige Dateien

| Datei | Zweck |
| --- | --- |
| `frontend/src/App.js` | React-Hauptkomponente |
| `frontend/src/services/teamStore.js` | Beispielteams und Browser-Speicher |
| `frontend/src/services/footballPredictor.js` | Dixon-Coles-/Poisson-Berechnung |
| `frontend/public/_redirects` | Cloudflare Pages Fallback |
| `frontend/build` | Fertige Build-Dateien nach `npm run build` |
| `cloudflare-upload` | Kleiner Upload-Ordner für Cloudflare Direct Upload |
| `cloudflare-single-file/index.html` | Ein-Datei-Upload, falls der Ordner-Upload hängt |

## Hinweis

Die Teamdaten werden pro Browser gespeichert. Wenn du die Website auf einem anderen Gerät öffnest, startet sie dort wieder mit den Beispielteams.
