# 10. Environment Configuration

## 1. Overview

PatientCare uses multiple external services that require environment variables and secret credentials.

All sensitive configuration must be stored in environment files locally and deployment environment settings in production.

### Configuration Principles

- Never hardcode API keys or secrets.
- Never commit real `.env` files to GitHub.
- Maintain separate development and production configurations.
- Keep backend secrets exclusively on the backend.
- Validate required environment variables when the backend starts.
- Use placeholder values in `.env.example`.
- Never expose database credentials or private API keys to the frontend.

---

## 2. Environment Files

The project will maintain separate environment configuration files.

```text
PatientCare/
│
├── Backend/
│   ├── .env
│   └── .env.example
│
├── Frontend/
│   ├── .env.local
│   └── .env.example
│
└── .gitignore
```

### Backend

- `.env` — Local backend configuration.
- `.env.example` — Placeholder configuration committed to GitHub.

### Frontend

- `.env.local` — Local frontend configuration.
- `.env.example` — Placeholder configuration committed to GitHub.

Production variables must be configured through Render and Vercel environment settings.

---

## 3. Backend Environment Variables

File:

`Backend/.env`

### Example Configuration

```env
# Application
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

# MongoDB
MONGODB_URI=
MONGODB_DATABASE=patientcare

# BetterAuth
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:5000

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_CURRENCY=bdt

# Google Gemini
GEMINI_API_KEY=
GEMINI_MODEL=

# ImgBB
IMGBB_API_KEY=
```

All values above are placeholders. Real credentials must be added to the local `.env` file.

The exact variable names must remain consistent with the actual implementation.

---

## 4. Frontend Environment Variables

File:

`Frontend/.env.local`

### Example Configuration

```env
# Backend API
NEXT_PUBLIC_API_URL=http://localhost:5000
```

The frontend may use this variable to communicate with the backend.

If a same-origin API proxy is selected during implementation, the frontend API client should use the appropriate same-origin path instead.

### Important Rules

- Only variables prefixed with `NEXT_PUBLIC_` are exposed to browser code.
- Never put Stripe secret keys in frontend environment variables.
- Never put Gemini API keys in frontend environment variables.
- Never put MongoDB credentials in frontend environment variables.
- Never put BetterAuth secret values in frontend environment variables.

The frontend may use Stripe's publishable key only if the selected Stripe integration requires it.

---

## 5. MongoDB Configuration

Database provider: MongoDB Atlas.

### Required Configuration

```env
MONGODB_URI=
MONGODB_DATABASE=patientcare
```

### Responsibilities

- Store application data.
- Store doctor and department records.
- Store appointment and slot information.
- Store payment records.
- Store prescriptions and consultation notes.
- Store application audit logs.
- Support analytics queries.

BetterAuth's MongoDB adapter must use the configured database connection.

### Security Rules

- Use a dedicated database user.
- Grant only the required database permissions.
- Keep database credentials private.
- Use appropriate network access restrictions.
- Never expose MongoDB connection strings to the browser.
- Use database indexes defined in the database design document.
- Use MongoDB transactions where the selected deployment configuration supports them.

---

## 6. BetterAuth Configuration

Authentication provider: BetterAuth.

### Required Variables

```env
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:5000
```

### Responsibilities

- Email and password authentication.
- Google OAuth authentication.
- Session management.
- Secure authentication cookies.
- User identity management.
- Backend session validation.

### Security Requirements

- Use a strong, randomly generated secret.
- Use HTTPS in production.
- Configure trusted origins correctly.
- Configure cookie settings according to the actual frontend/backend deployment architecture.
- Never expose the authentication secret.
- Do not trust frontend role values for authorization.
- Ensure public registration cannot create an Admin account.

The exact BetterAuth configuration must follow the installed BetterAuth version and MongoDB adapter documentation during implementation.

---

## 7. Google OAuth Configuration

Provider: Google OAuth.

### Required Variables

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

### Responsibilities

- Allow users to sign in with Google.
- Support Google authentication through BetterAuth.
- Associate Google accounts with the correct PatientCare user.

### Configuration Requirements

- Register the development callback URL.
- Register the production callback URL.
- Configure authorized JavaScript origins where required.
- Keep the client secret on the backend.
- Ensure callback URLs match the BetterAuth configuration exactly.

Do not assume callback URLs. They must be generated from the final authentication configuration.

---

## 8. Stripe Configuration

Payment provider: Stripe.

### Required Variables

```env
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_CURRENCY=bdt
```

### Responsibilities

- Create Checkout Sessions.
- Process payment attempts.
- Verify webhook signatures.
- Update payment records.
- Support authorized refunds.

### Development

Use Stripe test mode.

Configure a local webhook forwarding process for development and use the corresponding webhook signing secret.

### Production

Configure:

- Production Stripe secret key.
- Production webhook endpoint.
- Production webhook signing secret.
- Required payment event subscriptions.

### Security Rules

- Stripe secret keys must remain backend-only.
- Webhook signatures must be verified.
- Never confirm payment using frontend redirects.
- Never trust frontend-provided payment amounts.
- Use the payment workflow documented in `07-payment-workflow.md`.

---

## 9. Google Gemini Configuration

AI provider: Google Gemini.

### Required Variables

```env
GEMINI_API_KEY=
GEMINI_MODEL=
```

### Responsibilities

- Generate AI assistant responses.
- Provide general healthcare information.
- Suggest relevant departments.
- Support doctor discovery using backend-provided data.

### Security Rules

- Gemini API calls must originate from the backend.
- Never expose the API key to the browser.
- Apply request validation and rate limiting.
- Handle provider errors safely.
- Do not send unnecessary sensitive personal information to Gemini.
- Validate AI responses before returning them to the frontend.

The model identifier will be selected during implementation based on current Gemini API availability.

---

## 10. ImgBB Configuration

Image hosting provider: ImgBB.

### Required Variable

```env
IMGBB_API_KEY=
```

### Responsibilities

- Upload user profile images.
- Upload doctor profile images where required.
- Return hosted image URLs.

### Security Requirements

- Keep the API key on the backend.
- Validate uploaded file types.
- Restrict file size.
- Reject unsupported files.
- Do not trust filenames or MIME types without validation.
- Return safe upload errors.

---

## 11. CORS and Trusted Origins

The backend must allow requests only from configured frontend origins.

### Development

```text
http://localhost:3000
```

### Production

Use the actual deployed frontend origin.

### Requirements

- Configure allowed origins explicitly.
- Allow credentials when the authentication architecture requires them.
- Configure BetterAuth trusted origins separately where applicable.
- Do not use unrestricted wildcard origins with credentialed requests.
- Verify cookie behavior across the selected deployment architecture.

The final CORS and cookie configuration must be tested in production.

If a same-origin frontend proxy is selected, browser API requests should use the frontend origin and the backend should receive proxied requests.

---

## 12. Deployment Configuration

### Backend — Render

Configure backend environment variables through Render's service settings.

Required production configuration includes:

- `NODE_ENV`
- `PORT` (use the port supplied by Render where applicable)
- `CLIENT_URL`
- `MONGODB_URI`
- `MONGODB_DATABASE`
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_CURRENCY`
- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `IMGBB_API_KEY`

### Frontend — Vercel

Configure frontend environment variables through Vercel project settings.

Example:

```env
NEXT_PUBLIC_API_URL=
```

The actual production API URL or same-origin proxy configuration must match the final frontend/backend architecture.

### Important

After changing environment variables, redeploy or restart the relevant service when required.

Never commit production secrets to GitHub.

---

## 13. Environment Validation

The backend should validate required environment variables during application startup.

### Requirements

- Check required variables.
- Reject missing required secrets.
- Validate URLs and numeric configuration.
- Use safe error messages.
- Never print secret values in logs.
- Fail fast when critical configuration is invalid.

Example validation responsibilities:

```text
Application Startup
       |
       v
Load Environment Variables
       |
       v
Validate Required Configuration
       |
       ├── Invalid → Stop Startup
       |
       v
Initialize MongoDB
       |
       v
Initialize External Services
       |
       v
Start Express Server
```

The frontend should also handle missing public configuration safely.

---

## 14. Git and Secret Management

The root `.gitignore` must exclude:

```gitignore
.env
.env.*
!.env.example

node_modules/
.next/
dist/
build/
coverage/
```

### Rules

1. Never commit `.env`.
2. Never commit `.env.local`.
3. Commit `.env.example` with placeholder values.
4. Never paste production secrets into source files.
5. Rotate exposed credentials immediately.
6. Restrict access to deployment environment settings.
7. Do not print secret values during debugging.
8. Review Git changes before every manual commit.

---

## 15. Configuration Testing Checklist

### Backend

- [ ] Backend starts with valid environment variables.
- [ ] Missing required configuration produces a clear startup error.
- [ ] MongoDB connects successfully.
- [ ] BetterAuth initializes correctly.
- [ ] Google OAuth configuration is valid.
- [ ] Stripe initializes successfully.
- [ ] Stripe webhook signature verification works.
- [ ] Gemini integration works.
- [ ] ImgBB upload works.
- [ ] CORS allows the configured frontend origin.
- [ ] Secrets are not exposed in logs or API responses.

### Frontend

- [ ] Frontend starts successfully.
- [ ] API base URL is configured correctly.
- [ ] Backend requests reach the correct origin.
- [ ] Authentication cookies work correctly.
- [ ] No backend secret is exposed in browser bundles.

### Production

- [ ] Render environment variables are configured.
- [ ] Vercel environment variables are configured.
- [ ] Production OAuth callback URLs are correct.
- [ ] Stripe production webhook is configured.
- [ ] HTTPS is enabled.
- [ ] Production authentication and payment flows are tested.

---

## 16. Final Configuration Principles

1. Environment variables must be the single source of configuration for external services.
2. Backend secrets must never reach frontend code.
3. Development and production credentials must remain separate.
4. Every required environment variable must be documented.
5. Missing critical configuration must prevent unsafe application startup.
6. Production secrets must be managed through deployment settings.
7. Authentication, payment and API security must be verified after deployment.
8. Environment configuration must remain consistent with the actual implementation.