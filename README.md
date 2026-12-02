# Mendit (MediDash frontend)

React 19 + Vite + Tailwind UI for the MediDash quick-commerce pharmacy demo.

This is a **portfolio demonstration**. It does not dispense real medicines or process payments.

Companion API: [devecode-simran/mendit-api](https://github.com/devecode-simran/mendit-api)

## Run locally

Requires Node 22+.

```bash
npm install
npm run dev
```

App: http://localhost:5173

Vite proxies `/api` to `http://127.0.0.1:8010`. Start the API from `mendit-api` first, or browse with the built-in mock fallback.

```bash
npm test
npm run build
```

## Deploy on Vercel (recruiter demo)

This repo is the React app. Vercel hosts it. The FastAPI + SQLite database cannot run as a persistent service on Vercel, so production uses the in-app mock catalogue unless you set `VITE_API_URL` to a hosted API.

1. Import [devecode-simran/mendit](https://github.com/devecode-simran/mendit) at [vercel.com/new](https://vercel.com/new)
2. Framework: Vite · output: `dist`
3. Leave `VITE_API_URL` empty for a self-contained demo
4. Deploy and share the `*.vercel.app` URL

Cart, search, Rx upload, live tracking, and PM metrics all work in this mode. Orders are not stored on a server until the API is hosted separately (Render/Railway + Postgres) and `VITE_API_URL` points at it.
