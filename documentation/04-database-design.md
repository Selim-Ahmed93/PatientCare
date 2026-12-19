# PatientCare — Database Design

## 1. Overview

PatientCare uses MongoDB Atlas as its primary database.

The database design supports:

- User authentication and role management.
- Patient and doctor profiles.
- Doctor verification.
- Medical departments.
- Consultation availability and scheduling.
- Appointment booking.
- Stripe payment transactions.
- Digital prescriptions.
- Consultation notes.
- Patient feedback and doctor ratings.
- Operator analytics.
- Support requests.

The database will use MongoDB collections with references between related documents.

**Database:** MongoDB Atlas  
**Database Driver:** MongoDB Native Driver

The design prioritizes data consistency, secure access, efficient queries, and reliable appointment booking.

---

## 2. Database Naming

**Database name:** `patientcare`

Proposed collections:

| Collection | Responsibility |
|---|---|
| `user` | BetterAuth user accounts |
| `session` | BetterAuth sessions |
| `account` | BetterAuth authentication accounts |
| `verification` | BetterAuth verification records |
| `profiles` | Patient and operator profile information |
| `doctors` | Professional doctor information |
| `departments` | Medical departments |
| `slots` | Consultation availability |
| `appointments` | Patient appointment records |
| `payments` | Stripe payment transactions |
| `prescriptions` | Digital prescriptions |
| `consultationNotes` | Consultation notes |
| `ratings` | Patient feedback and doctor ratings |
| `supportTickets` | Contact and support requests |
| `auditLogs` | Important administrative activity |

**BetterAuth note:** The authentication collections and their actual model names must follow the configured BetterAuth MongoDB adapter. The names above describe the intended logical structure and must be confirmed during implementation.

---

## 3. User and Authentication Data

### 3.1 BetterAuth User Collection

BetterAuth manages the authentication identity.

Proposed logical user fields:

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId / adapter-supported ID | User identifier |
| `name` | String | Full name |
| `email` | String | Unique email address |
| `emailVerified` | Boolean | Email verification status |
| `image` | String / Null | Profile image URL |
| `role` | String | `USER`, `OPERATOR`, or `ADMIN` |
| `status` | String | `ACTIVE` or `SUSPENDED` |
| `createdAt` | Date | Account creation time |
| `updatedAt` | Date | Last update time |

### Important Rules

- BetterAuth owns authentication-related fields.
- Application-specific fields must be configured through BetterAuth's supported additional-field mechanism.
- Password hashes and authentication secrets must be handled by BetterAuth.
- Public registration must never allow users to select the `ADMIN` role.
- Role changes must be performed through authorized backend operations.
- User identity and role must come from trusted server-side data.

### 3.2 BetterAuth Session Collection

Stores authenticated session information.

Logical fields:

| Field | Type | Description |
|---|---|---|
| `_id` | Adapter-supported ID | Session identifier |
| `userId` | User ID | Associated user |
| `token` | String | Session token |
| `expiresAt` | Date | Session expiration |
| `createdAt` | Date | Creation time |
| `updatedAt` | Date | Last update |

Actual fields must follow BetterAuth's configured schema.

### 3.3 BetterAuth Account Collection

Stores linked authentication provider information.

Examples:

- Email/password account.
- Google OAuth account.

BetterAuth will manage provider account linking and credentials.

### 3.4 BetterAuth Verification Collection

Stores supported verification records, such as email verification or other configured verification flows.

---

## 4. Profiles Collection

**Collection:** `profiles`

Stores application profile information separately from authentication identity.

### Proposed Schema

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | Profile ID |
| `userId` | User ID | Reference to authenticated user |
| `phone` | String | Contact number |
| `avatarUrl` | String | Hosted profile image URL |
| `bio` | String | Personal or professional biography |
| `address` | Object | Address information |
| `createdAt` | Date | Creation time |
| `updatedAt` | Date | Last update |

### Address Object

```javascript
{
  street: String,
  city: String,
  state: String,
  country: String,
  postalCode: String
}
```

### Rules

- Each user should have one profile.
- `userId` must be unique.
- Users can update only their own profile.
- Image files are hosted through ImgBB.
- MongoDB stores the hosted image URL, not the image binary.

---

## 5. Doctors Collection

**Collection:** `doctors`

Stores professional information about doctors and clinic providers.

### Proposed Schema

```javascript
{
  _id: ObjectId,

  userId: ObjectId,

  professionalTitle: String,
  specialization: String,
  departmentId: ObjectId,

  qualifications: [String],
  experienceYears: Number,

  licenseNumber: String,

  verificationDocuments: [
    {
      documentType: String,
      documentUrl: String,
      uploadedAt: Date
    }
  ],

  clinicName: String,

  consultationFee: Number,

  consultationModes: [
    "ONLINE",
    "IN_PERSON"
  ],

  location: {
    city: String,
    state: String,
    country: String
  },

  verificationStatus: "PENDING",
  accountStatus: "ACTIVE",

  isVerified: Boolean,

  averageRating: Number,
  totalRatings: Number,

  createdAt: Date,
  updatedAt: Date
}
```

### Verification Status

- `PENDING`
- `APPROVED`
- `REJECTED`

### Account Status

- `ACTIVE`
- `SUSPENDED`

### Rules

- Each operator should have one doctor profile.
- `userId` must reference an authenticated operator.
- Only admins can approve or reject verification requests.
- Only approved and active doctors should appear as verified specialists.
- Suspended doctors must not create new consultation slots.
- Doctor identity must be derived from the authenticated session.

**Important:** `averageRating` and `totalRatings` are derived values maintained from rating records. They must not be treated as unrestricted user-editable fields.

---

## 6. Departments Collection

**Collection:** `departments`

Stores available medical departments and specialties.

### Proposed Schema

```javascript
{
  _id: ObjectId,

  name: String,
  slug: String,
  description: String,
  icon: String,

  isActive: Boolean,

  createdAt: Date,
  updatedAt: Date
}
```

### Initial Departments

1. Cardiology
2. Neurology
3. Pediatrics
4. Dermatology
5. Orthopedics
6. General Medicine

### Rules

- Only admins can create, update, or deactivate departments.
- Department slugs must be unique.
- Doctors reference departments through `departmentId`.
- Departments referenced by existing doctors should be deactivated rather than permanently deleted.

---

## 7. Slots Collection

**Collection:** `slots`

Stores consultation availability created by operators.

### Proposed Schema

```javascript
{
  _id: ObjectId,

  doctorId: ObjectId,

  date: Date,

  startAt: Date,
  endAt: Date,

  consultationFee: Number,

  consultationMode: "ONLINE" | "IN_PERSON",

  status: "AVAILABLE" | "HELD" | "BOOKED" | "CANCELLED",

  holdExpiresAt: Date,

  createdAt: Date,
  updatedAt: Date
}
```

### Slot Status

| Status | Meaning |
|---|---|
| `AVAILABLE` | Slot is available for booking |
| `HELD` | Temporarily reserved during checkout |
| `BOOKED` | Successfully booked and confirmed |
| `CANCELLED` | Slot is no longer available |

### Rules

- Only operators can create their own slots.
- `doctorId` must come from the authenticated operator.
- `startAt` must be earlier than `endAt`.
- Consultation fees must be valid non-negative amounts.
- Overlapping slots for the same doctor must be prevented.
- A booked slot must not be booked again.
- Temporary holds must expire according to the configured booking policy.

### Important

A unique index on doctor and start/end timestamps prevents exact duplicate slot records, but it does not prevent every possible overlapping time range.

The backend must also perform overlap validation when creating or modifying slots.

---

## 8. Appointments Collection

**Collection:** `appointments`

Stores patient consultation bookings.

### Proposed Schema

```javascript
{
  _id: ObjectId,

  patientId: ObjectId,
  doctorId: ObjectId,
  slotId: ObjectId,

  appointmentDate: Date,

  consultationMode: "ONLINE" | "IN_PERSON",

  consultationFee: Number,

  symptoms: String,

  status:
    "PENDING" |
    "CONFIRMED" |
    "IN_PROGRESS" |
    "COMPLETED" |
    "CANCELLED",

  paymentStatus:
    "UNPAID" |
    "PAID" |
    "FAILED" |
    "REFUNDED",

  cancellationReason: String,

  createdAt: Date,
  updatedAt: Date
}
```

### Appointment Status

| Status | Meaning |
|---|---|
| `PENDING` | Booking initiated |
| `CONFIRMED` | Payment verified and appointment confirmed |
| `IN_PROGRESS` | Consultation started |
| `COMPLETED` | Consultation completed |
| `CANCELLED` | Appointment cancelled |

### Rules

- A patient can access only their own appointments.
- An operator can access appointments assigned to them.
- Admins can access platform-wide appointment records.
- Only eligible pending appointments can be cancelled by patients.
- Operators can update consultation progress for their assigned appointments.
- Payment confirmation must be verified by the backend.
- Appointment and slot status must remain consistent.

---

## 9. Payments Collection

**Collection:** `payments`

Stores Stripe payment transaction records.

### Proposed Schema

```javascript
{
  _id: ObjectId,

  appointmentId: ObjectId,
  patientId: ObjectId,

  provider: "STRIPE",

  stripeCheckoutSessionId: String,
  stripePaymentIntentId: String,

  amount: Number,
  currency: String,

  status:
    "PENDING" |
    "PAID" |
    "FAILED" |
    "REFUNDED",

  paidAt: Date,

  createdAt: Date,
  updatedAt: Date
}
```

### Rules

- Payment records must be created by the backend.
- The backend must validate the appointment and expected amount.
- Stripe webhooks must be verified before updating payment status.
- Stripe event processing must be idempotent.
- Duplicate webhook events must not create duplicate payment effects.
- A successful frontend redirect must not independently confirm payment.
- Transaction references must be stored for auditing.
- Admins can review all platform transactions.

---

## 10. Prescriptions Collection

**Collection:** `prescriptions`

Stores digital prescriptions created by operators.

### Proposed Schema

```javascript
{
  _id: ObjectId,

  appointmentId: ObjectId,
  patientId: ObjectId,
  doctorId: ObjectId,

  diagnosis: String,

  medications: [
    {
      name: String,
      dosage: String,
      frequency: String,
      duration: String,
      instructions: String
    }
  ],

  additionalInstructions: String,

  issuedAt: Date,

  createdAt: Date,
  updatedAt: Date
}
```

### Rules

- Only the assigned operator can create or issue a prescription.
- Patients can view only their own prescriptions.
- Admin access must follow authorized operational requirements.
- Prescription records must be linked to the relevant appointment.
- Prescription changes must be controlled and auditable.

---

## 11. Consultation Notes Collection

**Collection:** `consultationNotes`

Stores consultation summaries and notes.

### Proposed Schema

```javascript
{
  _id: ObjectId,

  appointmentId: ObjectId,
  patientId: ObjectId,
  doctorId: ObjectId,

  summary: String,

  symptoms: String,
  observations: String,
  recommendations: String,

  createdAt: Date,
  updatedAt: Date
}
```

### Rules

- Notes must be linked to an appointment.
- Only the assigned operator can create or update consultation notes.
- Patients can access notes belonging to their own consultations.
- Private medical information must never be exposed through public APIs.

---

## 12. Ratings Collection

**Collection:** `ratings`

Supports patient feedback and the operator analytics requirement for average patient ratings.

### Proposed Schema

```javascript
{
  _id: ObjectId,

  appointmentId: ObjectId,
  patientId: ObjectId,
  doctorId: ObjectId,

  rating: Number,
  feedback: String,

  createdAt: Date,
  updatedAt: Date
}
```

### Rules

- Only eligible patients can submit ratings.
- Ratings must be linked to completed appointments.
- Rating values must follow the configured validation range.
- A patient should not submit multiple ratings for the same appointment.
- Doctor average ratings should be calculated or maintained using trusted backend logic.

---

## 13. Support Tickets Collection

**Collection:** `supportTickets`

Stores contact form submissions and support requests.

### Proposed Schema

```javascript
{
  _id: ObjectId,

  userId: ObjectId,

  name: String,
  email: String,
  subject: String,
  message: String,

  status:
    "OPEN" |
    "IN_PROGRESS" |
    "RESOLVED" |
    "CLOSED",

  createdAt: Date,
  updatedAt: Date
}
```

### Rules

- Authenticated users may submit support requests.
- Public contact submissions may be supported if required by the contact-page implementation.
- Admins can review and update ticket status.
- Input validation and abuse protection are required.

---

## 14. Audit Logs Collection

**Collection:** `auditLogs`

Records important administrative actions.

### Proposed Schema

```javascript
{
  _id: ObjectId,

  actorId: ObjectId,

  action: String,

  resourceType: String,
  resourceId: ObjectId,

  previousValue: Object,
  newValue: Object,

  reason: String,

  createdAt: Date
}
```

### Example Actions

- Doctor verification approval.
- Doctor verification rejection.
- User role change.
- Doctor account suspension.
- Doctor account reactivation.
- Department changes.
- Important transaction-management actions.

### Rules

- Audit records must be created by trusted backend logic.
- Normal users must not modify audit records.
- Sensitive information should not be copied unnecessarily into audit logs.

---

## 15. Collection Relationships

The main logical relationships are:

```text
USER
 |
 +---- PROFILE
 |
 +---- DOCTOR PROFILE (Operator)
          |
          +---- DEPARTMENT
          |
          +---- SLOTS
          |
          +---- APPOINTMENTS
                    |
                    +---- PATIENT (USER)
                    |
                    +---- PAYMENT
                    |
                    +---- PRESCRIPTION
                    |
                    +---- CONSULTATION NOTES
                    |
                    +---- RATING
```

### Relationship Summary

| Parent | Child | Relationship |
|---|---|---|
| User | Profile | One-to-One |
| User | Doctor | One-to-One for operators |
| Department | Doctor | One-to-Many |
| Doctor | Slot | One-to-Many |
| Doctor | Appointment | One-to-Many |
| Patient | Appointment | One-to-Many |
| Slot | Appointment | One-to-One for a booked slot |
| Appointment | Payment | One-to-Many payment attempts, subject to payment lifecycle |
| Appointment | Prescription | One-to-One or controlled revisions |
| Appointment | Consultation Notes | One-to-One or controlled revisions |
| Appointment | Rating | One-to-One |
| User | Support Ticket | One-to-Many |

MongoDB references will use the appropriate identifier type supported by the configured BetterAuth adapter.

---

## 16. Important MongoDB Indexes

Indexes are required for efficient queries and data integrity.

### Users

- Unique index on normalized email.

### Profiles

- Unique index on `userId`.

### Doctors

- Unique index on `userId`.
- Index on `departmentId`.
- Index on `verificationStatus`.
- Index on `accountStatus`.
- Index on `location.city`.
- Index on `consultationFee`.

### Departments

- Unique index on `slug`.
- Index on `isActive`.

### Slots

- Index on `{ doctorId: 1, startAt: 1 }`.
- Index on `{ doctorId: 1, date: 1, status: 1 }`.
- Index on `status`.
- Unique index on exact slot identity, where appropriate.

### Appointments

- Index on `{ patientId: 1, createdAt: -1 }`.
- Index on `{ doctorId: 1, appointmentDate: 1 }`.
- Index on `{ status: 1 }`.
- Index on `{ paymentStatus: 1 }`.
- Unique index on `slotId` if the business rule permits only one appointment per slot.

### Payments

- Index on `appointmentId`.
- Index on `patientId`.
- Unique index on `stripeCheckoutSessionId` when present.
- Unique index on `stripePaymentIntentId` when present.

### Prescriptions

- Index on `appointmentId`.
- Index on `patientId`.
- Index on `doctorId`.

### Consultation Notes

- Index on `appointmentId`.
- Index on `patientId`.
- Index on `doctorId`.

### Ratings

- Unique compound index on `{ appointmentId: 1, patientId: 1 }`.
- Index on `doctorId`.

### Support Tickets

- Index on `{ status: 1, createdAt: -1 }`.
- Index on `userId`.

### Audit Logs

- Index on `{ actorId: 1, createdAt: -1 }`.
- Index on `{ resourceType: 1, resourceId: 1 }`.

**Important:** Optional fields and payment-attempt records require appropriate partial-index handling. Index definitions must be finalized against the actual document model and MongoDB deployment.

---

## 17. Double-Booking Prevention Strategy

Preventing double booking is one of the most important database requirements.

A simple availability check followed by an insert is not sufficient because two requests can attempt to book the same slot simultaneously.

### Required Strategy

1. Patient selects an available slot.
2. Backend validates the doctor, slot, patient, and expected fee.
3. Backend atomically changes the slot from `AVAILABLE` to `HELD`.
4. A temporary hold expiration is assigned.
5. Payment is initiated through Stripe.
6. Backend verifies successful payment.
7. Slot status changes to `BOOKED`.
8. Appointment status changes to `CONFIRMED`.
9. Failed or expired payment releases the hold according to the payment lifecycle.

### Database Consistency

Use atomic conditional updates and MongoDB transactions where supported and appropriate.

For example, a slot can be acquired only when its current status is `AVAILABLE`.

Conceptual operation:

```javascript
findOneAndUpdate(
  {
    _id: slotId,
    status: "AVAILABLE"
  },
  {
    $set: {
      status: "HELD",
      holdExpiresAt: expirationDate
    }
  }
)
```

Only one concurrent request should successfully acquire that slot.

The final implementation must also handle:

- Expired holds.
- Payment failures.
- Duplicate payment callbacks.
- Server errors during booking.
- Repeated client requests.
- Payment success arriving after a hold expires.

The complete booking and payment state machine will be defined in the payment workflow and backend implementation phases.

---

## 18. Data Validation Requirements

All database writes must be validated by backend logic.

Important validation rules:

- Valid email addresses.
- Valid role values.
- Valid department references.
- Valid doctor references.
- Valid slot date and time ranges.
- Non-negative consultation fees.
- Valid appointment status transitions.
- Valid payment status transitions.
- Valid Stripe transaction references.
- Valid rating values.
- Valid prescription fields.
- Valid support ticket data.

Frontend validation improves user experience but does not replace backend validation.

---

## 19. Data Security and Privacy

PatientCare stores sensitive healthcare-related information.

The following rules are mandatory:

- Enforce authentication and authorization before accessing private records.
- Apply patient and operator ownership checks.
- Never expose private medical information through public doctor APIs.
- Do not return password hashes or authentication secrets.
- Protect payment information and verify Stripe events.
- Keep API keys and database credentials in environment variables.
- Restrict administrative operations.
- Validate document upload inputs.
- Avoid unnecessary storage of sensitive personal information.
- Use HTTPS for production communication.
- Maintain appropriate access logs for sensitive administrative operations.

---

## 20. Database Configuration

Environment configuration will be managed separately.

Expected variable:

```env
MONGODB_URI=
```

The actual connection string must never be committed to GitHub.

Database connection management should:

- Reuse a managed MongoDB client connection.
- Handle connection failures.
- Avoid creating unnecessary connections per request.
- Use the configured database name.
- Create required indexes during controlled initialization or deployment.

---

## 21. Acceptance Criteria

The database design is ready for implementation when:

- Authentication collections are compatible with BetterAuth.
- Users and profiles are logically separated.
- Doctor verification data is modeled.
- Departments can be managed.
- Operators can manage consultation slots.
- Patients can book appointments.
- Payment records can be associated with appointments.
- Prescriptions and consultation notes are stored securely.
- Patient ratings support doctor analytics.
- Support requests can be managed.
- Important indexes are defined.
- Double-booking prevention is designed around atomic operations.
- Ownership and privacy rules are documented.
- Environment secrets are kept outside source control.

---

## 22. Related Documentation

- `01-requirement-analysis.md`
- `02-user-roles-permissions.md`
- `03-system-architecture.md`
- `04-database-design.md`
- `05-api-design.md` — Next document

---

**Document Status:** Draft — Phase 1: Requirement Analysis  
**Project:** PatientCare  
**Database:** MongoDB Atlas  
**Version:** 1.0