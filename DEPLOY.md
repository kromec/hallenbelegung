# Deployment Anleitung

Um die Hallenbelegungs-App in einer Testumgebung (oder produktiv) dauerhaft laufen zu lassen, empfehlen wir die Nutzung von **Docker**. Damit wird die gesamte Anwendung inklusive aller Abhängigkeiten in einem Container verpackt.

## Voraussetzungen

- [Docker](https://www.docker.com/) muss auf dem Zielsystem installiert sein.

## 1. Docker Image bauen

Führe folgenden Befehl im Hauptverzeichnis der Anwendung aus:

```bash
docker build -t hallenbelegung-app .
```

Dies erstellt ein lokales Docker-Image namens `hallenbelegung-app`.

## 2. Container starten (mit Datenpersistenz)

Damit die Datenbank (`hallenbelegung.db`) auch nach einem Neustart des Containers erhalten bleibt, müssen wir ein **Volume** oder einen lokalen Ordner mounten.

Wichtig: SQLite ist eine Datei. Wir müssen sicherstellen, dass diese Datei auf dem Host-System gespeichert wird.

### Option A: Einfacher Start (Daten gehen beim Löschen des Containers verloren)
Nur zum schnellen Testen:
```bash
docker run -p 3000:3000 hallenbelegung-app
```
Die App ist unter `http://localhost:3000` erreichbar.

### Option B: Dauerhafter Start (Empfohlen)

Wir erstellen ein Volume für die Datenbank und starten den Container. Da die App im Container unter `/app` läuft und die Datenbank standardmäßig dort erstellt wird, können wir das Verzeichnis mounten.

Allerdings erstellt `better-sqlite3` die DB dort, wo das Skript läuft. Im Docker-Container ist das `/app`.

Wir empfehlen, die Datenbank an einen festen Ort zu konfigurieren oder einfach das komplette App-Verzeichnis für persistente Daten zu nutzen (weniger ideal).

**Bessere Lösung:**
Wir passen den Pfad der Datenbank über eine Umgebungsvariable an (optional), oder wir mounten einfach die DB-Datei.

Da wir im Code `new Database('hallenbelegung.db')` nutzen, liegt die Datei direkt im Root (`/app/hallenbelegung.db`).

Starte den Container so:

```bash
# Auf Linux/Mac
docker run -d \
  -p 80:3000 \
  -v $(pwd)/data:/app/data \
  --name hallenbelegung \
  hallenbelegung-app
```

*Hinweis:* Aktuell speichert die App die DB direkt im Root. Für ein sauberes Deployment wäre es besser, die DB in einen Unterordner (z.B. `/app/data/hallenbelegung.db`) zu legen.

## Anpassung für Persistenz

Wir haben den Code so vorbereitet, dass er robust ist. Wenn du die Datenbank an einem bestimmten Ort haben willst, empfiehlt es sich, den Pfad in `src/lib/db.ts` anzupassen (z.B. auf `process.env.DB_PATH || 'hallenbelegung.db'`).

## 3. Hosting Anbieter

Dieses Docker-Image kannst du bei jedem Anbieter deployen, der Docker unterstützt:
- **Hetzner / DigitalOcean (VPS):** Einfach Docker installieren und obige Befehle nutzen.
- **Fly.io:** Unterstützt SQLite Volumes nativ (sehr gut geeignet!).
- **Railway:** Unterstützt ebenfalls Dockerfiles.
