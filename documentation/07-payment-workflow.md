# 07. Payment Workflow

## 1. Overview

PatientCare uses **Stripe** to process online payments for doctor appointments.

All payment operations must be handled securely through the backend. The frontend must never be trusted to confirm a successful payment.

### Core Rules

- Stripe Checkout is used for online payments.
- The backend creates every Checkout Session.
- The backend verifies payment completion through Stripe webhooks.
- An appointment is confirmed only after a verified successful payment.
- Frontend redirects are not proof of payment.
- Duplicate webhook events must not create duplicate payment records or confirmations.
- A doctor’s booked slot must not be assigned to multiple patients.

---

## 2. Payment Architecture

Payment flow:

1. Patient selects an available doctor slot.
2. Backend validates the doctor, slot, fee, and availability.
3. Backend temporarily reserves the slot using the `HELD` status.
4. Backend creates a pending appointment and payment attempt.
5. Backend creates a Stripe Checkout Session.
6. Patient is redirected to Stripe Checkout.
7. Patient completes or cancels the payment.
8. Stripe sends a webhook event to the backend.
9. Backend verifies the webhook signature.
10. Backend updates the payment and appointment based on the verified event.
11. The frontend displays the latest payment and appointment status.

**Important:** The frontend success page must retrieve the payment/appointment status from the backend. It must never update payment status directly.

---

## 3. Payment Status

Payment status values:

| Status | Description |
|---|---|
| `PENDING` | Payment has been initiated but not verified as successful. |
| `PAID` | Stripe payment has been successfully verified. |
| `FAILED` | Payment attempt failed. |
| `REFUNDED` | Payment has been refunded. |

Payment status transitions:

```text
PENDING
  ├── PAID
  └── FAILED

PAID
  └── REFUNDED
```

A failed attempt does not automatically mean the entire appointment can never be paid. A patient may start a new payment attempt if the slot is still available and the appointment remains eligible.

---

## 4. Appointment and Slot Lifecycle

### Appointment Status

| Status | Description |
|---|---|
| `PENDING` | Appointment created; payment or confirmation is not complete. |
| `CONFIRMED` | Payment verified and appointment confirmed. |
| `IN_PROGRESS` | Consultation has started. |
| `COMPLETED` | Consultation completed. |
| `CANCELLED` | Appointment cancelled. |

### Slot Status

| Status | Description |
|---|---|
| `AVAILABLE` | Slot can be reserved. |
| `HELD` | Temporarily reserved during payment. |
| `BOOKED` | Slot belongs to a confirmed appointment. |
| `CANCELLED` | Slot is no longer available for booking. |

### Main Lifecycle

```text
AVAILABLE
    |
    v
HELD
    |
    | Successful verified payment
    v
BOOKED
    |
    v
Appointment CONFIRMED
```

If payment fails or the Checkout Session expires:

```text
HELD
    |
    | Payment failed / hold expired
    v
AVAILABLE
```

The backend must verify the current slot and appointment state before releasing a hold.

---

## 5. Slot Reservation and Expiration

To prevent double booking, the backend must reserve a slot atomically.

### Reservation Rules

1. Only an `AVAILABLE` slot can be reserved.
2. The backend atomically changes the slot from `AVAILABLE` to `HELD`.
3. The hold includes an expiration timestamp (`holdExpiresAt`).
4. Only the appointment associated with that hold can complete the payment flow.
5. After successful payment verification, the slot becomes `BOOKED`.
6. If payment fails or expires, the hold can be released.
7. A background cleanup process or scheduled task must handle expired holds.

### Important Concurrency Rule

Do not use a simple `findOne()` followed by `updateOne()` as the only protection against double booking.

Use an atomic conditional update, transaction where appropriate, and proper database constraints.

### Late Payment Handling

If Stripe reports successful payment after the slot hold has expired or the slot has been reassigned:

- Do not overwrite another appointment's reservation.
- Record the verified payment event.
- Mark the payment/appointment for reconciliation.
- Initiate an appropriate refund or manual review according to the payment policy.
- Keep the event and action in the audit trail.

Never silently confirm an appointment that no longer owns the slot.

---

## 6. Create Checkout Session

Endpoint:

`POST /api/v1/payments/checkout-session`

Authentication: Required.

Role: `USER`.

### Request Example

```json
{
  "appointmentId": "appointment_object_id"
}
```

### Backend Responsibilities

1. Verify the patient session.
2. Find the appointment belonging to the authenticated patient.
3. Verify that the appointment is eligible for payment.
4. Verify that the associated slot is still held by this appointment.
5. Retrieve the consultation fee from trusted database data.
6. Never accept the payment amount directly from the frontend.
7. Create a Stripe Checkout Session.
8. Save the Checkout Session ID and payment attempt details.
9. Return the Checkout URL.

### Response Example

```json
{
  "success": true,
  "message": "Checkout session created successfully",
  "data": {
    "checkoutUrl": "https://checkout.stripe.com/...",
    "paymentId": "payment_object_id"
  }
}
```

The example URL is illustrative only.

---

## 7. Stripe Webhook Verification

Endpoint:

`POST /api/v1/payments/webhook`

Authentication: Stripe signature verification instead of normal user authentication.

### Supported Events

At minimum, handle:

- `checkout.session.completed`
- `checkout.session.expired`
- `checkout.session.async_payment_failed`

For asynchronous payment methods, successful payment must only be recognized after the appropriate verified success event and payment-status check.

### Webhook Processing Rules

1. Receive the raw request body.
2. Read the Stripe signature header.
3. Verify the signature using the webhook signing secret.
4. Reject invalid signatures.
5. Identify the Stripe event ID.
6. Check whether the event has already been processed.
7. Retrieve the related payment attempt using the Checkout Session ID.
8. Verify the amount, currency, and relevant payment metadata.
9. Confirm that the payment belongs to the expected appointment.
10. Update payment, appointment, and slot states safely.
11. Record the processed event.
12. Return a successful response after processing is safely completed.

### Idempotency

Stripe may retry webhook events.

The backend must ensure:

- The same event is not applied twice.
- A payment is not recorded twice.
- An appointment is not confirmed twice.
- A slot is not assigned twice.

Use a unique Stripe event ID record or an equivalent database mechanism.

If the database update fails, do not permanently mark the event as successfully processed. Allow safe retry or reconciliation.

---

## 8. Success, Cancel and Failure Pages

### Success Page

Route:

`/payment/success`

Responsibilities:

- Display a payment-processing or verification message.
- Fetch the latest payment status from the backend.
- Display success only when the backend confirms `PAID`.
- Show appointment details after confirmation.
- Handle delayed webhook processing gracefully.

### Cancel Page

Route:

`/payment/cancel`

Responsibilities:

- Inform the patient that Checkout was cancelled.
- Fetch the current appointment and payment status.
- Do not assume the payment failed merely because the patient visited this page.
- Show whether the slot remains held, has expired, or has been released.

### Failure Handling

If payment fails:

- Keep the payment attempt as `FAILED`.
- Release the slot only when it is safe to do so.
- Allow another attempt if the appointment is still eligible.
- Show a clear error message without exposing sensitive Stripe information.

---

## 9. Patient Payment History

Endpoint:

`GET /api/v1/payments/my-payments`

Authentication: Required.

Role: `USER`.

Patients can view their own payment history.

Display:

- Payment reference
- Appointment reference
- Doctor name
- Department
- Amount
- Currency
- Payment status
- Payment date
- Payment method, where available

A patient must never access another patient's payment records.

### Payment Receipt

The patient dashboard must provide a payment details/receipt view for successfully verified payments.

The downloadable PDF consultation invoice is an optional assignment feature and is deferred until all mandatory requirements are completed.

---

## 10. Refund Workflow

Refunds must be handled securely through the backend.

### Rules

- Only authorized Admin actions can initiate a refund.
- Verify the original Stripe payment before requesting a refund.
- Store the Stripe refund ID and refund status.
- Update the local payment status only after verifying the refund result.
- Record the reason, actor, timestamp, and related transaction.
- Do not allow duplicate refund requests for the same refundable amount.
- Follow Stripe's refund rules and the platform's cancellation policy.

Refund API:

`POST /api/v1/payments/:paymentId/refund`

Authentication: Required.

Role: `ADMIN`.

---

## 11. Database Requirements

The `payments` collection must store:

- `_id`
- `appointmentId`
- `patientId`
- `doctorId`
- `amount`
- `currency`
- `status`
- `provider`
- `stripeCheckoutSessionId`
- `stripePaymentIntentId`
- `stripeRefundId`
- `createdAt`
- `updatedAt`
- `paidAt`
- `refundedAt`

Recommended constraints:

- Unique Stripe Checkout Session ID when present.
- Unique Stripe Payment Intent ID when present.
- Index on `appointmentId`.
- Index on `patientId` and `createdAt`.
- Index on `status`.

### Webhook Event Records

Use a separate `stripeWebhookEvents` collection or an equivalent durable event-processing mechanism.

Suggested fields:

- `_id`
- `stripeEventId`
- `eventType`
- `processedAt`
- `processingStatus`
- `relatedPaymentId`
- `createdAt`

Add a unique index on `stripeEventId`.

This prevents duplicate event processing and supports reconciliation.

---

## 12. Security Requirements

- Stripe secret keys must remain on the backend.
- Never expose secret keys in frontend code.
- Never trust frontend-provided payment amounts.
- Verify Stripe webhook signatures using the raw request body.
- Validate appointment ownership before creating Checkout Sessions.
- Validate payment ownership before returning payment details.
- Use HTTPS in production.
- Keep webhook signing secrets in environment variables.
- Do not log card numbers, secret keys, or sensitive payment information.
- Apply rate limiting to payment initiation endpoints.
- Use database transactions or safe atomic operations where required.
- Record important payment actions in audit logs.

---

## 13. Environment Variables

Backend `.env`:

```env
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_CURRENCY=bdt
CLIENT_URL=http://localhost:3000
```

Production values must be configured through the deployment platform's environment settings.

Never commit real secrets to GitHub.

---

## 14. Error Handling

Expected cases:

| Situation | Expected Behavior |
|---|---|
| Invalid appointment ID | Return `400` or `404`. |
| Appointment belongs to another patient | Return `403` or `404`. |
| Slot is no longer available | Return `409 Conflict`. |
| Checkout Session creation fails | Return a safe server error. |
| Invalid Stripe signature | Return `400`. |
| Duplicate webhook event | Return success without repeating the operation. |
| Payment amount mismatch | Reject confirmation and flag for investigation. |
| Payment succeeds after slot reassignment | Reconciliation/refund workflow; do not confirm the appointment. |
| Unauthorized refund request | Return `403`. |

Never expose internal stack traces or Stripe secret information to clients.

---

## 15. Testing Requirements

Before deployment, verify:

- A patient can initiate payment for an eligible appointment.
- Backend uses the database consultation fee.
- Checkout Session is created successfully.
- Successful verified payment confirms the appointment.
- Successful payment changes the slot to `BOOKED`.
- Failed payment does not confirm the appointment.
- Expired Checkout Sessions release eligible holds.
- A cancelled Checkout Session is not treated as a successful payment.
- Duplicate webhook events do not create duplicate updates.
- Invalid webhook signatures are rejected.
- Patients cannot access other patients' payments.
- Patients cannot initiate refunds.
- Unauthorized users cannot access payment endpoints.
- Two patients cannot book the same slot.
- Late payment events are handled without double booking.
- Payment history displays accurate records.

Use Stripe test mode during development.

---

## 16. Final Implementation Principles

1. Backend controls all payment decisions.
2. Stripe webhook verification is the source of truth for payment completion.
3. A frontend redirect never confirms a payment.
4. Slot reservation must be concurrency-safe.
5. Webhook processing must be idempotent.
6. Payment and appointment states must remain consistent.
7. Failed, expired, and late payments must be handled safely.
8. Every important payment action must be auditable.
9. PDF consultation invoices remain deferred as an optional feature.