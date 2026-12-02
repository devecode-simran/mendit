# Mendit (MediDash frontend)

React 19 + Vite + Tailwind UI for the MediDash quick-commerce pharmacy demo.

This is a **portfolio demonstration**. It does not dispense real medicines or process payments.

Live demo: https://mendit.vercel.app/

Companion API: [devecode-simran/mendit-api](https://github.com/devecode-simran/mendit-api)

Product decisions: [PRODUCT.md](./PRODUCT.md)

## Run locally

Requires Node 22+.

```bash
npm install
npm run dev
```

App: http://localhost:5173

Vite proxies `/api` to `http://127.0.0.1:8010`. Start the API first so sign-in and checkout write to the database.

Demo logins: `aditi.sharma@email.com` / `demo1234` (customer) · `ops@medidash.demo` / `demo1234` (admin).

```bash
npm test
npm run build
```

## Deploy on Vercel (recruiter demo)

This repo is the React app. Vercel hosts it. The FastAPI + SQLite database cannot run as a persistent service on Vercel, so production uses the in-app mock catalogue unless you set `VITE_API_URL` to a hosted API.

1. Import [devecode-simran/mendit](https://github.com/devecode-simran/mendit) at [vercel.com/new](https://vercel.com/new)
2. Framework: Vite · output: `dist`
3. Leave `VITE_API_URL` empty for a self-contained UI demo (mocks)
4. After the API is on Render, set `VITE_API_URL` to that origin (no trailing slash) and redeploy

Without `VITE_API_URL`, cart / tracker / ⌘K metrics still work. Sign-in and DB-backed orders need the API.
