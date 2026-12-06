# Paystack Integration Reference

## Environment Variables (`src/config/env.js`)
- `PORT` (default: `5000`)
- `NODE_ENV` (default: `development`)
- `WEB_URL` (default: `http://localhost:3000`)
- `JWT_SECRET`
- `PAYSTACK_SECRET_KEY` (`sk_test_...` in test mode — keep secret, never commit real keys)
- `PAYSTACK_PUBLIC_KEY` (`pk_test_...` in test mode)
- `PAYSTACK_CALLBACK_URL` (falls back to `${WEB_URL}/gifts/verify`)

## Endpoints
- **Webhook:** `POST /api/payments/webhook` — validates `x-paystack-signature` using HMAC-SHA512 and updates contribution status to `PAID` with `paidAt`.
- **Verification:** `GET /api/gifting/verify/:reference` — returns current payment/contribution status.
