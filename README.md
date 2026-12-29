# MADO API CLOUD

**POWERED BY DEV TECH · CREATED BY MADO**

MADO API CLOUD is a developer API service with individual API keys, usage quotas, a developer dashboard and interactive OpenAPI documentation.

## Features

- Developer registration and login
- Individually managed API keys (only displayed once)
- FREE and PREMIUM quota definitions
- Daily request usage tracking
- Swagger UI at `/docs`
- OpenAPI JSON at `/openapi.json`
- Quotes and quiz endpoints
- Base64, SHA-256, UUID, URL encoding/decoding and JSON formatting tools
- Billing plan catalogue with Visa/Mastercard roadmap

## Start locally

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env`.
3. Set a unique `JWT_SECRET` (at least 32 characters) and `ADMIN_API_KEY`.
4. Set `CORS_ORIGIN` to the exact dashboard origin.
5. Install dependencies with `npm install`.
6. Start with `npm start`.

The SQLite database is created at `database/mado.sqlite`. Keep `.env`, database files, logs and API keys out of Git.

## Main URLs

- `/` service welcome
- `/health` health check
- `/info` service metadata
- `/dashboard` developer dashboard
- `/docs` interactive Swagger UI
- `/openapi.json` OpenAPI document
- `/billing/plans` public plan catalogue

## API authentication

Send your personal key in the `x-api-key` header when calling `/v1/*` routes.

Example:

```bash
curl -H "x-api-key: mado_YOUR_KEY" http://localhost:3000/v1/catalog
```

Never commit or publish a real API key. If a key is exposed, revoke it from the dashboard and create another one.

## Plans

- FREE: 1,000 requests/day
- PREMIUM: 50,000 requests/day (quota definition only; activation requires verified billing)

The displayed PREMIUM price is intentionally unset until the service owner defines pricing and provider fees.

## Card payments — sandbox preparation only

The billing API currently lists Visa and Mastercard as intended methods. Checkout deliberately returns `503 PAYMENT_PROVIDER_NOT_CONFIGURED`. No charge is made and no subscription is activated.

Before enabling any real payment flow, the service must be managed by an adult responsible for the merchant account and legal obligations. A payment provider must be selected and configured server-side. Use hosted checkout, verify signed webhooks on the server, validate amount/currency/order identifiers, prevent replay, and only then update a subscription. Never collect or store card numbers or CVV in this application.

## Production checklist

- Use HTTPS and a managed production host.
- Use a persistent database with backups and migrations; sql.js currently exports the whole database on writes and is suitable only for a small prototype.
- Set a strict CORS allowlist.
- Rotate all secrets and keep them in the hosting provider's secret manager.
- Add email verification, password reset and account abuse protection.
- Add durable quota counters / atomic request accounting.
- Add monitoring, structured logs, restore tests and dependency updates.
- Complete a security review before public launch.

## Important

This repository is a development MVP, not yet a production-ready billing platform. The payment endpoints are intentionally non-operational until a verified provider integration is implemented.
