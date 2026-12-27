# HelpMed Demo

A small, dependency-free prototype of a searchable healthcare directory for Kyrgyzstan. It is a learning project, not an operating medical service.

## Features
- Search a fictional directory by specialty, clinic or city.
- Browse specialists and clinics; save cards locally in the browser.
- Read-only JSON API; responsive Russian-language web interface.
- No accounts, real bookings, medicine sales, patient records, external trackers, or external image requests.

All directory records are explicitly fictional. The previous prototype used unverified names, locations, ratings and reviews; none have been included.

## Run
Requirements: Node.js 20 or newer. No npm install is required.
```sh
npm start
npm test
```
Open http://127.0.0.1:3000. Set PORT to select another port. The server binds to loopback intentionally.

## Structure
- `server.mjs` — HTTP server and read-only API
- `data/catalog.json` — fictional sample directory
- `public/` — UI and local favorites
- `test/` — automated tests

## API
GET /api/health returns status. GET /api/catalog accepts optional q, city, and specialty query parameters. All other API paths return JSON 404.

## Contribution and publication
This is an independent reimplementation of the prototype's general directory concept, with new code and fictional data. The original archive remains unchanged. No claims are made about active users or partnerships. Before public release, confirm rights to any contributed material and choose a license. This draft does not grant an open-source license automatically. Production use would require verified directory records, appropriate privacy and security review, accessibility testing, and a separate integration with participating providers.
