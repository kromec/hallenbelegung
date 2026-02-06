# Hallenzeiten Verwalten

Eine moderne Next.js Webanwendung zur Verwaltung von Hallenbelegungen, Trainingszeiten und Mängelmeldungen.

## Features

- **Dashboard**: Schneller Check-In für Trainingsgruppen.
- **Aktive Einheiten**: Übersicht über laufende Belegungen mit Check-Out Funktion (Teilnehmerzahl & Mängelmeldung).
- **Kalender**: Monatsansicht der Hallennutzung.
- **Datenbank**: Lokale SQLite-Datenbank (`hallenbelegung.db`).
- **Design**: Premium Glassmorphismus Design (Dark/Light Mode Unterstützung).

## Installation & Start

1. Abhängigkeiten installieren:
   ```bash
   npm install
   ```

2. Entwicklungsserver starten:
   ```bash
   npm run dev
   ```

3. App öffnen: [http://localhost:3000](http://localhost:3000)

## Technologien

- Next.js 15+ (App Router)
- Tailwind CSS v4
- SQLite (better-sqlite3)
- Lucide React Icons
- Date-fns
