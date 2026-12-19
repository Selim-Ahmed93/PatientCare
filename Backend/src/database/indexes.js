import { getDatabase } from "../config/database.js";
import { COLLECTIONS } from "./collection-names.js";

export const createDatabaseIndexes = async () => {
  const db = getDatabase();

  const indexDefinitions = [
    {
      collection: "doctorProfiles",
      indexes: [
        { key: { userId: 1 }, options: { unique: true } },
        { key: { departmentId: 1 } },
        { key: { "verification.status": 1 } },
        { key: { location: 1 } },
        { key: { consultationFee: 1 } },
      ],
    },
    {
      collection: "departments",
      indexes: [
        { key: { slug: 1 }, options: { unique: true } },
        { key: { isActive: 1 } },
      ],
    },
    {
      collection: "availabilitySlots",
      indexes: [
        {
          key: { doctorId: 1, date: 1, startTime: 1 },
          options: { unique: true },
        },
        { key: { status: 1, date: 1 } },
        { key: { doctorId: 1, date: 1, status: 1 } },
        { key: { holdExpiresAt: 1 } },
      ],
    },
    {
      collection: "appointments",
      indexes: [
        { key: { patientId: 1, createdAt: -1 } },
        { key: { doctorId: 1, appointmentDate: 1 } },
        {
          key: { slotId: 1 },
          options: {
            unique: true,
            partialFilterExpression: {
              status: {
                $in: ["PENDING", "CONFIRMED", "IN_PROGRESS"],
              },
            },
          },
        },
        { key: { status: 1, createdAt: -1 } },
        { key: { paymentStatus: 1 } },
      ],
    },
    {
      collection: "payments",
      indexes: [
        {
          key: { checkoutSessionId: 1 },
          options: { unique: true, sparse: true },
        },
        {
          key: { paymentIntentId: 1 },
          options: { unique: true, sparse: true },
        },
        { key: { appointmentId: 1, createdAt: -1 } },
        { key: { patientId: 1, createdAt: -1 } },
        { key: { status: 1 } },
      ],
    },
    {
      collection: "stripeWebhookEvents",
      indexes: [
        { key: { eventId: 1 }, options: { unique: true } },
        { key: { processed: 1, createdAt: 1 } },
      ],
    },
    {
      collection: "prescriptions",
      indexes: [
        { key: { appointmentId: 1 }, options: { unique: true } },
        { key: { patientId: 1, createdAt: -1 } },
        { key: { doctorId: 1, createdAt: -1 } },
      ],
    },
    {
      collection: "ratings",
      indexes: [
        { key: { appointmentId: 1 }, options: { unique: true } },
        { key: { doctorId: 1, createdAt: -1 } },
      ],
    },
    {
      collection: "supportTickets",
      indexes: [
        { key: { userId: 1, createdAt: -1 } },
        { key: { status: 1, createdAt: -1 } },
      ],
    },
    {
      collection: "adminAuditLogs",
      indexes: [
        { key: { adminId: 1, createdAt: -1 } },
        { key: { targetType: 1, targetId: 1 } },
      ],
    },
  ];

  for (const definition of indexDefinitions) {
    const collection = db.collection(definition.collection);

    for (const index of definition.indexes) {
      await collection.createIndex(index.key, index.options || {});
    }

    console.log(`Indexes created: ${definition.collection}`);
  }

  console.log("PatientCare database indexes initialized successfully.");
};
