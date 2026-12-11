# Deploying Grafino Studio to Hostinger Node.js Hosting (ZIP Upload)

Grafino Studio is configured as a production **full-stack Node.js + Express SaaS** (`server.js`) that serves the compiled React + Vite frontend (`dist/`) and runs all AI API requests (`/api/ai/generate`) and form intake routes (`/api/submissions`, `/api/health`) securely on the backend.

No GitHub repository is required. You can deploy directly to **Hostinger Unlimited Node.js Hosting** using a `.zip` upload.

---

## 1. Prepare Your Deployment ZIP Archive

1. Make sure you do **not** include `node_modules/`, `.env`, or `.git/` inside the ZIP archive (Hostinger installs dependencies cleanly on the server).
2. Open the project root folder and select the files and folders **inside** it (do not zip the outer parent directory):
   - `package.json`
   - `server.js`
   - `server/`
   - `src/`
   - `public/`
   - `index.html`
   - `vite.config.ts`
   - `tsconfig.json`
   - `.env.example`
   - *(Optional)* `dist/` — if you ran `npm run build` locally, including `dist/` speeds up first boot, or let Hostinger run `npm run build` automatically.
3. Compress those selected items into a single archive (e.g., `grafino-studio.zip`).
   - **Important**: When unzipped, `package.json` and `server.js` must sit directly at the top level of the archive (not nested inside a subfolder).

---

## 2. Upload & Configure in Hostinger hPanel (Node.js Web App)

1. Log in to **Hostinger hPanel** -> **Websites** -> **Add Website** (or manage an existing Node.js Web App).
2. Choose **Node.js Web App** and select **Upload ZIP** (no GitHub connection needed).
3. Upload `grafino-studio.zip`.
4. Configure the build and runtime settings:
   - **Node.js Version**: `20.x` or `22.x`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start` *(runs `node server.js`)*
   - **Entry File** (if requested): `server.js`
   - **Port**: Leave on Hostinger's default dynamic `PORT` (automatically read via `process.env.PORT || 3000`).

---

## 3. Add Environment Variables in Hostinger hPanel

In your Hostinger Node.js app dashboard, open **Environment Variables** and add your private keys (never commit `.env` into your ZIP):

| Variable | Required | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | Recommended | Set to `production` |
| `GEMINI_API_KEY` | Yes (for Gemini) | Your Google Gemini API key (kept strictly server-side) |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-4-hydrogen` |
| `OPENROUTER_API_KEY` | Optional | Your OpenRouter API key (fallback or direct OpenRouter selection) |
| `OPENROUTER_MODEL` | Optional | Defaults to `google/gemini-2.0-flash-001` |
| `APP_URL` | Optional | Your live domain, e.g. `https://yourdomain.com` |
| `CORS_ORIGIN` | Optional | Leave blank for same-origin hosting, or comma-separate allowed origins |

Click **Save & Restart / Redeploy** after updating environment variables.

---

## 4. Built-In Hostinger Production Safeguards

- **Dynamic Port Binding**: `server.js` listens on `process.env.PORT || 3000` so Hostinger's reverse proxy routes traffic automatically.
- **SPA Fallback Routing**: All 11 React routes (`/`, `/services`, `/pricing`, `/subscription-package`, `/our-ai-tools`, `/about-us`, `/contact`, `/help-desk`, `/appointments`, `/events`, `/jobs`) resolve cleanly to `dist/index.html` on direct visit or page refresh without 404 errors.
- **120-Second Timeout Protection (SSE Streaming)**: `/api/ai/generate` streams responses over **Server-Sent Events (`text/event-stream`)** with 15-second keepalive pings and a 95-second upstream abort ceiling, preventing Hostinger's 120-second gateway timeout without using WebSockets.
- **Health Verification**: After deployment, visit `https://yourdomain.com/api/health` to confirm `{ "status": "ok" }` and verify which AI providers are configured.

---

## 5. Local Full-Stack Testing Before Uploading

```bash
npm install
cp .env.example .env
# Add your GEMINI_API_KEY or OPENROUTER_API_KEY to .env

# Option A: Full-stack development (Express + Vite on port 3000)
npm run dev

# Option B: Exact production simulation (identical to Hostinger)
npm run build
npm start
```
