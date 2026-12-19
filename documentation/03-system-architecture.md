# PatientCare — System Architecture

## 1. Overview

PatientCare is a full-stack healthcare appointment booking and telehealth management platform.

The application follows a modular client-server architecture. The frontend handles user interaction, while the backend manages authentication, business logic, database operations, payments, and AI integrations.

### Selected Technology Stack

| Layer | Technology |
|---|---|
| Frontend Framework | Next.js (App Router) |
| Frontend Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Components | Shadcn UI |
| Icons | Lucide React |
| Backend Runtime | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB Atlas |
| Database Driver | MongoDB Native Driver |
| Authentication | BetterAuth |
| Social Authentication | Google OAuth |
| Payment Gateway | Stripe |
| AI Provider | Google Gemini API |
| Image Hosting | ImgBB |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

---

## 2. High-Level Architecture

PatientCare uses a separated frontend and backend architecture inside a single monorepo.

```text
                         PATIENTCARE PLATFORM
                                  |
                  +---------------+---------------+
                  |                               |
             FRONTEND                         BACKEND
             Next.js                          Express.js
                  |                               |
          App Router / UI                 REST API Routes
                  |                               |
          Client Components              Middleware Layer
                  |                               |
          API Request Layer              Business Logic
                  |                               |
                  +------------ HTTPS ------------+
                                                  |
                           +----------------------+------------------+
                           |                      |                  |
                       MongoDB Atlas          External APIs       Services
                           |                      |                  |
                      Application DB          Stripe             BetterAuth
                                              Gemini              Google OAuth
                                              ImgBB
```

The frontend communicates with the backend through HTTP REST APIs.

The backend is responsible for validating requests, enforcing permissions, processing business rules, and accessing external services.

---

## 3. Frontend Architecture

**Technology:** Next.js App Router + TypeScript + Tailwind CSS v4.

The frontend is responsible for:

- Public website pages.
- User registration and login interfaces.
- Google OAuth login flow.
- Role-specific dashboards.
- Doctor discovery and search.
- Appointment booking interfaces.
- Payment checkout experience.
- Patient and operator dashboards.
- Admin management dashboard.
- AI Health Assistant chat interface.
- Form validation and user feedback.
- Responsive layouts.

### Frontend Architectural Principles

1. Use reusable components.
2. Keep pages and business logic separated.
3. Use TypeScript for type safety.
4. Keep API communication in a centralized API layer.
5. Use server components by default where appropriate.
6. Use client components only when browser interaction is required.
7. Protect dashboard routes based on authentication and user role.
8. Never expose secret API keys in browser-side code.
9. Do not trust frontend role checks as the only authorization mechanism.

### Frontend Responsibilities

| Module | Responsibility |
|---|---|
| Public Pages | Home, Doctors, About, Contact |
| Authentication | Login, Register, Google OAuth |
| Doctor Discovery | Search, filters, pagination |
| Patient Dashboard | Appointments, payments, receipts |
| Operator Dashboard | Slots, patients, prescriptions, analytics |
| Admin Dashboard | Users, verification, departments, transactions |
| AI Assistant | Chat interface and AI responses |
| Profile | Personal and professional profile management |

---

## 4. Backend Architecture

**Technology:** Node.js + Express.js.

The backend provides REST APIs and owns all critical business logic.

### Main Responsibilities

- Authentication and session validation.
- Role-based authorization.
- User and profile management.
- Doctor verification.
- Department management.
- Doctor search and filtering.
- Consultation slot management.
- Appointment booking.
- Double-booking prevention.
- Stripe payment processing.
- Payment verification and webhook handling.
- Prescription and consultation note management.
- Operator analytics.
- Admin analytics.
- Gemini AI integration.
- ImgBB upload integration where appropriate.

### Backend Architectural Principles

1. Use modular route organization.
2. Keep route handlers, business logic, and database operations separated.
3. Validate all incoming data.
4. Enforce authorization on protected endpoints.
5. Check resource ownership before accessing private records.
6. Use MongoDB indexes for frequently queried fields.
7. Handle errors consistently.
8. Keep secrets in environment variables.
9. Never rely on frontend validation for security.
10. Make critical booking and payment operations safe against duplicate requests.

---

## 5. Database Architecture

**Database:** MongoDB Atlas.

MongoDB stores application data and provides persistent storage.

Proposed collections:

| Collection | Purpose |
|---|---|
| `users` | User identities and roles |
| `profiles` | Patient and operator profile information |
| `doctors` | Professional doctor information and verification |
| `departments` | Medical departments and specialties |
| `slots` | Doctor consultation availability |
| `appointments` | Patient appointment records |
| `payments` | Payment transactions |
| `prescriptions` | Digital prescriptions |
| `consultationNotes` | Consultation notes |
| `supportTickets` | Contact and support requests |

BetterAuth-related collections will also be created according to its MongoDB adapter requirements.

The final collection structure, fields, relationships, and indexes will be defined in:

`04-database-design.md`

---

## 6. Authentication Architecture

**Authentication Provider:** BetterAuth.

BetterAuth will manage authentication and sessions.

Supported authentication methods:

- Email and password.
- Google OAuth.

### Authentication Flow

```text
User
  |
  v
Frontend Login / Register
  |
  v
BetterAuth Authentication
  |
  v
Session Validation
  |
  v
Authenticated User
  |
  v
Backend Authorization
  |
  v
Role-Specific Resources
```

### Authentication Rules

- BetterAuth manages user authentication and sessions.
- Backend APIs validate the authenticated session.
- User roles are determined from trusted server-side data.
- Patients, operators, and admins have separate access permissions.
- Protected routes require a valid session.
- Suspended accounts cannot perform restricted operations.

The detailed authentication implementation will be defined in:

`06-authentication-security.md`

---

## 7. Payment Architecture

**Payment Provider:** Stripe.

Stripe handles online consultation payments.

### Payment Flow

```text
Patient
   |
   v
Select Doctor & Available Slot
   |
   v
Create Booking Request
   |
   v
Backend Validates Slot
   |
   v
Create Payment Session
   |
   v
Stripe Checkout
   |
   v
Stripe Payment Confirmation
   |
   v
Backend Verifies Payment
   |
   v
Update Payment & Appointment
   |
   v
Booking Confirmation
```

### Payment Responsibilities

- Create payment sessions on the backend.
- Validate appointment and payment information.
- Verify payment results server-side.
- Process Stripe webhooks securely.
- Store transaction IDs and payment status.
- Prevent duplicate payment processing.
- Update appointment status only after verified payment.

The frontend redirect alone must never be treated as proof of successful payment.

Detailed payment logic will be defined in:

`07-payment-workflow.md`

---

## 8. AI Assistant Architecture

**AI Provider:** Google Gemini API.

The AI Health Assistant will communicate with Gemini through the backend.

```text
Patient
   |
   v
AI Chat Interface
   |
   v
Backend AI API
   |
   v
Google Gemini API
   |
   v
Backend Response Processing
   |
   v
Frontend Chat Response
```

### AI Responsibilities

- Answer general healthcare-related questions.
- Provide initial health guidance.
- Suggest relevant medical departments.
- Recommend relevant platform specialists.
- Help users navigate the booking process.

### Safety Boundaries

- AI responses must not be presented as a professional diagnosis.
- The assistant must not replace qualified medical professionals.
- Urgent or emergency symptoms should be directed toward immediate professional medical care.
- AI-generated specialist suggestions should use available platform data.
- Gemini API credentials must remain on the backend.

Detailed AI behavior will be defined in:

`08-ai-assistant-design.md`

---

## 9. Image Upload Architecture

**Image Hosting:** ImgBB.

ImgBB will be used for profile image uploads.

Expected flow:

1. User selects an image.
2. Frontend validates the file.
3. Image is uploaded through the approved backend integration.
4. Backend securely handles the ImgBB API key.
5. Backend returns the hosted image URL.
6. The application stores the URL in the relevant profile record.

Image upload validation must include appropriate file type and size restrictions.

---

## 10. Authorization Architecture

PatientCare uses Role-Based Access Control.

| Role | Access Scope |
|---|---|
| `USER` | Own profile, appointments, and payment history |
| `OPERATOR` | Own professional profile, slots, assigned patients, and analytics |
| `ADMIN` | Authorized platform-wide management |

Authorization must be enforced on the backend.

The backend must validate:

- Authentication session.
- User role.
- Account status.
- Resource ownership.
- Requested operation permissions.

Frontend route protection improves user experience but is not a replacement for backend authorization.

---

## 11. Deployment Architecture

### Frontend

- Platform: Vercel
- Framework: Next.js
- Environment variables configured in Vercel.
- Production frontend communicates with the deployed backend over HTTPS.

### Backend

- Platform: Render
- Runtime: Node.js
- Framework: Express.js
- Environment variables configured in Render.
- MongoDB Atlas provides database connectivity.

### Production Communication

```text
User Browser
     |
     v
Vercel — Next.js Frontend
     |
     | HTTPS REST API
     v
Render — Express Backend
     |
     v
MongoDB Atlas
```

External services:

- BetterAuth / Google OAuth
- Stripe
- Google Gemini
- ImgBB

All production secrets must be configured through deployment environment variables.

---

## 12. Monorepo Architecture

PatientCare will use one GitHub repository containing frontend, backend, and documentation.

```text
PatientCare/
│
├── Backend/
│
├── Frontend/
│
├── documentation/
│   ├── 01-requirement-analysis.md
│   ├── 02-user-roles-permissions.md
│   ├── 03-system-architecture.md
│   ├── 04-database-design.md
│   ├── 05-api-design.md
│   ├── 06-authentication-security.md
│   ├── 07-payment-workflow.md
│   ├── 08-ai-assistant-design.md
│   ├── 09-project-structure.md
│   ├── 10-environment-configuration.md
│   └── 11-development-roadmap.md
│
├── .gitignore
└── README.md
```

Frontend and backend remain independently organized while sharing the same repository.

---

## 13. Architecture Quality Requirements

The system should follow these principles:

- Separation of concerns.
- Modular backend architecture.
- Reusable frontend components.
- Secure authentication and authorization.
- Consistent API responses.
- Centralized error handling.
- Database indexing and efficient queries.
- Server-side payment verification.
- Reliable appointment booking.
- No duplicate confirmed bookings for the same slot.
- Environment-based configuration.
- Production-ready deployment.
- Maintainable and testable code.

Avoid unnecessary microservices or complex infrastructure for the initial version.

---

## 14. Architecture Decisions Summary

| Decision | Selected Approach |
|---|---|
| Application Architecture | Client-Server |
| Repository Structure | Monorepo |
| Frontend | Next.js + TypeScript |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas |
| Database Driver | MongoDB Native Driver |
| Authentication | BetterAuth |
| OAuth | Google |
| Authorization | Role-Based Access Control |
| Payment | Stripe |
| AI | Google Gemini |
| Image Hosting | ImgBB |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| API Style | REST |

---

## 15. Acceptance Criteria

The architecture is considered ready for implementation when:

- Frontend and backend responsibilities are clearly separated.
- All selected technologies have defined responsibilities.
- Authentication and authorization flows are documented.
- Database responsibilities are identified.
- Payment verification is backend-controlled.
- AI requests are processed securely through the backend.
- Image upload responsibilities are defined.
- Deployment architecture is documented.
- The monorepo structure is established.
- Critical booking and security requirements are accounted for.

---

## 16. Related Documentation

- `01-requirement-analysis.md`
- `02-user-roles-permissions.md`
- `03-system-architecture.md`
- `04-database-design.md` — Next document

---

**Document Status:** Draft — Phase 1: Requirement Analysis  
**Project:** PatientCare  
**Version:** 1.0