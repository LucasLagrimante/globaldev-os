# Local-first Architecture

GlobalDev OS starts as a browser PWA with no required account.

## Storage

- PGlite runs in the browser.
- Data is stored in IndexedDB through a local database name.
- Drizzle schema describes the relational model used by the app.

## Sync Path

The schema keeps profile identifiers on every table so the app can later add optional cloud sync without changing the core product model.
