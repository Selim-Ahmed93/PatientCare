# PatientCare — API Design

## 1. Overview

PatientCare uses a RESTful API architecture.

The backend is built with Node.js and Express.js. It communicates with the Next.js frontend and manages authentication, authorization, database operations, appointment booking, payments, and external service integrations.

### API Configuration

| Property | Value |
|---|---|
| API Style | REST |
| Backend | Node.js + Express.js |
| Framework | Express.js |
| Database | MongoDB Atlas |
| Authentication | BetterAuth |
| Data Format | JSON |
| API Version | v1 |
| Base Path | `/api/v1` |
| Production Protocol | HTTPS |

### Base URL

Development:

```text
http://localhost:5000/api/v1
```

Production:

```text
https://YOUR_BACKEND_DOMAIN/api/v1
```

The actual production domain will be configured during deployment.

---

## 2. API Design Principles

- Use RESTful resource-based endpoints.
- Use appropriate HTTP methods.
- Return consistent JSON responses.
- Validate all incoming request data.
- Authenticate protected requests.
- Enforce role-based authorization.
- Verify resource ownership.
- Never trust frontend-supplied user roles.
- Use pagination for large datasets.
- Keep sensitive information private.
- Handle errors consistently.
- Use transactions or atomic operations for critical booking workflows.
- Keep external API secrets on the backend.

---

## 3. HTTP Methods

| Method | Purpose |
|---|---|
| `GET` | Retrieve resources |
| `POST` | Create resources or execute an action |
| `PATCH` | Partially update resources |
| `PUT` | Replace a resource |
| `DELETE` | Delete or deactivate a resource |

---

## 4. Authentication APIs

BetterAuth will handle authentication endpoints and session management.

These routes are managed by BetterAuth rather than duplicated as custom Express authentication endpoints.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET/POST | `/api/auth/*` | Public / Session-based | BetterAuth authentication handler |
| GET | `/api/auth/get-session` | Session | Retrieve current session |

Supported authentication:

- Email and password registration.
- Email and password login.
- Google OAuth.
- Session validation.
- Logout.
- Session expiration.

### Authentication Rules

- BetterAuth owns the authentication lifecycle.
- Backend protected routes must validate the BetterAuth session.
- The backend must derive the user identity from the trusted session.
- Public registration must not permit ADMIN role selection.
- User roles must not be accepted as trusted frontend input.

---

## 5. User and Profile APIs

Base path: `/api/v1/users`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/me` | Authenticated | Get current user |
| PATCH | `/me` | Authenticated | Update current user's editable information |
| GET | `/:userId` | Admin | Get user details |
| GET | `/` | Admin | List users |
| PATCH | `/:userId/role` | Admin | Change user role |
| PATCH | `/:userId/status` | Admin | Suspend or reactivate account |

### Profile APIs

Base path: `/api/v1/profiles`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/me` | Authenticated | Get own profile |
| PATCH | `/me` | Authenticated | Update own profile |
| POST | `/me/avatar` | Authenticated | Upload profile image |

### Rules

- Users can update only their own profile.
- Admin role changes require server-side authorization.
- Users cannot modify their own role through profile updates.
- Image uploads must be validated.
- Profile responses must not expose private authentication fields.

---

## 6. Department APIs

Base path: `/api/v1/departments`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/` | Public | List active departments |
| GET | `/:departmentId` | Public | Get department details |
| POST | `/` | Admin | Create department |
| PATCH | `/:departmentId` | Admin | Update department |
| DELETE | `/:departmentId` | Admin | Deactivate department |

### Rules

- Public users can view active departments.
- Only admins can manage departments.
- Departments referenced by doctors should be deactivated rather than permanently deleted.

---

## 7. Doctor APIs

Base path: `/api/v1/doctors`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/` | Public | List and search doctors |
| GET | `/:doctorId` | Public | Get doctor details |
| GET | `/me` | Operator | Get own doctor profile |
| POST | `/me` | Operator | Create doctor profile |
| PATCH | `/me` | Operator | Update own professional profile |
| POST | `/me/verification-documents` | Operator | Submit verification documents |
| GET | `/me/verification-status` | Operator | View verification status |

### Doctor Search Query Parameters

Example:

```text
GET /api/v1/doctors?department=cardiology&minFee=500&maxFee=2000&city=Dhaka&page=1&limit=10&sort=fee_asc
```

Supported parameters:

| Parameter | Description |
|---|---|
| `search` | Search doctor name or specialization |
| `department` | Filter by department |
| `minFee` | Minimum consultation fee |
| `maxFee` | Maximum consultation fee |
| `city` | Filter by city |
| `mode` | Filter by consultation mode |
| `page` | Page number |
| `limit` | Results per page |
| `sort` | Sorting option |

Supported sorting:

- `fee_asc`
- `fee_desc`
- `rating_desc`
- `experience_desc`

### Search Rules

- Only approved and active doctors should appear in public verified-doctor listings.
- Validate query parameters.
- Use server-side filtering.
- Use MongoDB `.skip()` and `.limit()` for pagination.
- Avoid loading the entire doctor collection into memory.

---

## 8. Doctor Verification APIs

Base path: `/api/v1/admin/doctors`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/pending` | Admin | List pending verification requests |
| GET | `/:doctorId` | Admin | View verification details |
| PATCH | `/:doctorId/approve` | Admin | Approve doctor |
| PATCH | `/:doctorId/reject` | Admin | Reject doctor |
| PATCH | `/:doctorId/suspend` | Admin | Suspend doctor |
| PATCH | `/:doctorId/reactivate` | Admin | Reactivate doctor |

### Rules

- Only admins can perform verification actions.
- Operators cannot approve their own applications.
- Verification status and account status must be handled independently.
- Important administrative actions should be recorded in audit logs.

---

## 9. Consultation Slot APIs

Base path: `/api/v1/slots`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/available` | Public | Find available slots |
| GET | `/doctor/:doctorId` | Public | Get available slots for a doctor |
| GET | `/me` | Operator | Get own slots |
| POST | `/` | Operator | Create consultation slot |
| PATCH | `/:slotId` | Operator | Update own eligible slot |
| DELETE | `/:slotId` | Operator | Cancel own eligible slot |

### Slot Query Parameters

```text
GET /api/v1/slots/available?doctorId=DOCTOR_ID&date=2026-12-20
```

Possible filters:

- `doctorId`
- `departmentId`
- `date`
- `consultationMode`

### Rules

- Operators can manage only their own slots.
- Doctor identity must come from the authenticated session.
- Validate start and end times.
- Prevent overlapping slots.
- Booked slots cannot be freely edited or deleted.
- Only available slots can be acquired for a new booking.

---

## 10. Appointment APIs

Base path: `/api/v1/appointments`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/` | Patient | Initiate appointment booking |
| GET | `/my` | Patient | Get own appointments |
| GET | `/:appointmentId` | Owner / Assigned Operator / Admin | Get appointment details |
| PATCH | `/:appointmentId/cancel` | Patient / Authorized Admin | Cancel eligible appointment |
| GET | `/operator/my` | Operator | Get own patient appointments |
| PATCH | `/:appointmentId/status` | Assigned Operator | Update consultation status |
| GET | `/admin/all` | Admin | View all appointments |

### Appointment Booking Flow

1. Patient selects a doctor.
2. Patient selects an available slot.
3. Patient submits booking information.
4. Backend validates the patient, doctor, and slot.
5. Backend atomically acquires the slot.
6. Backend creates the booking and payment initiation records.
7. Backend initiates Stripe Checkout.
8. Stripe processes payment.
9. Backend verifies payment through a trusted Stripe event.
10. Appointment becomes `CONFIRMED` after successful verification.

### Appointment Status

- `PENDING`
- `CONFIRMED`
- `IN_PROGRESS`
- `COMPLETED`
- `CANCELLED`

### Important Rules

- Patients can access only their own appointments.
- Operators can access only appointments assigned to them.
- Operators can update only their assigned consultations.
- Patients can cancel only eligible appointments.
- A slot must never be assigned to multiple confirmed appointments.
- Payment verification must be performed server-side.

---

## 11. Payment APIs

Base path: `/api/v1/payments`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/checkout-session` | Patient | Create Stripe Checkout Session |
| GET | `/my` | Patient | Get own payment history |
| GET | `/:paymentId` | Owner / Admin | Get payment details |
| POST | `/webhook` | Stripe signature verification | Receive Stripe events |
| POST | `/:paymentId/refund` | Admin | Initiate an authorized refund |

### Payment Rules

- Validate appointment ownership.
- Calculate the expected payment amount on the backend.
- Never accept the final payment amount as trusted frontend input.
- Verify Stripe webhook signatures.
- Process webhook events idempotently.
- Store Stripe transaction references.
- Do not mark an appointment as paid based only on a frontend redirect.
- Prevent duplicate payment processing.

### Webhook Security

The Stripe webhook endpoint must:

- Use the raw request body required for signature verification.
- Verify the Stripe signature.
- Reject invalid webhook requests.
- Handle repeated events safely.
- Update database records through trusted backend logic.

---

## 12. Prescription APIs

Base path: `/api/v1/prescriptions`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/` | Assigned Operator | Create prescription |
| GET | `/appointment/:appointmentId` | Patient Owner / Assigned Operator | Get prescription |
| GET | `/my` | Patient | Get own prescriptions |
| PATCH | `/:prescriptionId` | Assigned Operator | Update eligible prescription |

### Rules

- Prescriptions must be linked to an appointment.
- Only the assigned operator can issue prescriptions.
- Patients can view only their own prescriptions.
- All prescription data must be validated.
- Prescription changes should be auditable.

---

## 13. Consultation Notes APIs

Base path: `/api/v1/consultation-notes`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/` | Assigned Operator | Create consultation note |
| GET | `/appointment/:appointmentId` | Patient Owner / Assigned Operator | Get consultation notes |
| GET | `/my` | Patient | Get own consultation notes |
| PATCH | `/:noteId` | Assigned Operator | Update eligible note |

### Rules

- Notes must belong to an authorized appointment.
- Only the assigned operator can create or update notes.
- Patients can access notes belonging to their consultations.
- Private medical information must not be exposed publicly.

---

## 14. Rating APIs

Base path: `/api/v1/ratings`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/` | Eligible Patient | Submit doctor rating |
| GET | `/doctor/:doctorId` | Public | Get public doctor ratings |
| GET | `/my` | Patient | Get own ratings |

### Rules

- Only eligible patients can submit ratings.
- Ratings must be linked to completed appointments.
- A patient can submit only one rating per appointment.
- Rating values must be validated.
- Doctor average ratings must be calculated or maintained by trusted backend logic.

---

## 15. Operator Analytics API

Base path: `/api/v1/analytics`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/operator` | Operator | Get own analytics |
| GET | `/admin` | Admin | Get platform-wide analytics |

### Operator Analytics Response Data

- Total appointments.
- Completed appointments.
- Pending appointments.
- Monthly appointment volume.
- Total revenue.
- Monthly revenue.
- Average patient rating.

### Technical Requirement

The operator analytics endpoint must use MongoDB aggregation.

Required aggregation operators:

- `$match`
- `$group`
- `$project`

The aggregation must restrict records to the authenticated operator.

Never trust a doctor ID supplied by the frontend to determine the analytics owner.

---

## 16. Admin APIs

Base path: `/api/v1/admin`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/stats` | Admin | Platform overview |
| GET | `/users` | Admin | Manage users |
| GET | `/appointments` | Admin | View all appointments |
| GET | `/payments` | Admin | View all transactions |
| GET | `/doctors/pending` | Admin | Pending doctor applications |
| GET | `/audit-logs` | Admin | Review administrative activity |

Role, verification, department, suspension, and reactivation operations use the corresponding endpoints defined in their respective sections.

---

## 17. Support APIs

Base path: `/api/v1/support`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/tickets` | Public / Authenticated | Submit support request |
| GET | `/tickets/my` | Authenticated | View own tickets |
| GET | `/admin/tickets` | Admin | View all support tickets |
| PATCH | `/admin/tickets/:ticketId` | Admin | Update ticket status |

### Rules

- Validate contact information and message content.
- Apply rate limiting to public submissions.
- Users can access only their own tickets.
- Admins can manage platform support requests.

---

## 18. AI Assistant APIs

Base path: `/api/v1/ai`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/chat` | Authenticated | Send a message to the AI assistant |
| GET | `/recommendations` | Public / Authenticated | Get relevant doctor recommendations |

### AI Responsibilities

- Answer general healthcare questions.
- Suggest relevant medical departments.
- Recommend available platform specialists.
- Help users understand the appointment process.

### Rules

- Gemini API requests must be handled by the backend.
- Never expose the Gemini API key to the frontend.
- AI responses must not be treated as professional medical diagnosis.
- Emergency situations must be directed toward immediate professional medical care.
- Doctor recommendations should use actual platform doctor and slot data.

---

## 19. API Response Structure

All custom API endpoints should follow a consistent JSON response structure.

### Success Response

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {}
}
```

### Paginated Response

```json
{
  "success": true,
  "message": "Doctors retrieved successfully",
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Something went wrong",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": []
  }
}
```

Avoid exposing internal stack traces, database credentials, tokens, or sensitive information in production responses.

BetterAuth-managed authentication responses may follow BetterAuth's own response contract.

---

## 20. HTTP Status Codes

| Status | Meaning |
|---|---|
| `200` | Request successful |
| `201` | Resource created |
| `204` | Successful request with no response body |
| `400` | Invalid request |
| `401` | Authentication required |
| `403` | Permission denied |
| `404` | Resource not found |
| `409` | Resource conflict |
| `422` | Validation or business-rule failure |
| `429` | Too many requests |
| `500` | Internal server error |
| `502` | External service failure |

---

## 21. API Security Requirements

- Validate BetterAuth sessions on protected endpoints.
- Enforce role-based authorization.
- Verify resource ownership.
- Validate and sanitize request input.
- Use rate limiting where appropriate.
- Restrict CORS to trusted frontend origins.
- Use HTTPS in production.
- Verify Stripe webhook signatures.
- Keep API secrets in environment variables.
- Avoid returning sensitive medical data unnecessarily.
- Prevent mass assignment of protected fields.
- Use idempotency for critical payment and booking operations.
- Apply consistent error handling.

---

## 22. Pagination and Filtering Standards

List endpoints should support pagination where appropriate.

Recommended query parameters:

```text
?page=1&limit=10
```

Search endpoints may support additional filters.

Rules:

- Default page: `1`
- Default limit: `10`
- Maximum limit: `100`
- Validate numeric query parameters.
- Use server-side filtering and sorting.
- Return pagination metadata.

---

## 23. API Versioning

All custom REST API routes will use:

```text
/api/v1
```

This allows future API changes without breaking existing clients.

BetterAuth authentication routes remain under their configured authentication base path and do not need to be duplicated under `/api/v1`.

---

## 24. Acceptance Criteria

The API design is ready for implementation when:

- All major resources have defined endpoints.
- HTTP methods are appropriate.
- Public and protected endpoints are distinguished.
- Role permissions are defined.
- Resource ownership rules are documented.
- Doctor search supports compound filtering and pagination.
- Appointment booking supports atomic slot reservation.
- Stripe payment verification is backend-controlled.
- Operator analytics uses MongoDB aggregation.
- AI requests are processed through the backend.
- Error responses follow a consistent structure.
- Sensitive data is protected.
- BetterAuth routes are not unnecessarily duplicated.

---

## 25. Related Documentation

- `01-requirement-analysis.md`
- `02-user-roles-permissions.md`
- `03-system-architecture.md`
- `04-database-design.md`
- `05-api-design.md`
- `06-authentication-security.md` — Next document

---

**Document Status:** Draft — Phase 1: Requirement Analysis  
**Project:** PatientCare  
**API Version:** v1  
**Version:** 1.0