# MediDash — product case study

Portfolio demo of a 10-minute pharmacy. Not a licensed pharmacy.

## Problem

Users abandon pharmacy checkouts on Rx friction and delivery fees. Ops cannot see why in the same session as the UI.

## Decisions

1. **Schedule H stays in cart; Rx is a checkout gate.** Adding an antibiotic should not block browsing. Drop-off is measured (`rx_modal_open` vs `rx_completed`).
2. **Max 5 packs / line.** Safety UX, not a stock bug.
3. **Free delivery at ₹499 + 5% off.** Nudge OTCs; `fd_unlock` records basket inflation.
4. **Hyperlocal SLA.** Zone changes ETA and dark-store stock — same SKU, different promise.
5. **⌘K PM drawer.** Interviewers can walk conversion, AOV, Rx drop-off, and FD uplift from real events. Signed-in sessions also persist events to the API.

## Roles

| Role | Login | Sees |
| --- | --- | --- |
| Customer | aditi.sharma@email.com / demo1234 | Own orders, Rx upload, live tracker |
| Admin | ops@medidash.demo / demo1234 | Partner dashboard + server PM metrics |

## Success metrics (instrumented)

- Cart conversion = purchases / add_to_cart
- Rx drop-off = 1 − rx_completed / rx_modal_open
- AOV / GMV from `purchase.total`
- Free-delivery threshold uplift from `fd_unlock.extra`

Client events flush to `analytics_events` when the API is up. Ops (`ops@medidash.demo`) sees the same numbers on `/admin` plus order volume and delivered share from Postgres/SQLite.

## Interview walkthrough

1. Search Dolo 650 (OOS) → substitute Calpol (same salt) — catalog + substitution engine.
2. Add an antibiotic → stay in cart → checkout Rx gate — PM decision #1.
3. Sign in as Aditi → place order → live tracker ticks from a clock, not a GIF.
4. ⌘K drawer: conversion, Rx drop-off, AOV, FD uplift from this session.
5. Sign in as ops → partner dashboard reads `users`, `orders`, `analytics_events`.
