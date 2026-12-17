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

Publish at /username. Run `npm run setup:ai` once to install the verified [MiniLM](https://huggingface.co/Xenova/all-MiniLM-L6-v2) model. Set NVIDIA_API_KEY in backend/.env to enable Kimi K3.1 Pro for both document extraction and portfolio structuring. The editor requests consent before sending up to 10 rendered pages and extracted text to Kimi through NVIDIA NIM. Local extraction and structuring are available as fallbacks. MiniLM classifies unfamiliar headings and unlabelled content alongside parsing rules. Without model files, the editor indicates basic parsing. Scanned PDFs need cloud extraction or prior OCR. Review all sections before publishing. Profile imports are manual snapshots. LinkedIn adds a link only.

## UI components

The frontend adapts the free [beUI](https://beui.dev/) expanding arrow button, tilt card, bouncy accordion and color selector in `frontend/src/components/ui`. See [the MIT license](frontend/BEUI-LICENSE.txt). The password field, copy-link feedback and segmented control are local implementations inspired by beUI. Motion respects the user's reduced-motion preference.

## Deploy on Vercel

Import the GitHub repository into Vercel and leave the Root Directory at the repository root. Select Vite and Node.js 24. The checked-in configuration builds the frontend into frontend/dist, serves portfolio routes through the SPA, and runs the Express API under /api on the same domain.

Set these variables in the Vercel project before deploying. Use production credentials and set each variable in the environments where the feature should run.

| Variable                                                            | Purpose                                                                                                                                             |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| MONGODB_URI                                                         | Required. Atlas connection string for persistent accounts and portfolios. Use a database reachable from the deployed function.                      |
| JWT_SECRET                                                          | Required. Stable random value for signing sessions.                                                                                                 |
| ORIGIN                                                              | Required. Exact HTTPS production URL without a trailing slash. Set the preview value to the preview hostname if testing authenticated writes there. |
| GOOGLE_ID and GOOGLE_SECRET                                         | Enable Google sign-in. Add ORIGIN/api/oauth/google to the Google OAuth client's authorized redirect URIs.                                           |
| GITHUB_ID and GITHUB_SECRET                                         | Enable GitHub sign-in. Set the GitHub OAuth callback to ORIGIN/api/oauth/github.                                                                    |
| NVIDIA_API_KEY                                                      | Enable cloud CV extraction and structuring with Kimi.                                                                                               |
| CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET | Enable profile photo uploads.                                                                                                                       |

After deployment, open /api/me to check API startup, then test sign-in, saving a draft and publishing a portfolio. Add or change environment variables in Vercel and redeploy to pick them up. SQLite and the optional local MiniLM runtime are for local development. The Vercel editor accepts PDFs and photos up to 4 MB per file to fit the function request limit.
