# Mendit (MediDash frontend)

React 19 + Vite + Tailwind UI for the MediDash quick-commerce pharmacy demo.

This is a **portfolio demonstration**. It does not dispense real medicines or process payments.

Companion API: [devecode-simran/mendit-api](https://github.com/devecode-simran/mendit-api)

## Run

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
