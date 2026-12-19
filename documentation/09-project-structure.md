# 09. Project Structure

## 1. Overview

PatientCare will use a **Monorepo Structure** containing the Backend, Frontend, and project documentation in a single GitHub repository.

### Project Root

```text
PatientCare/
│
├── Backend/
├── Frontend/
├── documentation/
├── .gitignore
└── README.md
```

### Main Responsibilities

| Directory | Responsibility |
|---|---|
| `Backend/` | REST APIs, authentication, database, payments, AI integration and business logic. |
| `Frontend/` | Public website, authentication pages, dashboards and user interfaces. |
| `documentation/` | Requirements, architecture, database, API and development documentation. |
| `.gitignore` | Excludes secrets, dependencies, build output and temporary files. |
| `README.md` | Main project overview, setup instructions and project information. |

---

# 2. Backend Structure

Backend technology:

- Node.js
- Express.js
- MongoDB Native Driver
- BetterAuth
- Stripe
- Google Gemini API

### Proposed Structure

```text
Backend/
│
├── src/
│   │
│   ├── config/
│   │   ├── env.js
│   │   ├── database.js
│   │   ├── better-auth.js
│   │   ├── stripe.js
│   │   └── gemini.js
│   │
│   ├── modules/
│   │   │
│   │   ├── users/
│   │   │   ├── user.controller.js
│   │   │   ├── user.service.js
│   │   │   └── user.routes.js
│   │   │
│   │   ├── profiles/
│   │   │   ├── profile.controller.js
│   │   │   ├── profile.service.js
│   │   │   └── profile.routes.js
│   │   │
│   │   ├── departments/
│   │   │   ├── department.controller.js
│   │   │   ├── department.service.js
│   │   │   └── department.routes.js
│   │   │
│   │   ├── doctors/
│   │   │   ├── doctor.controller.js
│   │   │   ├── doctor.service.js
│   │   │   └── doctor.routes.js
│   │   │
│   │   ├── slots/
│   │   │   ├── slot.controller.js
│   │   │   ├── slot.service.js
│   │   │   └── slot.routes.js
│   │   │
│   │   ├── appointments/
│   │   │   ├── appointment.controller.js
│   │   │   ├── appointment.service.js
│   │   │   └── appointment.routes.js
│   │   │
│   │   ├── payments/
│   │   │   ├── payment.controller.js
│   │   │   ├── payment.service.js
│   │   │   └── payment.routes.js
│   │   │
│   │   ├── prescriptions/
│   │   │   ├── prescription.controller.js
│   │   │   ├── prescription.service.js
│   │   │   └── prescription.routes.js
│   │   │
│   │   ├── consultation-notes/
│   │   │   ├── consultation-note.controller.js
│   │   │   ├── consultation-note.service.js
│   │   │   └── consultation-note.routes.js
│   │   │
│   │   ├── ratings/
│   │   │   ├── rating.controller.js
│   │   │   ├── rating.service.js
│   │   │   └── rating.routes.js
│   │   │
│   │   ├── analytics/
│   │   │   ├── analytics.controller.js
│   │   │   ├── analytics.service.js
│   │   │   └── analytics.routes.js
│   │   │
│   │   ├── admin/
│   │   │   ├── admin.controller.js
│   │   │   ├── admin.service.js
│   │   │   └── admin.routes.js
│   │   │
│   │   ├── support/
│   │   │   ├── support.controller.js
│   │   │   ├── support.service.js
│   │   │   └── support.routes.js
│   │   │
│   │   └── ai/
│   │       ├── ai.controller.js
│   │       ├── ai.service.js
│   │       └── ai.routes.js
│   │
│   ├── middlewares/
│   │   ├── require-auth.js
│   │   ├── require-role.js
│   │   ├── require-active-account.js
│   │   ├── validate-request.js
│   │   ├── rate-limiter.js
│   │   └── error-handler.js
│   │
│   ├── utils/
│   │   ├── api-response.js
│   │   ├── app-error.js
│   │   ├── async-handler.js
│   │   ├── constants.js
│   │   └── logger.js
│   │
│   ├── validators/
│   │   ├── user.validator.js
│   │   ├── doctor.validator.js
│   │   ├── slot.validator.js
│   │   ├── appointment.validator.js
│   │   └── payment.validator.js
│   │
│   ├── services/
│   │   ├── email.service.js
│   │   ├── image-upload.service.js
│   │   └── audit-log.service.js
│   │
│   ├── jobs/
│   │   └── release-expired-slot-holds.js
│   │
│   ├── app.js
│   └── server.js
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── helpers/
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

The structure is a proposed architecture. Files should be created when their corresponding implementation phase begins, not all at once.

---

## 3. Backend Folder Responsibilities

### `config/`

Contains application configuration and external service initialization.

Examples:

- MongoDB connection.
- BetterAuth configuration.
- Stripe client.
- Gemini client.
- Environment variable validation.

### `modules/`

Contains business features grouped by domain.

Each module may contain:

| File | Responsibility |
|---|---|
| `controller` | Handles HTTP requests and responses. |
| `service` | Contains business logic and database operations. |
| `routes` | Defines API endpoints and middleware. |

Controllers should remain small. Business rules belong in services.

### `middlewares/`

Contains reusable request-processing and security middleware.

Examples:

- Authentication.
- Role authorization.
- Account status checks.
- Request validation.
- Rate limiting.
- Centralized error handling.

BetterAuth session validation must be implemented according to the actual BetterAuth configuration.

### `utils/`

Contains shared helper functions, constants, error classes and response utilities.

### `validators/`

Contains request validation schemas.

All incoming user-controlled data must be validated before business logic executes.

### `services/`

Contains shared integrations used across multiple modules, such as email delivery, ImgBB uploads and audit logging.

Feature-specific business logic should remain inside its corresponding module.

### `jobs/`

Contains scheduled or background tasks.

Initial example:

- Releasing expired slot holds safely.

### `tests/`

Contains unit tests, integration tests and shared test helpers.

---

# 4. Frontend Structure

Frontend technology:

- Next.js App Router
- TypeScript
- Tailwind CSS v4
- Shadcn UI
- Lucide React

### Proposed Structure

```text
Frontend/
│
├── public/
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── src/
│   │
│   ├── app/
│   │   │
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── about/
│   │   │   │   └── page.tsx
│   │   │   ├── contact/
│   │   │   │   └── page.tsx
│   │   │   ├── doctors/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [doctorId]/
│   │   │   │       └── page.tsx
│   │   │   └── departments/
│   │   │       └── [slug]/
│   │   │           └── page.tsx
│   │   │
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── register/
│   │   │       └── page.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── layout.tsx
│   │   │   ├── patient/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── appointments/
│   │   │   │   ├── payments/
│   │   │   │   └── profile/
│   │   │   │
│   │   │   ├── operator/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── slots/
│   │   │   │   ├── appointments/
│   │   │   │   ├── patients/
│   │   │   │   ├── prescriptions/
│   │   │   │   └── analytics/
│   │   │   │
│   │   │   └── admin/
│   │   │       ├── page.tsx
│   │   │       ├── users/
│   │   │       ├── doctors/
│   │   │       ├── departments/
│   │   │       ├── appointments/
│   │   │       ├── payments/
│   │   │       └── analytics/
│   │   │
│   │   ├── payment/
│   │   │   ├── success/
│   │   │   │   └── page.tsx
│   │   │   └── cancel/
│   │   │       └── page.tsx
│   │   │
│   │   ├── ai-assistant/
│   │   │   └── page.tsx
│   │   │
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   └── not-found.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── shared/
│   │   ├── home/
│   │   ├── doctors/
│   │   ├── appointments/
│   │   ├── dashboard/
│   │   └── ai-assistant/
│   │
│   ├── hooks/
│   │   ├── use-auth.ts
│   │   └── use-debounce.ts
│   │
│   ├── lib/
│   │   ├── api-client.ts
│   │   ├── auth-client.ts
│   │   ├── utils.ts
│   │   └── constants.ts
│   │
│   ├── services/
│   │   ├── user.service.ts
│   │   ├── doctor.service.ts
│   │   ├── department.service.ts
│   │   ├── appointment.service.ts
│   │   ├── payment.service.ts
│   │   └── ai.service.ts
│   │
│   ├── types/
│   │   ├── user.ts
│   │   ├── doctor.ts
│   │   ├── department.ts
│   │   ├── appointment.ts
│   │   ├── payment.ts
│   │   └── api.ts
│   │
│   ├── providers/
│   │   └── app-providers.tsx
│   │
│   └── middleware.ts
│
├── .env.example
├── .gitignore
├── components.json
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

This is a target structure. Actual filenames and route grouping may be adjusted during implementation.

---

## 5. Frontend Folder Responsibilities

### `app/`

Contains Next.js routes, layouts, loading states and error pages.

Route groups such as `(public)` and `(auth)` organize routes without adding those group names to the URL.

### `components/`

Contains reusable UI components.

| Folder | Responsibility |
|---|---|
| `ui/` | Shadcn UI components. |
| `layout/` | Navbar, footer, sidebar and dashboard layout. |
| `shared/` | Reusable buttons, dialogs, loaders and common components. |
| `home/` | Homepage sections. |
| `doctors/` | Doctor cards, search and filters. |
| `appointments/` | Booking and appointment components. |
| `dashboard/` | Shared dashboard components. |
| `ai-assistant/` | Chat interface and recommendation components. |

### `hooks/`

Contains reusable React hooks.

### `lib/`

Contains shared utilities, API client, authentication client and constants.

### `services/`

Contains frontend API functions organized by feature.

These functions communicate with backend endpoints. They must not contain secret keys or backend-only business logic.

### `types/`

Contains shared TypeScript interfaces and types.

### `providers/`

Contains application-level React providers.

### `middleware.ts`

May be used for lightweight route handling and navigation protection.

Backend authorization remains the actual security boundary. Hiding a frontend route does not secure an API endpoint.

---

# 6. Documentation Structure

```text
documentation/
│
├── 01-requirement-analysis.md
├── 02-user-roles-permissions.md
├── 03-system-architecture.md
├── 04-database-design.md
├── 05-api-design.md
├── 06-authentication-security.md
├── 07-payment-workflow.md
├── 08-ai-assistant-design.md
├── 09-project-structure.md
├── 10-environment-configuration.md
└── 11-development-roadmap.md
```

Each document should describe a specific part of the project.

Keep documentation updated when important architecture or implementation decisions change.

---

# 7. Naming Conventions

### Backend

- Use lowercase folder names.
- Use kebab-case for filenames.
- Use descriptive names.
- Use `.js` extensions for JavaScript ES modules.
- Use clear controller, service and route naming.

Examples:

```text
appointment.controller.js
appointment.service.js
appointment.routes.js
require-auth.js
```

### Frontend

- Use PascalCase for React component filenames.
- Use kebab-case for general utility filenames.
- Use camelCase for variables and functions.
- Use PascalCase for React component names.
- Use TypeScript interfaces and types with descriptive names.

Examples:

```text
DoctorCard.tsx
AppointmentForm.tsx
api-client.ts
use-auth.ts
```

### Database

- Use consistent collection naming.
- Use camelCase for JavaScript properties.
- Use ObjectId references where appropriate.
- Use consistent enum values for statuses and roles.

---

# 8. Root Git and Environment Rules

The monorepo root `.gitignore` must exclude:

```gitignore
node_modules/
.next/
dist/
build/
coverage/

.env
.env.*
!.env.example

.vercel/
.DS_Store
Thumbs.db

*.log
```

Each application may also have its own `.gitignore` when necessary.

### Important Rules

- Never commit real `.env` files.
- Commit `.env.example` files with placeholder values only.
- Never commit API keys, database credentials or OAuth secrets.
- Keep Backend and Frontend dependencies separate.
- Do not place backend secrets inside frontend environment variables.
- Keep generated build files out of Git.

---

# 9. Architecture and Code Organization Rules

1. Keep Backend and Frontend independent.
2. Backend owns all business logic and authorization.
3. Frontend communicates through documented API endpoints.
4. Controllers must not contain complex business logic.
5. Reusable UI components should not duplicate feature logic.
6. Validate all incoming API data.
7. Use centralized error handling.
8. Avoid unnecessary abstractions and excessive folder nesting.
9. Create files when their implementation phase begins.
10. Keep the project structure consistent with the architecture and API documentation.

---

# 10. Final Project Structure Principles

- Maintain a clean monorepo.
- Keep Backend, Frontend and Documentation separate.
- Organize Backend by business modules.
- Organize Frontend by routes and reusable components.
- Use consistent naming conventions.
- Keep secrets outside version control.
- Avoid creating unnecessary files before implementation.
- Update documentation when architectural decisions change.