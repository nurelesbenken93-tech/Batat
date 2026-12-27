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

## Contributing
Use fictional records only. Include steps to reproduce a bug or a test for a change. Run `npm test` before opening a pull request. Do not include patient details or private contact information.

## Project status
This early prototype uses fictional data. A live deployment would require verified directory records, privacy and security review, accessibility testing and integration with participating providers.

## License
The code in this repository is available under the [MIT License](LICENSE).
