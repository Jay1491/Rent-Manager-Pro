import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, date, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";
import { users } from "./models/auth";

export const roomTypeEnum = pgEnum("room_type", ["AC", "Non-AC", "Hall"]);
export const tenantStatusEnum = pgEnum("tenant_status", ["active", "left"]);
export const paymentStatusEnum = pgEnum("payment_status", ["paid", "unpaid", "partial", "late"]);

export const pgs = pgTable("pgs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  location: text("location").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const roomTypes = pgTable("room_types", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pgId: varchar("pg_id").notNull().references(() => pgs.id, { onDelete: 'cascade' }),
  type: roomTypeEnum("type").notNull(),
  capacity: integer("capacity").notNull(),
  rentOptions: jsonb("rent_options").notNull(), // format: { monthly: 5000, daily?: 500 }
  createdAt: timestamp("created_at").defaultNow(),
});

export const tenants = pgTable("tenants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pgId: varchar("pg_id").notNull().references(() => pgs.id, { onDelete: 'cascade' }),
  roomTypeId: varchar("room_type_id").notNull().references(() => roomTypes.id, { onDelete: 'restrict' }),
  name: text("name").notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  rentAmount: integer("rent_amount").notNull(),
  joiningDate: date("joining_date").notNull(),
  dueDay: integer("due_day").notNull(), // 1 to 31
  securityDeposit: integer("security_deposit").notNull(),
  status: tenantStatusEnum("status").default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => tenants.id, { onDelete: 'cascade' }),
  month: integer("month").notNull(), // 1-12
  year: integer("year").notNull(),
  amount: integer("amount").notNull(),
  status: paymentStatusEnum("status").default("unpaid").notNull(),
  paymentDate: date("payment_date"),
  paymentMode: text("payment_mode"), // UPI, Cash, Bank Transfer
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const pgsRelations = relations(pgs, ({ one, many }) => ({
  owner: one(users, { fields: [pgs.ownerId], references: [users.id] }),
  roomTypes: many(roomTypes),
  tenants: many(tenants),
}));

export const roomTypesRelations = relations(roomTypes, ({ one, many }) => ({
  pg: one(pgs, { fields: [roomTypes.pgId], references: [pgs.id] }),
  tenants: many(tenants),
}));

export const tenantsRelations = relations(tenants, ({ one, many }) => ({
  pg: one(pgs, { fields: [tenants.pgId], references: [pgs.id] }),
  roomType: one(roomTypes, { fields: [tenants.roomTypeId], references: [roomTypes.id] }),
  payments: many(payments),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  tenant: one(tenants, { fields: [payments.tenantId], references: [tenants.id] }),
}));

// Validation Schemas
export const insertPgSchema = createInsertSchema(pgs).omit({ id: true, ownerId: true, createdAt: true });
export const insertRoomTypeSchema = createInsertSchema(roomTypes).omit({ id: true, createdAt: true });
export const insertTenantSchema = createInsertSchema(tenants).omit({ id: true, createdAt: true });
export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true, createdAt: true });

export type Pg = typeof pgs.$inferSelect;
export type InsertPg = typeof pgs.$inferInsert;
export type RoomType = typeof roomTypes.$inferSelect;
export type InsertRoomType = typeof roomTypes.$inferInsert;
export type Tenant = typeof tenants.$inferSelect;
export type InsertTenant = typeof tenants.$inferInsert;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

export type CreatePgRequest = z.infer<typeof insertPgSchema>;
export type UpdatePgRequest = Partial<CreatePgRequest>;

export type CreateRoomTypeRequest = z.infer<typeof insertRoomTypeSchema>;
export type UpdateRoomTypeRequest = Partial<CreateRoomTypeRequest>;

export type CreateTenantRequest = z.infer<typeof insertTenantSchema>;
export type UpdateTenantRequest = Partial<CreateTenantRequest>;

export type CreatePaymentRequest = z.infer<typeof insertPaymentSchema>;
export type UpdatePaymentRequest = Partial<CreatePaymentRequest>;
