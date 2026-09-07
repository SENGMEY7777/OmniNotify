# OmniNotify

OmniNotify is a real-time notification platform for banking and account-security alerts. It supports in-app, email, SMS, Telegram, and socket-based notifications.

## Table of contents

- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
- [Environment configuration](#environment-configuration)
- [Core-banking transaction flow](#core-banking-transaction-flow)
- [Authentication](#authentication)
- [Main endpoints](#main-endpoints)
- [Security controls](#security-controls)
- [Developer Sandbox](#developer-sandbox)
- [Frontend](#frontend)
- [Project structure](#project-structure)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## Project status

Active development. The API and frontend are suitable for local development and require production configuration and security review before live banking use.

## Features

- Banking transaction notifications
- OTP and security alerts
- Telegram, email, SMS, push, and in-app delivery
- HMAC-SHA256 and service-token authentication for machine-to-machine requests
- Account-number based transaction routing
- PCI/PII masking for notification and audit responses
- Audit logs and delivery tracking
- Request IDs, security headers, validation, and rate limiting
- Admin-only Developer Sandbox

## Requirements

- Node.js 18+
- MySQL 8+
- Redis is recommended for BullMQ and production rate-limit storage
- Telegram bot token for Telegram delivery
- SMTP credentials for email delivery

## Installation

```bash
cd OmniNotify
npm install
cp .env.example .env
```

Update `.env` with real database, JWT, service-token, SMTP, Telegram, SMS, and Cloudinary credentials.

Start the API:

```bash
npm start
```

Start development mode:

```bash
npm run dev
```

The development command starts the API and background notification worker together.

The API runs on `http://localhost:3000` by default. The port can be changed with `PORT`.

## Environment configuration

Important variables include:

```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=your_password
DB_NAME=OmniNotify

JWT_SECRET=generate_a_long_random_secret
JWT_EXPIRES_IN=7d
SERVICE_TOKEN=generate_a_long_random_service_token

CORS_ORIGINS=http://localhost:5173
RATE_LIMIT_TRUST_PROXY=0
```

Set `RATE_LIMIT_TRUST_PROXY=1` only when the API is behind one trusted reverse proxy. Never commit real secrets to Git.

## Core-banking transaction flow

Core banking clients call:

```http
POST /api/banking/transaction
X-Service-Token: <service-token>
Content-Type: application/json
```

Account-driven request:

```json
{
  "account_number": "001892410",
  "amount": 150.00,
  "currency": "USD",
  "event_type": "TRANSACTION_DEPOSIT"
}
```

The backend:

1. Validates the service token.
2. Applies the core-banking rate limit.
3. Validates the request schema.
4. Finds the active account and its owner.
5. Finds the owner’s Telegram destination.
6. Resolves the notification template from `event_type`.
7. Masks the account number to the last four digits.
8. Saves and queues the notification.
9. Sends the notification through the selected channel.

Existing integrations may also provide `user_id` and `template_id` directly.

## Account setup

The backend initializes the `accounts` table at startup. Link an account to an existing user:

```sql
INSERT INTO accounts (
  account_id,
  user_id,
  account_number,
  account_type,
  currency,
  status
) VALUES (
  UUID(),
  'USER_UUID_HERE',
  '001892410',
  'USD Savings',
  'USD',
  'ACTIVE'
);
```

## Authentication

### User and admin API

Authenticated routes use a JWT bearer token:

```http
Authorization: Bearer <jwt>
```

### Core banking API

Machine-to-machine routes use `X-Service-Token`. HMAC requests may use:

```http
X-Signature: <hmac-sha256-hex>
X-Timestamp: <unix-timestamp>
```

The signed payload format is:

```text
<timestamp>.<serialized-payload>
```

HMAC requests must be within the configured five-minute replay window.

## Main endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/user/login` | User login |
| POST | `/api/auth/admin/login` | Admin login |
| POST | `/api/auth/user/register` | User registration |
| POST | `/api/banking/transaction` | Create banking notification |
| POST | `/api/banking/otp` | Create banking OTP notification |
| GET | `/api/auth/user/notifications` | User notifications |
| POST | `/api/auth/user/notifications/simulate` | Authenticated sandbox simulation |
| GET | `/api/admin/audit` | Admin audit logs |

## Security controls

- Strict Joi request validation
- HMAC timing-safe comparison
- Replay protection for signed requests
- Service-token timing-safe comparison
- Role-based access control
- Account ownership verification
- Account/card/phone/email masking
- Removal of passwords, tokens, OTPs, and secrets from sanitized responses
- Security headers and CSP
- CORS allowlist
- Request correlation IDs through `X-Request-Id`
- General and route-specific rate limits
- JSON payload size protection

Default rate limits include:

- General API: 300 requests per 15 minutes
- Login: 10 requests per 15 minutes
- Registration: 5 requests per hour
- Recovery and OTP: 5 requests per 15 minutes
- Core banking transactions: 120 requests per minute

For multiple API instances, configure a shared Redis-backed rate-limit store instead of relying on the default in-memory store.

## Developer Sandbox

The Developer Sandbox is available to administrators from the dashboard. It can simulate transaction, OTP, and security notifications.

The sandbox should use test data only. Production Telegram delivery should remain restricted to authenticated administrative or service flows.

## Frontend

The frontend is located in `../OmniNotify-web`.

```bash
cd ../OmniNotify-web
npm install
npm run dev
```

Configure the API URL in the frontend `.env`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

## Project structure

```text
OmniNotify/
├── app.js
├── configs/              Database, JWT, mail, Telegram, socket setup
├── controllers/          HTTP request handlers
├── helpers/              Masking and sanitization helpers
├── middlewares/          Auth, validation, security, HMAC, rate limits
├── models/               Database access layer
├── routes/               API routes
├── services/             Business logic and delivery services
├── utils/                HMAC, mail, response, and utility helpers
├── validators/           Joi request schemas
└── workers/              Background notification workers
```

## Testing

Syntax validation can be performed with:

```bash
node --check app.js
```

The project does not currently include an automated test suite. Add unit and integration tests before production deployment, especially for authentication, HMAC verification, account ownership, masking, and notification delivery.

## Deployment

For production:

1. Provision MySQL and Redis.
2. Configure secrets through the deployment environment, not committed files.
3. Set `NODE_ENV=production` and configure `CORS_ORIGINS`.
4. Set `RATE_LIMIT_TRUST_PROXY` only for a trusted reverse proxy.
5. Run the API and worker as separate managed processes.
6. Enable HTTPS and monitor health, delivery failures, and audit logs.
7. Use a shared Redis-backed queue and rate-limit store for multiple API instances.

Example processes:

```bash
npm start
npm run worker
```

## Contributing

1. Create a feature branch.
2. Keep secrets and personal data out of commits and logs.
3. Add or update validation and tests for behavior changes.
4. Run syntax checks and the frontend production build before submitting changes.
5. Document new environment variables and API behavior in this README.

## Production checklist

- Generate new random JWT and service-token secrets.
- Rotate any credentials that were exposed during development.
- Use HTTPS and set `RATE_LIMIT_TRUST_PROXY` correctly.
- Configure a strict `CORS_ORIGINS` allowlist.
- Use Redis for BullMQ and distributed rate limiting.
- Disable mock SMS mode.
- Verify Telegram and SMTP credentials are stored outside source control.
- Confirm account numbers and transaction messages are masked in logs and responses.
- Restrict database permissions for the application user.

## License

No license has been declared yet. Add an explicit license before distributing this project publicly.
