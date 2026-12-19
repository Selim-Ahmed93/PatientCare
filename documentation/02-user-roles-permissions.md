# PatientCare — User Roles & Permissions

## 1. Purpose

This document defines the user roles, access permissions, and authorization rules for the PatientCare platform.

PatientCare uses Role-Based Access Control (RBAC) to ensure that patients, doctors/operators, and administrators can access only the features and resources permitted for their roles.

**Core principle:** Authentication confirms who the user is. Authorization determines what that user is allowed to do.

---

## 2. User Roles

The platform has three primary roles:

| Role | Description | Dashboard |
|---|---|---|
| `USER` | Patient who searches for doctors and books consultations. | `/dashboard/patient` |
| `OPERATOR` | Doctor or clinic provider who manages schedules and patient consultations. | `/dashboard/operator` |
| `ADMIN` | Platform administrator who manages users, doctors, bookings, and platform operations. | `/dashboard/admin` |

### 2.1 USER — Patient

A patient can:

- Register and log in using email/password or Google OAuth.
- Browse doctors and medical departments.
- Search and filter specialists.
- View verified doctor profiles.
- View available consultation slots.
- Book consultation appointments.
- Complete appointment payments through Stripe.
- View personal appointment history.
- Track appointment statuses.
- Cancel eligible pending appointments.
- View personal payment history.
- Download payment receipts.
- Update personal profile information.
- Upload and update profile images through ImgBB.
- Use the AI Health Assistant for general health guidance.

A patient cannot:

- Access another patient's private information.
- Create or manage doctor schedules.
- Access operator analytics.
- Issue prescriptions.
- Manage other users.
- Access administrative features.

### 2.2 OPERATOR — Doctor / Clinic Provider

An operator can:

- Register as a doctor/operator.
- Create and manage a professional profile.
- Update professional information.
- Submit medical license documents and certificates for verification.
- Manage consultation availability.
- Create consultation slots.
- Edit or remove eligible consultation slots.
- Set consultation dates, start times, end times, fees, and consultation modes.
- View their own patient queue.
- View relevant patient history and symptom information for their consultations.
- Mark patient attendance.
- Update appointment progress:
  - `PENDING`
  - `IN_PROGRESS`
  - `COMPLETED`
- Create and issue digital prescriptions.
- Attach consultation notes.
- View their own appointment analytics.
- View revenue and patient feedback statistics.

An operator cannot:

- Manage another doctor's schedule.
- Access another doctor's private patient queue.
- Change their own role.
- Approve their own verification request.
- Access administrative user-management features.
- View or modify platform-wide financial records.
- Access another operator's analytics.

**Verification rule:** Doctor profiles must go through the admin verification process before receiving verified status. Only approved doctors should appear as verified specialists.

### 2.3 ADMIN — Platform Administrator

An administrator can:

- Access the admin dashboard.
- View platform-wide statistics.
- View and manage registered users.
- Manage user roles according to authorization rules.
- Review pending doctor verification requests.
- Inspect submitted medical licenses and certificates.
- Approve or reject doctor applications.
- Manage doctor verification badges.
- Suspend or reactivate doctor accounts.
- Manage medical departments and categories.
- View all platform appointments.
- Monitor platform revenue.
- Review all payment transactions.
- Access global analytics.
- Monitor platform activity and operational data.

An administrator must not bypass payment verification or other critical business rules.

Administrative actions should be protected and recorded where appropriate.

---

## 3. Permission Matrix

The following matrix defines the intended access boundaries.

| Feature / Action | USER | OPERATOR | ADMIN |
|---|:---:|:---:|:---:|
| Browse doctors | Yes | Yes | Yes |
| Search specialists | Yes | Yes | Yes |
| View public doctor profiles | Yes | Yes | Yes |
| Book appointments | Yes | No | No |
| Make appointment payments | Yes | No | No |
| View own appointments | Yes | Yes | Yes |
| Cancel eligible pending appointments | Yes | No | Yes |
| Manage own profile | Yes | Yes | Yes |
| Upload profile image | Yes | Yes | Yes |
| Submit doctor verification documents | No | Yes | No |
| Create consultation slots | No | Yes | No |
| Edit own consultation slots | No | Yes | No |
| Manage own patient queue | No | Yes | No |
| Update consultation progress | No | Yes | No |
| Issue digital prescriptions | No | Yes | No |
| View own earnings analytics | No | Yes | No |
| View platform analytics | No | No | Yes |
| Verify doctors | No | No | Yes |
| Suspend/reactivate doctor accounts | No | No | Yes |
| Manage user roles | No | No | Yes |
| Manage departments | No | No | Yes |
| View all appointments | No | No | Yes |
| Audit all transactions | No | No | Yes |

**Note:** This is the intended application permission model. Final implementation must also enforce resource ownership and business rules on the backend.

---

## 4. Resource Ownership Rules

Role permission alone is not sufficient. The backend must verify that a user owns or is authorized to access the requested resource.

### 4.1 Patient Ownership

- Patients can access only their own appointment records.
- Patients can access only their own payment history.
- Patients can update only their own profile.
- Patients cannot access another patient's private medical information.
- Appointment cancellation must follow the allowed appointment status and business rules.

### 4.2 Operator Ownership

- Operators can manage only their own consultation slots.
- Operator identity must be derived from the authenticated session on the backend.
- Operators cannot submit another doctor's identity to manage that doctor's schedule.
- Operators can access only patient information relevant to their authorized consultations.
- Operators can update only appointments assigned to them.
- Operators can view only their own earnings and analytics.

### 4.3 Admin Access

- Admins can access platform-wide management resources.
- Doctor verification actions are restricted to admins.
- Role-management operations are restricted to admins.
- Financial audit information is restricted to admins.
- Sensitive administrative operations must be validated and logged.

---

## 5. Authentication and Authorization Rules

### 5.1 Authentication

- BetterAuth will handle authentication and session management.
- Email/password authentication will be supported.
- Google OAuth authentication will be supported.
- Password validation will require at least 6 characters, including one uppercase and one lowercase letter.
- Sessions must persist correctly across page refreshes.
- Protected routes must verify the current authenticated session.

### 5.2 Authorization

- Every protected backend endpoint must validate the authenticated session.
- The backend must determine the user's role from trusted server-side session/user data.
- Never trust a role supplied directly by the frontend.
- Role-based access must be enforced on the backend, not only by hiding frontend navigation items.
- Resource ownership must be checked before returning or modifying private records.

### 5.3 Expected HTTP Responses

| Situation | HTTP Status |
|---|---:|
| No valid authentication session | `401 Unauthorized` |
| Authenticated user lacks required role | `403 Forbidden` |
| Requested resource does not exist | `404 Not Found` |
| Invalid request data | `400 Bad Request` |
| Successful request | `200 OK` / `201 Created` |

---

## 6. Doctor Verification and Account Status

Doctor verification and account status are separate concepts.

Suggested account/verification states:

**Verification status**
- `PENDING`
- `APPROVED`
- `REJECTED`

**Account status**
- `ACTIVE`
- `SUSPENDED`

Rules:

1. A newly registered doctor must not automatically receive a verified badge.
2. An operator submits the required verification documents.
3. An admin reviews the application.
4. The admin can approve or reject the application.
5. Only approved doctors receive verified status.
6. An admin can suspend or reactivate an operator account.
7. Suspended operators must not be able to perform protected operator operations.
8. Verification status and account status must be checked independently.

---

## 7. Frontend Route Protection

The frontend should provide role-specific dashboard access.

| Route | Required Role |
|---|---|
| `/dashboard/patient/*` | `USER` |
| `/dashboard/operator/*` | `OPERATOR` |
| `/dashboard/admin/*` | `ADMIN` |

Expected behavior:

- Unauthenticated users are redirected to login.
- Authenticated users accessing another role's dashboard are denied access or redirected to their own dashboard.
- Dashboard navigation displays only the links permitted for the current role.
- Direct URL access must not bypass authorization.
- The backend remains the final authority for every protected operation.

---

## 8. Backend Authorization Design

The backend should use reusable authentication and authorization middleware.

Conceptual middleware responsibilities:

- `requireAuth`: validates the current BetterAuth session.
- `requireRole`: checks whether the authenticated user has an allowed role.
- `requireActiveAccount`: prevents suspended accounts from performing protected operations.
- Resource ownership checks: validate patient/operator access to specific records.

Example authorization flow:

1. Receive the API request.
2. Validate the BetterAuth session.
3. Load trusted user identity and role.
4. Check account status.
5. Check the required role.
6. Check resource ownership or scope.
7. Execute the requested operation.
8. Return the appropriate response.

The actual middleware and route implementation will be defined during the backend architecture and API design phases.

---

## 9. Security Requirements

- Never store or trust user roles from unverified frontend input.
- Never allow users to change their own role through profile updates.
- Prevent operators from accessing other operators' private records.
- Prevent patients from accessing other patients' records.
- Validate ownership on every sensitive read/write operation.
- Protect administrative APIs with server-side authorization.
- Validate uploaded verification documents and profile image inputs.
- Do not expose sensitive patient information in public API responses.
- Keep authentication secrets and API keys in environment variables.
- Log sensitive administrative actions where appropriate.

---

## 10. Acceptance Criteria

The role and permission system is considered complete when:

- All three roles can authenticate successfully.
- Each role is directed to the correct dashboard.
- Patients can access only their own private records.
- Operators can manage only their own schedules and authorized consultations.
- Unverified doctors do not receive verified specialist status.
- Suspended operators cannot perform protected operator actions.
- Admins can manage verification, users, departments, appointments, and transactions.
- Unauthorized API requests return the correct HTTP status.
- Frontend route protection and backend authorization work together.
- Direct API requests cannot bypass role or ownership checks.

---

## 11. Related Documentation

- `01-requirement-analysis.md`
- `02-user-roles-permissions.md`
- `03-system-architecture.md` — Next document

---

**Document Status:** Draft — Phase 1: Requirement Analysis  
**Project:** PatientCare  
**Version:** 1.0