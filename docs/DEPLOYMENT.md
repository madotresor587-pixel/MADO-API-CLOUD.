# Deployment and security notes

## Environment

Copy `.env.example` to `.env` and replace every secret placeholder. Never commit `.env`.

Required:
- `JWT_SECRET`: random secret with at least 32 characters.
- `ADMIN_API_KEY`: unique random secret.
- `CORS_ORIGIN`: exact trusted origin(s), comma-separated.

## Runtime

- Node.js 20+
- Run `npm install`
- Run `npm start`
- Health check: `GET /health`

The app binds to `0.0.0.0`; put it behind an HTTPS reverse proxy or managed hosting platform. Persist the database directory between deploys.

## Before public production

1. Replace sql.js file-export persistence with a managed database and migrations.
2. Configure strict CORS and HTTPS.
3. Add email verification, password recovery and abuse monitoring.
4. Review authentication, quotas, logging and backups.
5. Rotate secrets if they were ever shared.
6. Run dependency and application security reviews.

## Card payment integration status

Only Visa and Mastercard are planned. Current checkout is intentionally disabled and returns `503 PAYMENT_PROVIDER_NOT_CONFIGURED`. There is no active provider, no live checkout and no automatic PREMIUM activation.

A responsible adult must manage the merchant relationship and applicable legal requirements. When an approved provider is selected, implement its hosted checkout and server-verified signed webhook. Do not accept card data directly, do not store PAN/CVV, and do not trust a browser redirect as proof of payment. Keep test and live credentials separate.
