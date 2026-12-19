# PatientCare — Authentication & Security

## 1. Overview

PatientCare uses BetterAuth for authentication and session management.

The security architecture ensures that users can securely authenticate and access only the resources permitted by their roles.

The platform supports three roles:

- `USER` — Patient
- `OPERATOR` — Doctor / Clinic Provider
- `ADMIN` — Platform Administrator

### Security Technology Stack

| Component | Technology |
|---|---|
| Authentication | BetterAuth |
| Database | MongoDB Atlas |
| Database Driver | MongoDB Native Driver |
| OAuth Provider | Google |
| Backend | Node.js + Express.js |
| Frontend | Next.js + TypeScript |
| Authorization | Role-Based Access Control |
| Payment Security | Stripe Webhook Verification |
| Image Upload | ImgBB |
| Deployment | Vercel + Render |

---

## 2. Authentication Architecture

BetterAuth will manage user authentication, sessions, and supported authentication providers.

### Supported Authentication Methods

1. Email and password registration.
2. Email and password login.
3. Google OAuth.
4. Session-based authentication.
5. Logout.
6. Session expiration and validation.

### Authentication Flow

```text
             USER
               |
               v
       FRONTEND AUTH UI
               |
               v
           BETTERAUTH
               |
        +------+------+
        |             |
        v             v
   Email/Password   Google OAuth
        |             |
        +------+------+
               |
               v
       Authentication Success
               |
               v
        Session Management
               |
               v
       Authenticated User
               |
               v
       Protected Application
```

---

## 3. Registration Security

### Registration Fields

| Field | Type | Required |
|---|---|---|
| Name | String | Yes |
| Email | String | Yes |
| Password | String | Yes |
| Role | String | Yes |
| Profile Image URL | String | Optional |

### Registration Rules

- Name must not be empty.
- Email must have a valid format.
- Email addresses must be unique.
- Password must contain at least 6 characters.
- Password must contain at least one uppercase letter.
- Password must contain at least one lowercase letter.
- Invalid input must be rejected.
- Passwords must never be stored as plaintext.
- BetterAuth must handle password hashing and credential verification.

### Role Security

Public registration may create:

- `USER`
- `OPERATOR`

Public registration must never allow:

- `ADMIN`

Admin accounts must be created through a trusted administrative setup process.

The backend must never trust a role value simply because it was submitted by the frontend.

---

## 4. Login Security

Users can authenticate using:

- Email and password.
- Google OAuth.

### Login Rules

- Validate email and password.
- Use BetterAuth's authentication mechanisms.
- Return generic authentication errors where appropriate.
- Do not expose whether an email belongs to an account unnecessarily.
- Apply rate limiting to authentication endpoints.
- Prevent brute-force attempts.
- Use secure session handling.
- Never log passwords or authentication tokens.

---

## 5. Google OAuth Security

Google OAuth allows users to authenticate using their Google accounts.

### OAuth Flow

```text
User
 |
 v
Frontend Google Login
 |
 v
BetterAuth
 |
 v
Google OAuth Authorization
 |
 v
Google Authentication
 |
 v
OAuth Callback
 |
 v
BetterAuth Account Linking
 |
 v
Session Created
 |
 v
Authenticated User
```

### OAuth Rules

- Google OAuth credentials must remain in environment variables.
- Configure valid redirect URLs.
- Use HTTPS in production.
- Validate OAuth callback requests.
- Let BetterAuth manage provider account linking.
- Do not manually trust frontend-submitted Google profile information.
- Ensure account linking follows BetterAuth's security configuration.

---

## 6. Session Management

BetterAuth will manage authentication sessions using MongoDB persistence.

### Session Requirements

- Sessions must be validated on protected backend requests.
- Session expiration must be enforced.
- Logout must invalidate the active session.
- Expired sessions must not grant access.
- Session information must not be exposed through public APIs.
- Session cookies must use secure production settings.

### Cookie Security

Production cookies should use appropriate security attributes:

| Attribute | Purpose |
|---|---|
| `HttpOnly` | Prevent JavaScript access to the cookie |
| `Secure` | Send cookies over HTTPS |
| `SameSite` | Help control cross-site cookie behavior |
| `Path` | Define the cookie path |

Cookie configuration must be compatible with the actual frontend/backend deployment architecture.

If the frontend and backend use different origins, the authentication and proxy configuration must be tested carefully.

Do not blindly change cookie settings without verifying the deployed authentication flow.

---

## 7. Role-Based Access Control (RBAC)

PatientCare uses role-based authorization.

### Roles

| Role | Description |
|---|---|
| `USER` | Patient |
| `OPERATOR` | Doctor / Clinic Provider |
| `ADMIN` | Administrator |

### Permission Rules

**USER**

- Access own profile.
- Browse doctors.
- Book appointments.
- View own appointments.
- View own payments.
- Cancel eligible pending appointments.
- View own prescriptions and consultation notes.
- Use the AI assistant.

**OPERATOR**

- Manage own doctor profile.
- Submit verification documents.
- Manage own consultation slots.
- View assigned patients.
- Update assigned appointment status.
- Create prescriptions.
- Create consultation notes.
- View own analytics.

**ADMIN**

- Manage users and roles.
- Verify doctors.
- Suspend and reactivate operators.
- Manage departments.
- View platform appointments.
- Review transactions.
- View platform analytics.

### Authorization Principle

Authentication identifies the user.

Authorization determines whether that user is allowed to perform a particular operation.

Both must be enforced on the backend.

---

## 8. Backend Authentication Middleware

The Express backend must validate BetterAuth sessions before processing protected requests.

### Middleware Responsibilities

**requireAuth**

- Validate the current BetterAuth session.
- Identify the authenticated user.
- Reject unauthenticated requests.

**requireRole**

- Check the authenticated user's trusted role.
- Allow only permitted roles.
- Reject unauthorized roles.

**requireActiveAccount**

- Check account status.
- Reject suspended accounts from protected operations.

**Ownership Validation**

- Verify that the requested resource belongs to the authenticated user or is within their authorized scope.

### Expected Authorization Flow

```text
Incoming API Request
        |
        v
Validate BetterAuth Session
        |
        v
Load Trusted User Identity
        |
        v
Check Account Status
        |
        v
Check Required Role
        |
        v
Check Resource Ownership
        |
        v
Execute Business Logic
        |
        v
Return Response
```

### Expected HTTP Responses

| Condition | Status |
|---|---|
| No valid session | `401 Unauthorized` |
| Insufficient permissions | `403 Forbidden` |
| Resource not found | `404 Not Found` |
| Invalid request | `400 Bad Request` |
| Resource conflict | `409 Conflict` |

---

## 9. Frontend Route Protection

Next.js will provide role-specific dashboard routes.

| Route | Required Role |
|---|---|
| `/dashboard/patient/*` | `USER` |
| `/dashboard/operator/*` | `OPERATOR` |
| `/dashboard/admin/*` | `ADMIN` |

### Frontend Rules

- Unauthenticated users must be redirected to login.
- Patients must not access operator or admin dashboards.
- Operators must not access admin dashboards.
- Admins can access authorized administrative pages.
- Dashboard navigation must reflect the authenticated user's role.
- Authentication state must persist correctly across page refreshes.

### Important

Frontend route protection is a user-experience feature, not a security boundary.

Every protected backend endpoint must independently validate authentication, authorization, and ownership.

---

## 10. Resource Ownership Security

### Patient Data

Patients can access only:

- Their own profile.
- Their own appointments.
- Their own payment history.
- Their own prescriptions.
- Their own consultation notes.
- Their own support tickets.

### Operator Data

Operators can access only:

- Their own professional profile.
- Their own consultation slots.
- Appointments assigned to them.
- Patient information required for their authorized consultations.
- Their own prescriptions and consultation notes.
- Their own analytics.

### Admin Data

Admins can access platform-wide resources according to their administrative permissions.

Sensitive administrative operations must be validated and logged.

---

## 11. Doctor Verification Security

Doctor verification is a separate process from authentication.

### Verification Status

- `PENDING`
- `APPROVED`
- `REJECTED`

### Account Status

- `ACTIVE`
- `SUSPENDED`

### Rules

1. New operators must not automatically receive verified status.
2. Operators submit required verification documents.
3. Admins review the submitted documents.
4. Admins approve or reject verification requests.
5. Only approved doctors receive verified status.
6. Suspended operators cannot perform protected operator operations.
7. Verification status and account status must be maintained independently.

---

## 12. Password and Account Security

- Use BetterAuth's password hashing mechanisms.
- Never store plaintext passwords.
- Never return password hashes through APIs.
- Never log passwords.
- Validate registration and login input.
- Apply appropriate authentication rate limits.
- Use generic authentication failure messages where appropriate.
- Protect account-management operations.
- Prevent unauthorized role changes.

---

## 13. API Security

All custom protected API routes must follow these rules:

- Validate the BetterAuth session.
- Enforce role-based authorization.
- Verify resource ownership.
- Validate request bodies and query parameters.
- Sanitize untrusted input where appropriate.
- Prevent mass assignment of protected fields.
- Use centralized error handling.
- Avoid exposing stack traces in production.
- Apply rate limiting to sensitive endpoints.
- Restrict CORS to trusted frontend origins.
- Use HTTPS in production.

### Sensitive Endpoints

The following API groups require strict authorization:

- `/api/v1/users`
- `/api/v1/slots`
- `/api/v1/appointments`
- `/api/v1/payments`
- `/api/v1/prescriptions`
- `/api/v1/consultation-notes`
- `/api/v1/admin`
- `/api/v1/analytics`

---

## 14. Payment Security

Stripe payment operations must be controlled by the backend.

### Security Rules

- Never trust payment amounts supplied by the frontend.
- Validate the appointment before creating a checkout session.
- Verify Stripe webhook signatures.
- Use Stripe's trusted event data.
- Process webhook events idempotently.
- Prevent duplicate payment processing.
- Update appointment status only after verified payment.
- Store transaction references securely.
- Restrict refund operations to authorized administrators.

A successful frontend redirect does not prove that a payment was completed.

---

## 15. File Upload Security

ImgBB will handle hosted profile images.

### Validation Rules

- Accept only approved image formats.
- Apply a maximum upload size.
- Validate file content rather than relying only on file extensions.
- Keep the ImgBB API key on the backend.
- Reject unsupported or invalid files.
- Do not allow uploaded files to execute as application code.
- Store only the hosted image URL in MongoDB.

Doctor verification documents must have stricter access controls than public profile images.

Only authorized administrators and the relevant operator should access private verification documents.

---

## 16. Environment and Secret Management

Sensitive values must be stored in environment variables.

Examples:

```env
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

MONGODB_URI=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

GEMINI_API_KEY=
IMGBB_API_KEY=
```

### Rules

- Never commit `.env` files.
- Never expose backend secrets through `NEXT_PUBLIC_` variables.
- Use separate development and production credentials.
- Configure production secrets in Render and Vercel.
- Rotate credentials if they are exposed.
- Keep `.env.example` limited to variable names and safe example values.

Actual environment variable names must be finalized consistently during implementation.

---

## 17. CORS and Deployment Security

PatientCare uses:

- Frontend: Vercel.
- Backend: Render.

Production communication must use HTTPS.

### CORS Rules

- Allow only trusted frontend origins.
- Enable credentials only when required by the authentication architecture.
- Do not use wildcard origins with credentialed requests.
- Validate allowed HTTP methods and headers.
- Test authentication cookies in the production deployment.

The exact CORS and cookie configuration must match the selected BetterAuth deployment architecture.

---

## 18. Security Logging and Audit Trail

Important security and administrative events should be recorded.

Examples:

- Doctor verification approval.
- Doctor verification rejection.
- User role changes.
- Operator account suspension.
- Operator account reactivation.
- Department management.
- Refund initiation.
- Other sensitive administrative actions.

### Logging Rules

- Never log passwords.
- Never log session tokens.
- Avoid unnecessary patient medical information in logs.
- Protect audit records from unauthorized modification.
- Use timestamps for important events.

---

## 19. Security Testing Requirements

The following tests must be completed before deployment.

### Authentication Tests

- Successful registration.
- Duplicate email rejection.
- Invalid password rejection.
- Successful login.
- Invalid login rejection.
- Google OAuth flow.
- Logout.
- Session expiration.
- Session persistence after refresh.

### Authorization Tests

- Unauthenticated requests return `401`.
- Wrong-role requests return `403`.
- Patients cannot access other patients' records.
- Operators cannot access other operators' records.
- Operators cannot modify their own roles.
- Non-admin users cannot access admin APIs.
- Suspended operators cannot perform protected operations.

### Payment Security Tests

- Invalid Stripe webhook signatures are rejected.
- Duplicate webhook events are handled safely.
- Failed payments do not confirm appointments.
- Unverified frontend redirects do not confirm payments.
- Duplicate payment processing is prevented.

### Data Security Tests

- Private medical information is not exposed publicly.
- Password hashes are never returned.
- Sensitive environment variables are not exposed.
- Unauthorized image and document access is rejected.

---

## 20. Acceptance Criteria

The authentication and security implementation is complete when:

- BetterAuth handles authentication and session management.
- Email/password authentication works.
- Google OAuth works.
- Registration validation is enforced.
- Public users cannot register as admins.
- Role-based authorization is enforced by the backend.
- Resource ownership is verified.
- Suspended accounts are restricted.
- Protected frontend routes work correctly.
- Stripe webhooks are verified securely.
- Sensitive data is protected.
- Environment secrets are not committed.
- Security tests pass.

---

## 21. Related Documentation

- `01-requirement-analysis.md`
- `02-user-roles-permissions.md`
- `03-system-architecture.md`
- `04-database-design.md`
- `05-api-design.md`
- `06-authentication-security.md`
- `07-payment-workflow.md` — Next document

---

**Document Status:** Draft — Phase 1: Requirement Analysis  
**Project:** PatientCare  
**Authentication:** BetterAuth  
**Version:** 1.0