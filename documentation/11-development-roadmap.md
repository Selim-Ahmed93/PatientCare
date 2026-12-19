# 11. Development Roadmap

## 1. Project Overview

PatientCare development will follow a structured, phase-by-phase engineering workflow.

The goal is to complete all mandatory assignment requirements before implementing optional features.

### Project Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS v4 |
| UI Components | Shadcn UI, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Native Driver |
| Authentication | BetterAuth, Google OAuth |
| Payment | Stripe |
| AI Integration | Google Gemini API |
| Image Upload | ImgBB |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

---

## 2. Development Responsibilities

### ChatGPT Responsibilities

ChatGPT will handle:

- Requirement analysis.
- System architecture.
- Database design.
- API design.
- Backend implementation.
- Backend security.
- Authentication and authorization.
- Payment integration.
- Gemini integration.
- Backend testing guidance.
- Code review and debugging support.

Backend code will be delivered phase-by-phase with file paths, implementation instructions and required environment variables.

### OpenCode AI Agent Responsibilities

OpenCode will handle:

- Frontend implementation.
- UI component development.
- Page and dashboard development.
- API integration.
- Frontend authentication integration.
- Responsive design.
- Frontend validation.
- Frontend testing and bug fixing.

OpenCode must inspect the existing project before modifying files.

### User Responsibilities

The project owner will:

- Create and maintain the GitHub repository.
- Integrate the provided backend code.
- Run commands locally.
- Configure environment variables.
- Review changes.
- Manually stage and commit Git changes.
- Push code to GitHub.
- Manage Vercel and Render deployments.
- Test the complete application.

---

# 3. Phase 0 — Documentation and Architecture Audit

### Objective

Finalize all project documentation before writing application code.

### Tasks

- Review requirement analysis.
- Review user roles and permissions.
- Review system architecture.
- Review database design.
- Review API design.
- Review authentication and security.
- Review payment workflow.
- Review AI assistant design.
- Review project structure.
- Review environment configuration.
- Review development roadmap.

### Important Checks

- No conflicting role names.
- No inconsistent appointment statuses.
- No inconsistent payment statuses.
- Database collections support required API operations.
- Authentication and authorization responsibilities are clear.
- Payment and slot reservation workflows prevent double booking.
- API endpoints match frontend requirements.
- Required environment variables are documented.

### Completion Criteria

- All documentation files are saved.
- Architecture inconsistencies are resolved.
- Mandatory requirements are mapped to implementation phases.
- No coding begins before the architecture audit is complete.

---

# 4. Phase 1 — Project Foundation and Backend Setup

### Objective

Prepare the backend application foundation.

### Backend Tasks

- Initialize Node.js project.
- Configure Express.js.
- Configure ES modules.
- Install required dependencies.
- Configure environment variables.
- Connect MongoDB Atlas.
- Create Express application.
- Create server entry point.
- Add centralized error handling.
- Add API response utilities.
- Add health-check endpoint.
- Configure CORS.
- Add environment validation.

### Frontend Tasks

- Inspect existing Next.js project.
- Verify TypeScript configuration.
- Verify Tailwind CSS v4.
- Configure Shadcn UI.
- Configure global styles.
- Establish reusable layout structure.
- Prepare API client architecture.

### Completion Criteria

- Backend starts successfully.
- MongoDB connects successfully.
- Health-check endpoint works.
- Frontend starts successfully.
- No unnecessary dependencies or files are introduced.

---

# 5. Phase 2 — Authentication and User Management

### Objective

Implement secure authentication and role-based access control.

### Backend Tasks

- Configure BetterAuth.
- Configure MongoDB adapter.
- Implement email/password authentication.
- Configure Google OAuth.
- Configure secure session handling.
- Implement authentication middleware.
- Implement role authorization middleware.
- Implement active-account validation.
- Implement user profile APIs.
- Enforce public registration role restrictions.
- Prevent unauthorized Admin registration.

### Frontend Tasks

- Registration page.
- Login page.
- Google sign-in.
- Authentication state handling.
- Protected dashboard navigation.
- User profile interface.
- Logout functionality.
- Authentication error handling.

### Completion Criteria

- Users can register and log in.
- Google authentication works.
- Sessions persist correctly.
- User roles are validated by the backend.
- Unauthorized API access returns appropriate errors.
- Admin access cannot be obtained through public registration.

---

# 6. Phase 3 — Public Website and Core Data

### Objective

Build the public-facing PatientCare website and essential platform data.

### Backend Tasks

- Department APIs.
- Doctor listing APIs.
- Doctor detail APIs.
- Doctor search and filtering.
- Pagination.
- Sorting.
- Doctor profile management.
- Doctor verification status handling.
- Initial department data setup.

### Frontend Tasks

- Homepage.
- Navbar and footer.
- Hero section.
- Specialist search.
- Featured doctors.
- Department cards.
- How-it-works section.
- Trust metrics and testimonials.
- Doctor listing page.
- Doctor detail page.
- About page.
- Contact page.

### Search Requirements

Support filtering by:

- Department.
- Minimum consultation fee.
- Maximum consultation fee.
- Location.

Support:

- Server-side pagination.
- Sorting.
- Combined filters.

### Completion Criteria

- Public pages load correctly.
- Doctor data comes from MongoDB.
- Search and filters work.
- Only approved and active doctors appear publicly.
- No fake production data is displayed.

---

# 7. Phase 4 — Doctor Management and Admin Verification

### Objective

Implement doctor onboarding and administrative verification.

### Backend Tasks

- Doctor profile creation.
- Doctor profile updates.
- Doctor verification submission.
- Admin verification APIs.
- Approve/reject doctor applications.
- Suspend/reactivate doctor accounts.
- Department management.
- Role management.
- Audit logging.

### Frontend Tasks

- Doctor/operator profile setup.
- Doctor verification submission interface.
- Admin doctor management page.
- Verification details page.
- Approve/reject actions.
- Department management interface.
- User management interface.

### Completion Criteria

- Operators can submit doctor information.
- Admin can review verification applications.
- Only approved doctors become publicly discoverable.
- Suspended doctors cannot operate normally.
- Important administrative actions are recorded.

---

# 8. Phase 5 — Slot Management and Appointment Booking

### Objective

Implement the core appointment booking system.

### Backend Tasks

- Create available slots.
- Update slots.
- Remove eligible slots.
- Validate doctor ownership.
- Prevent overlapping slots.
- Retrieve available slots.
- Create appointment records.
- Implement atomic slot reservation.
- Implement slot hold expiration.
- Implement appointment cancellation.
- Validate appointment ownership.

### Frontend Tasks

- Doctor availability section.
- Slot selection interface.
- Appointment booking form.
- Patient booking confirmation interface.
- Appointment history.
- Upcoming appointments.
- Appointment cancellation.

### Critical Technical Requirement

Prevent double booking.

The implementation must use safe atomic database operations and appropriate transaction or constraint strategies.

A simple availability check followed by a separate insert is not sufficient.

### Completion Criteria

- Operators can manage their own slots.
- Patients can book available slots.
- Overlapping slots are rejected.
- Two patients cannot successfully reserve the same slot.
- Expired holds are released safely.
- Unauthorized users cannot modify another user's appointments.

---

# 9. Phase 6 — Stripe Payment Integration

### Objective

Implement secure online appointment payments.

### Backend Tasks

- Configure Stripe.
- Create Checkout Sessions.
- Store payment attempts.
- Implement Stripe webhook endpoint.
- Verify webhook signatures.
- Implement idempotent webhook processing.
- Update payment status.
- Confirm appointments after verified payment.
- Handle failed and expired payments.
- Handle late payment reconciliation.
- Implement authorized refund workflow.
- Implement patient payment history.

### Frontend Tasks

- Payment initiation.
- Stripe Checkout redirect.
- Payment success page.
- Payment cancellation page.
- Payment status display.
- Patient payment history.
- Payment details/receipt view.

### Completion Criteria

- Patients can complete Stripe test payments.
- Payment success is verified by the backend.
- Frontend redirects cannot independently confirm payment.
- Successful payment confirms the correct appointment.
- Failed payments do not confirm appointments.
- Duplicate webhook events do not create duplicate updates.
- Slot ownership remains consistent.

---

# 10. Phase 7 — Patient and Operator Dashboards

### Objective

Complete the primary user dashboards.

### Patient Dashboard

- Dashboard overview.
- Upcoming appointments.
- Completed appointments.
- Cancelled appointments.
- Appointment details.
- Payment history.
- Profile management.
- Payment receipt/details.

### Operator Dashboard

- Dashboard overview.
- Slot management.
- Appointment queue.
- Patient appointment history.
- Consultation status management.
- Patient information relevant to consultations.
- Digital prescriptions.
- Consultation notes.
- Revenue analytics.

### Backend Tasks

- Dashboard summary APIs.
- Patient appointment APIs.
- Operator appointment APIs.
- Prescription CRUD operations.
- Consultation note APIs.
- Operator analytics aggregation.

### Critical Analytics Requirement

Implement:

`GET /api/v1/analytics/operator`

Use MongoDB aggregation with:

- `$match`
- `$group`
- `$project`

The analytics response must support:

- Total revenue.
- Monthly appointment volume.
- Average ratings.

Only authorized operators can access their own analytics.

### Completion Criteria

- Patient sees only their own records.
- Operator sees only authorized consultation records.
- Appointment status transitions are validated.
- Prescriptions and notes are associated with the correct appointments.
- Analytics use real database data.

---

# 11. Phase 8 — Admin Dashboard

### Objective

Complete administrative platform management.

### Backend Tasks

- Admin dashboard statistics.
- User management.
- Doctor verification management.
- Department management.
- Appointment management.
- Payment overview.
- Transaction audit.
- Platform analytics.

### Frontend Tasks

- Admin dashboard overview.
- User management page.
- Doctor management page.
- Department management page.
- Appointment management page.
- Payment management page.
- Analytics interface.

### Completion Criteria

- Only Admin can access admin APIs.
- Admin can manage platform users according to permissions.
- Admin can review doctor applications.
- Admin can view appointments and payments.
- Sensitive actions are recorded in audit logs.

---

# 12. Phase 9 — AI Healthcare Assistant

### Objective

Implement the PatientCare AI assistant using Google Gemini.

### Backend Tasks

- Configure Gemini API.
- Create AI chat endpoint.
- Validate incoming messages.
- Implement rate limiting.
- Build controlled system instructions.
- Implement department recommendations.
- Retrieve actual doctors from MongoDB.
- Retrieve actual available slots.
- Validate AI responses.
- Implement safe error handling.
- Apply healthcare safety rules.

### Frontend Tasks

- AI assistant page.
- Chat interface.
- Message input.
- Loading states.
- Assistant responses.
- Department recommendation display.
- Doctor recommendation cards.
- Doctor profile navigation.
- Healthcare disclaimer.

### Completion Criteria

- Authenticated users can interact with the assistant.
- Gemini API key remains backend-only.
- Doctor recommendations use actual database records.
- Unavailable slots are never presented as available.
- The assistant does not diagnose or prescribe treatment.
- Emergency-related messages receive appropriate guidance.

---

# 13. Phase 10 — Integration, Testing and Quality Assurance

### Objective

Verify that all mandatory features work together correctly.

### Backend Testing

- Authentication tests.
- Authorization tests.
- User API tests.
- Doctor API tests.
- Search and filtering tests.
- Slot reservation tests.
- Double-booking tests.
- Appointment tests.
- Stripe webhook tests.
- Payment ownership tests.
- Analytics tests.
- AI endpoint tests.
- Admin authorization tests.

### Frontend Testing

- Registration and login.
- Google sign-in.
- Route protection.
- Public pages.
- Doctor search.
- Doctor details.
- Appointment booking.
- Payment flow.
- Patient dashboard.
- Operator dashboard.
- Admin dashboard.
- AI assistant.
- Responsive layouts.

### Integration Testing

Test complete user journeys:

**Patient Journey**

```text
Register
   |
Login
   |
Find Doctor
   |
Select Available Slot
   |
Book Appointment
   |
Complete Payment
   |
Appointment Confirmed
   |
Attend Consultation
   |
View Prescription
```

**Operator Journey**

```text
Register
   |
Submit Doctor Profile
   |
Admin Verification
   |
Create Slots
   |
Receive Appointment
   |
Manage Consultation
   |
Complete Appointment
   |
View Analytics
```

**Admin Journey**

```text
Admin Login
   |
Review Doctor Applications
   |
Approve / Reject
   |
Manage Users
   |
Manage Departments
   |
Monitor Appointments
   |
Review Transactions
```

### Required Quality Checks

Backend:

- Unit tests.
- Integration tests.
- Error handling.
- Security checks.

Frontend:

- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`

Fix all critical errors before proceeding.

### Completion Criteria

- Mandatory features work together.
- No critical authorization issues.
- No double-booking issues.
- No payment consistency issues.
- Frontend and backend tests pass.
- No major responsive UI issues.

---

# 14. Phase 11 — Documentation, Deployment and Final Audit

### Objective

Prepare PatientCare for production and assignment submission.

### Backend Tasks

- Final environment configuration.
- Production database configuration.
- Production CORS configuration.
- Production BetterAuth configuration.
- Stripe production webhook configuration.
- Health-check verification.
- Backend deployment to Render.

### Frontend Tasks

- Production API configuration.
- Production authentication configuration.
- Frontend deployment to Vercel.
- Production route verification.
- Responsive testing.
- Authentication persistence testing.

### Documentation Tasks

- Update root README.
- Update Backend README.
- Update Frontend README.
- Add project overview.
- Add architecture summary.
- Add setup instructions.
- Add environment variable documentation.
- Add deployed frontend URL.
- Add backend API URL.
- Add test credentials after creating dedicated test accounts.

### Final Audit

- Verify all public routes.
- Verify all protected routes.
- Verify all user roles.
- Verify payment workflow.
- Verify appointment booking.
- Verify doctor verification.
- Verify dashboards.
- Verify analytics.
- Verify AI assistant.
- Verify production database.
- Verify deployment health.
- Check GitHub repository structure.
- Confirm no secrets are committed.

### Completion Criteria

- Frontend is deployed successfully.
- Backend is deployed successfully.
- Production database works.
- Authentication works in production.
- Payment workflow works in Stripe's configured mode.
- All mandatory requirements are completed.
- README documentation is complete.
- Test credentials are valid and safe to share for evaluation.

---

# 15. Optional Features — Deferred

Do not implement these features until all mandatory requirements are completed and tested.

Deferred features:

1. Dark/light theme toggle.
2. Downloadable PDF consultation invoice.
3. Saved specialists / wishlist.

These features must not delay mandatory assignment requirements.

---

# 16. Development Rules

### Backend Development

- Backend implementation is delivered by ChatGPT phase-by-phase.
- Follow the approved architecture.
- Use MongoDB Native Driver.
- Keep controllers and services separated.
- Validate incoming requests.
- Implement authorization on protected endpoints.
- Avoid unnecessary dependencies.
- Never hardcode secrets.
- Test each phase before proceeding.

### Frontend Development

OpenCode must follow these rules:

1. Work only inside `C:\Projects\PatientCare\Frontend` for frontend tasks.
2. Inspect the existing code before making changes.
3. Read the relevant documentation before implementation.
4. Do not invent API endpoints.
5. Do not use fake production data.
6. Do not modify backend files unless explicitly requested.
7. Do not execute Git add, commit or push.
8. Do not deploy the application.
9. Run relevant TypeScript, lint and build checks.
10. Report changed files and test results.

### Git Workflow

The project owner manages all Git operations.

- Review changes before staging.
- Use meaningful commits.
- Maintain separate Backend and Frontend commit history within the monorepo.
- Meet the assignment's minimum commit requirements.
- Never commit environment secrets.

---

# 17. Phase Completion and Progress Tracking

Every development phase must follow this workflow:

```text
Phase Planning
      |
      v
Inspect Existing Project
      |
      v
Implementation
      |
      v
Testing
      |
      v
Review and Fix
      |
      v
Phase Completion Report
      |
      v
Next Phase
```

At the end of each phase, maintain a progress record containing:

- Completed phase.
- Completed tasks.
- Files created or modified.
- Tests performed.
- Test results.
- Known issues.
- Remaining tasks.
- Exact next step.

This progress record allows development to resume without repeating completed work.

---

# 18. Final Development Principles

1. Documentation before implementation.
2. Architecture before coding.
3. Backend APIs before dependent frontend integration.
4. Security before convenience.
5. Real database data instead of fake production data.
6. Testing after every meaningful phase.
7. No optional features before mandatory completion.
8. No unnecessary refactoring during unrelated tasks.
9. No unapproved Git operations by AI agents.
10. Maintain a clear progress record after every phase.

**Final Goal:** Deliver a secure, reliable, responsive and fully functional PatientCare healthcare appointment platform that satisfies all mandatory assignment requirements.