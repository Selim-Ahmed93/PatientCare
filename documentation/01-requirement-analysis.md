# PatientCare
## Requirement Analysis Document

**Project Type:** Full-Stack Healthcare Appointment & Telehealth Platform  
**Project Status:** Planning  
**Based On:** Programming Hero Assignment-10 (CAT-0001)  
**Document Version:** 1.0

---

# 1. Project Overview

PatientCare is a full-stack, role-based healthcare appointment booking and telehealth management platform.

The platform connects patients with verified medical specialists, doctors, private clinics, and diagnostic centers.

Patients can search for doctors, explore medical departments, check available consultation slots, book appointments, complete online payments, and receive AI-assisted healthcare guidance.

Doctors can manage their professional profiles, schedules, patient appointments, prescriptions, and earnings.

Administrators manage doctor verification, users, appointments, departments, transactions, and platform analytics.

The application will provide three role-based workspaces:

- Admin
- Operator (Doctor/Clinic)
- User (Patient)

# 2. Project Objectives

The primary objectives are:

1. Make specialist healthcare services easier to access.
2. Allow patients to discover verified medical specialists.
3. Provide reliable appointment scheduling and booking.
4. Prevent appointment slot conflicts and double bookings.
5. Provide secure online payment processing.
6. Allow doctors to manage schedules and patient appointments.
7. Provide administrators with centralized platform management.
8. Integrate an AI-powered health assistant for initial guidance.
9. Maintain secure authentication and role-based authorization.
10. Provide a responsive and user-friendly interface.

# 3. User Roles

## 3.1 Patient (User)

Patients can:

- Register and log in.
- Browse medical specialists.
- Search doctors by name, department, location, and consultation fee.
- View doctor profiles and verification status.
- Explore available consultation slots.
- Book appointments.
- Select Online or In-Person consultation.
- Complete payments through Stripe.
- View upcoming and completed appointments.
- Cancel eligible pending appointments.
- View payment history.
- Download payment receipts.
- Manage personal profiles.
- Use the AI Health Assistant.

## 3.2 Doctor / Operator

Doctors can:

- Register as a Doctor/Operator.
- Create and update professional profiles.
- Submit medical licenses and certificates.
- Manage professional information.
- Create consultation schedules.
- Create, update, and remove available slots.
- Set consultation fees.
- Select Online or In-Person consultation modes.
- View upcoming appointments.
- Manage patient queues.
- Access relevant patient medical history and symptom logs.
- Mark patient attendance.
- Update appointment progress.
- Create and issue digital prescriptions.
- Create consultation notes.
- View appointment and revenue analytics.

Doctor accounts require administrator verification before appearing as verified specialists.

## 3.3 Administrator

Administrators can:

- View platform statistics.
- Manage users and their roles.
- Review doctor applications.
- Inspect submitted medical licenses and certificates.
- Approve or reject doctor applications.
- Manage doctor verification status.
- Suspend and reactivate doctor accounts.
- Manage departments and categories.
- View and manage platform appointments.
- Monitor payment transactions.
- View total platform revenue.
- View total users and active appointments.
- View top medical specialties.

# 4. Authentication Requirements

Authentication will use BetterAuth with MongoDB integration.

Required features:

- Email and password registration.
- Email and password login.
- Google OAuth login.
- Session management.
- Secure logout.
- Role-based authorization.
- Protected routes.
- Server-side authentication verification.

Registration fields:

- Name
- Email
- Password
- Role (Patient or Doctor/Operator)
- Profile Image URL

Password validation:

- Minimum 6 characters.
- At least one uppercase letter.
- At least one lowercase letter.

Admin accounts must be provisioned securely. Public registration must not allow users to assign themselves the Admin role.

# 5. Public Website Requirements

## 5.1 Navbar

The navbar will contain:

- PatientCare logo.
- Home.
- Find Specialists.
- Clinics & Departments.
- How It Works.
- AI Health Assistant.

Unauthenticated users:

- Login button.
- Register button.

Authenticated users:

- User avatar.
- User name.
- Role badge.
- Role-specific dashboard link.
- My Appointments or Schedule Queue.
- Profile Settings.
- Logout.

## 5.2 Home Page

Required sections:

1. Hero Section with specialist search.
2. Featured Medical Specialists.
3. Browse by Department.
4. How PatientCare Works.
5. Trust Metrics.
6. Patient Testimonials.

Featured specialists must be retrieved dynamically from MongoDB.

## 5.3 All Doctors Page

The doctor directory must support:

- Doctor search.
- Department filtering.
- Minimum consultation fee.
- Maximum consultation fee.
- Location filtering.
- Doctor profile navigation.
- Appointment booking navigation.

Search and filtering must be implemented on the backend.

## 5.4 About Us Page

Must contain:

- Platform vision.
- Mission.
- Healthcare advisory team.
- Partner medical centers.
- Core clinical standards.

## 5.5 Contact Page

Must contain:

- Name.
- Email.
- Subject.
- Message.
- Support hotline.
- Emergency helpline information.
- Interactive map.
- Support ticket submission.

## 5.6 Profile Page

Users must be able to update:

- Name.
- Bio.
- Phone number.
- Profile image.

Profile image upload will use ImgBB API integration.

# 6. Patient Dashboard

Route:

`/dashboard/patient`

Required modules:

## My Appointments

Display:

- Upcoming appointments.
- Completed appointments.
- Appointment details.
- Appointment status.

Appointment statuses:

- Pending
- Confirmed
- Completed
- Cancelled

## Payment History

Display:

- Transaction ID.
- Booking reference.
- Payment amount.
- Payment status.
- Transaction timestamp.

Patients must be able to download payment receipts.

## Appointment Cancellation

Patients can cancel eligible pending appointments.

Cancellation must update the backend and database.

# 7. Doctor / Operator Dashboard

Route:

`/dashboard/operator`

## 7.1 Schedule Management

Doctors can create, edit, and remove consultation slots.

Required fields:

- Date.
- Start time.
- End time.
- Consultation fee.
- Consultation mode.

Consultation modes:

- Online
- In-Person

Doctor identity and clinic affiliation must be derived and validated using the authenticated session and trusted backend data.

The backend must prevent overlapping consultation slots.

## 7.2 Patient Queue

Doctors can:

- View scheduled patients.
- Access relevant patient medical history.
- View symptom logs.
- Mark attendance.
- Update appointment progress.
- Create digital prescriptions.
- Issue consultation notes.
- Provide downloadable consultation notes.

Appointment progress:

Pending → In-Progress → Completed

Only authorized doctors can manage their own appointments.

## 7.3 Analytics & Earnings

Display:

- Total appointments.
- Total revenue generated.
- Monthly appointment volume.
- Average patient ratings.

MongoDB Aggregation Pipeline must be used.

# 8. Administrator Dashboard

Route:

`/dashboard/admin`

## 8.1 Doctor Verification

Administrators can:

- Review pending doctor applications.
- Inspect medical licenses.
- Inspect certificates.
- Approve applications.
- Reject applications.
- Manage verification badges.
- Suspend doctor accounts.
- Reactivate doctor accounts.

## 8.2 Global Analytics

Display:

- Total platform revenue.
- Total registered users.
- Active appointments.
- Top specialties.

## 8.3 Transaction Audit

Administrators can review all platform payment transactions.

# 9. Payment Integration

Payment provider:

**Stripe Payment API**

Required functionality:

- Stripe configuration.
- Secure checkout session creation.
- Payment verification.
- Successful payment handling.
- Failed payment handling.
- Cancelled payment handling.
- Transaction record storage.
- Appointment payment status updates.

Required callback handling:

- Success
- Fail
- Cancel

MongoDB payment records must include:

- Transaction ID.
- Booking reference.
- Payment amount.
- Payment status.
- Timestamp.

Payment confirmation must be based on verified Stripe payment information, not merely a frontend redirect.

Webhook verification and idempotent payment processing must be implemented.

# 10. AI Health Assistant

AI Provider:

**Google Gemini API**

The AI assistant will provide an interactive chat interface.

Required functionality:

- Accept healthcare-related questions.
- Provide initial health guidance.
- Suggest relevant medical departments.
- Recommend appropriate specialists available on PatientCare.
- Display medical safety disclaimers.

AI recommendations must not replace professional medical diagnosis or treatment.

The AI API key must remain on the backend and must never be exposed to the frontend.

# 11. Mandatory Technical Challenges

## Challenge 1: MongoDB Aggregation Pipeline

Required endpoint:

`GET /api/analytics/operator`

Must calculate:

- Total revenue.
- Monthly appointment volume.
- Average patient ratings.

Required MongoDB operators:

- `$match`
- `$group`
- `$project`

## Challenge 2: Slot Collision & Double Booking Prevention

Before confirming an appointment, the backend must verify:

- Doctor ID.
- Appointment date.
- Requested time slot.
- Existing confirmed bookings.

Overlapping bookings must be rejected.

Concurrent booking requests must not result in duplicate confirmed appointments.

## Challenge 3: Role-Based Token Middleware

Secure the following API groups:

- `/api/appointments`
- `/api/slots`
- `/api/admin/*`

Validate authenticated identity and authorization.

Return appropriate HTTP responses:

- 401 Unauthorized.
- 403 Forbidden.

BetterAuth session validation and role-based middleware will be used consistently with the selected authentication architecture.

## Challenge 4: Compound Query, Pagination & Filtering

Implement server-side doctor search with:

- Department.
- Minimum consultation fee.
- Maximum consultation fee.
- Location.
- Sorting.
- Pagination.

Required MongoDB pagination methods:

- `.skip()`
- `.limit()`

# 12. Non-Functional Requirements

## Security

- Secure authentication.
- Role-based authorization.
- Environment variable protection.
- Server-side input validation.
- Secure payment verification.
- Protected API endpoints.
- Proper error handling.

## Performance

- Server-side pagination.
- Efficient MongoDB queries.
- Appropriate database indexes.
- Optimized frontend rendering.
- Efficient API communication.

## User Experience

- Responsive design.
- Consistent visual hierarchy.
- Clear typography.
- Appropriate color contrast.
- Consistent card layouts.
- Toast notifications.
- No browser alert(), confirm(), or prompt() calls.

## Reliability

- Prevent double booking.
- Preserve authentication on private route refresh.
- Handle payment failures safely.
- Handle API errors consistently.
- Avoid unauthorized data access.

# 13. Environment & Deployment Requirements

Frontend:

- Vercel.

Backend:

- Render.

Database:

- MongoDB Atlas.

Required environment configuration:

- MongoDB connection string.
- BetterAuth secrets and URLs.
- Stripe API credentials.
- Gemini API key.
- ImgBB API key.
- Frontend and backend origin configuration.

Production deployment must be tested for:

- CORS issues.
- Route reload errors.
- Authentication persistence.
- API failures.
- Payment callback failures.
- Database connectivity.

# 14. GitHub Requirements

Minimum meaningful commits:

- Client-side: 20.
- Server-side: 12.

Both applications will be maintained in a single GitHub repository.

Repository:

`PatientCare`

Repository structure:

- Backend/
- Frontend/
- documentation/

Git operations will be performed manually by the project owner.

# 15. Explicitly Excluded Features

The following assignment features are optional and will not be implemented during mandatory development:

- Dark/Light Theme Toggle.
- Downloadable PDF Consultation Invoice.
- Saved Specialists / Wishlist.

These features may be reconsidered after all mandatory requirements are completed and tested.

# 16. Project Acceptance Criteria

The project will be considered functionally complete when:

1. Patients can register and authenticate.
2. Doctors can register and submit verification information.
3. Admins can verify and manage doctors.
4. Patients can search and filter specialists.
5. Doctors can manage consultation schedules.
6. Patients can book available appointments.
7. Double booking is prevented.
8. Stripe payments are securely verified.
9. Appointment statuses update correctly.
10. Patients can view appointment and payment history.
11. Doctors can manage patient queues.
12. Doctors can issue digital prescriptions and consultation notes.
13. Admins can manage users, departments, appointments, and transactions.
14. Required MongoDB aggregation analytics work.
15. AI Health Assistant works through the backend.
16. Role-based access control works correctly.
17. Frontend and backend are integrated.
18. Production deployment works correctly.
19. All mandatory assignment requirements are tested.
20. Required GitHub commits and README documentation are completed.

---

**Document Status:** Initial Requirement Analysis  
**Next Document:** `02-user-roles-permissions.md`