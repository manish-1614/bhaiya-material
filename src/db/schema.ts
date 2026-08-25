import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  numeric,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ---------- Enums ----------
export const materialUnitEnum = pgEnum("material_unit", [
  "bag",
  "ton",
  "trolley",
  "truckload",
  "piece_1000",
]);

export const userRoleEnum = pgEnum("user_role", ["customer", "admin"]);

// "draft" = cart reviewed, order not yet confirmed via WhatsApp.
// Required per PRD v1.1 Section 10: the WhatsApp confirmation
// completion rate metric is defined as draft -> placed transitions,
// so a draft state must actually exist in the data, not just in
// the metric's description.
export const orderStatusEnum = pgEnum("order_status", [
  "draft",
  "placed",
  "confirmed",
  "out_for_delivery",
  "delivered",
  "cancelled",
]);

export const deliverySlotEnum = pgEnum("delivery_slot", [
  "morning",
  "afternoon",
  "evening",
]);

export const paymentModeEnum = pgEnum("payment_mode", ["cod", "upi"]);

// ---------- Tables ----------

// Users: customers + admins in one table, differentiated by role.
// Per TAD Section 4: both admins (Manish, Ashish) authenticate via the
// same Firebase phone OTP flow as customers. Middleware checks `role`
// to gate /admin/* routes.
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  firebaseUid: varchar("firebase_uid", { length: 128 }).notNull().unique(),
  phoneNumber: varchar("phone_number", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 120 }),
  role: userRoleEnum("role").notNull().default("customer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Materials: the catalog. Price changes daily per admin update (manual for now).
export const materials = pgTable("materials", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  unit: materialUnitEnum("unit").notNull(),
  pricePerUnit: numeric("price_per_unit", { precision: 10, scale: 2 }).notNull(),
  isAvailable: boolean("is_available").notNull().default(true),
  imageUrl: text("image_url"),
  description: text("description"),
  updatedBy: uuid("updated_by").references(() => users.id),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Addresses: a customer can have multiple saved delivery addresses.
export const addresses = pgTable("addresses", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  label: varchar("label", { length: 60 }), // e.g. "Home", "Site 2"
  fullAddress: text("full_address").notNull(),
  landmark: varchar("landmark", { length: 160 }),
  pincode: varchar("pincode", { length: 10 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Orders
export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  addressId: uuid("address_id")
    .notNull()
    .references(() => addresses.id),
  status: orderStatusEnum("status").notNull().default("draft"),
  deliverySlot: deliverySlotEnum("delivery_slot").notNull(),
  scheduledDate: timestamp("scheduled_date").notNull(),
  paymentMode: paymentModeEnum("payment_mode").notNull(),
  deliveryCharge: numeric("delivery_charge", { precision: 10, scale: 2 })
    .notNull()
    .default("0"),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  // Set only on the draft -> placed transition (TAD Section 6). Null while
  // status = draft — this is what makes the WhatsApp-confirmation
  // completion-rate metric (PRD Section 10) queryable.
  confirmedAt: timestamp("confirmed_at"),
  updatedBy: uuid("updated_by").references(() => users.id),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Order line items.
// IMPORTANT: unitPriceAtOrderTime is a deliberate snapshot — see TAD
// Section 5. Prices change daily; without this snapshot, a price
// update tomorrow would silently rewrite yesterday's order history.
export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  materialId: uuid("material_id")
    .notNull()
    .references(() => materials.id),
  quantity: numeric("quantity", { precision: 10, scale: 2 }).notNull(),
  unitPriceAtOrderTime: numeric("unit_price_at_order_time", {
    precision: 10,
    scale: 2,
  }).notNull(),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
});

// Business settings: key/value store for configurable values that
// shouldn't require a redeploy — e.g. order window hours (6 AM-9 PM),
// and the "pause new orders" toggle flagged as an open risk in TAD
// Section 9 (demand-capacity mismatch).
export const businessSettings = pgTable("business_settings", {
  key: varchar("key", { length: 60 }).primaryKey(),
  value: text("value").notNull(),
  updatedBy: uuid("updated_by").references(() => users.id),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ---------- Relations ----------

export const usersRelations = relations(users, ({ many }) => ({
  addresses: many(addresses),
  orders: many(orders),
}));

export const addressesRelations = relations(addresses, ({ one, many }) => ({
  user: one(users, { fields: [addresses.userId], references: [users.id] }),
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  address: one(addresses, {
    fields: [orders.addressId],
    references: [addresses.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  material: one(materials, {
    fields: [orderItems.materialId],
    references: [materials.id],
  }),
}));

export const materialsRelations = relations(materials, ({ many }) => ({
  orderItems: many(orderItems),
}));
