# YourFolio

A free portfolio builder with React, Tailwind CSS, Express and MongoDB. Use Node.js 24 and npm from the repository root.

## Start development

1. Run `npm ci`.
2. Copy `backend/.env.example` to `backend/.env`. Set MONGODB_URI to a MongoDB connection string, such as `mongodb://127.0.0.1:27017/yourfolio`. Without it, local development uses a separate SQLite database in `backend/data/local.db`.
3. Run `npm run dev`. Open http://localhost:5173. Vite forwards API requests to Express on port 3000. Both processes reload on changes.

## Commands

| Command        | Purpose                                                  |
| -------------- | -------------------------------------------------------- |
| npm run build  | Compile React into frontend/dist                         |
| npm start      | Serve the compiled site and API at http://localhost:3000 |
| npm run format | Apply Prettier                                           |
| npm run lint   | Check backend and frontend with ESLint                   |
| npm test       | Run API tests with an isolated in-memory database        |
| npm run check  | Check formatting, lint, run tests and build              |

## Project layout

- frontend/src/pages contains the landing page, dashboard and editor.
- frontend/src/components holds reusable UI and template rendering. Editor panels live in frontend/src/editor.
- frontend/src/services handles API calls. Template definitions live in frontend/src/data and styles in frontend/src/styles.
- backend/src/app.js composes Express middleware and routers. backend/src/server.js starts the HTTP listener.
- backend/src/routes handles HTTP endpoints. Services parse resumes and fetch external profiles. Repositories handle persistence and models define MongoDB schemas.
- backend/test contains integration tests.

## Configuration

Use a persistent random JWT_SECRET to keep sessions across restarts. Production requires NODE_ENV=production, MONGODB_URI, JWT_SECRET and an HTTPS ORIGIN. HOST defaults to loopback. Set ORIGIN to the exact site origin without a trailing slash.

Optional OAuth callbacks are /api/oauth/google and /api/oauth/github under ORIGIN. Supply each provider's ID and secret in backend/.env. For OAuth testing use the compiled site on port 3000.

Publish at /username. PDF imports use the first eight text pages and common English headings. Profile imports are manual snapshots. LinkedIn adds a link only.

## UI components

The frontend adapts the free [beUI](https://beui.dev/) expanding arrow button, tilt card, bouncy accordion and color selector in `frontend/src/components/ui`. See [the MIT license](frontend/BEUI-LICENSE.txt). The password field, copy-link feedback and segmented control are local implementations inspired by beUI. Motion respects the user's reduced-motion preference.
