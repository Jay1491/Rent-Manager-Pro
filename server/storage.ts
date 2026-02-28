import { db } from "./db";
import {
  pgs, roomTypes, tenants, payments,
  type Pg, type InsertPg, type UpdatePgRequest,
  type RoomType, type InsertRoomType, type UpdateRoomTypeRequest,
  type Tenant, type InsertTenant, type UpdateTenantRequest,
  type Payment, type InsertPayment, type UpdatePaymentRequest
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getPgs(ownerId: string): Promise<Pg[]>;
  getPg(id: string): Promise<Pg | undefined>;
  createPg(pg: InsertPg): Promise<Pg>;
  updatePg(id: string, updates: UpdatePgRequest): Promise<Pg>;
  deletePg(id: string): Promise<void>;

  getRoomTypes(pgId: string): Promise<RoomType[]>;
  getRoomType(id: string): Promise<RoomType | undefined>;
  createRoomType(roomType: InsertRoomType): Promise<RoomType>;
  updateRoomType(id: string, updates: UpdateRoomTypeRequest): Promise<RoomType>;
  deleteRoomType(id: string): Promise<void>;

  getTenants(pgId?: string): Promise<(Tenant & { pg?: Pg, roomType?: RoomType })[]>;
  getTenant(id: string): Promise<Tenant | undefined>;
  createTenant(tenant: InsertTenant): Promise<Tenant>;
  updateTenant(id: string, updates: UpdateTenantRequest): Promise<Tenant>;

  getPayments(tenantId?: string, month?: number, year?: number): Promise<(Payment & { tenant?: Tenant })[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, updates: UpdatePaymentRequest): Promise<Payment>;
}

export class DatabaseStorage implements IStorage {
  async getPgs(ownerId: string): Promise<Pg[]> {
    return await db.select().from(pgs).where(eq(pgs.ownerId, ownerId));
  }
  async getPg(id: string): Promise<Pg | undefined> {
    const [pg] = await db.select().from(pgs).where(eq(pgs.id, id));
    return pg;
  }
  async createPg(pg: InsertPg): Promise<Pg> {
    const [newPg] = await db.insert(pgs).values(pg).returning();
    return newPg;
  }
  async updatePg(id: string, updates: UpdatePgRequest): Promise<Pg> {
    const [updated] = await db.update(pgs).set(updates).where(eq(pgs.id, id)).returning();
    return updated;
  }
  async deletePg(id: string): Promise<void> {
    await db.delete(pgs).where(eq(pgs.id, id));
  }

  async getRoomTypes(pgId: string): Promise<RoomType[]> {
    return await db.select().from(roomTypes).where(eq(roomTypes.pgId, pgId));
  }
  async getRoomType(id: string): Promise<RoomType | undefined> {
    const [rt] = await db.select().from(roomTypes).where(eq(roomTypes.id, id));
    return rt;
  }
  async createRoomType(roomType: InsertRoomType): Promise<RoomType> {
    const [rt] = await db.insert(roomTypes).values(roomType).returning();
    return rt;
  }
  async updateRoomType(id: string, updates: UpdateRoomTypeRequest): Promise<RoomType> {
    const [updated] = await db.update(roomTypes).set(updates).where(eq(roomTypes.id, id)).returning();
    return updated;
  }
  async deleteRoomType(id: string): Promise<void> {
    await db.delete(roomTypes).where(eq(roomTypes.id, id));
  }

  async getTenants(pgId?: string): Promise<(Tenant & { pg?: Pg, roomType?: RoomType })[]> {
    let query = db.select().from(tenants);
    let conditions = [];
    if (pgId) conditions.push(eq(tenants.pgId, pgId));
    
    let rows;
    if (conditions.length > 0) {
      rows = await query.where(and(...conditions));
    } else {
      rows = await query;
    }
    
    return await Promise.all(rows.map(async t => {
      const [pg] = await db.select().from(pgs).where(eq(pgs.id, t.pgId));
      const [rt] = await db.select().from(roomTypes).where(eq(roomTypes.id, t.roomTypeId));
      return { ...t, pg, roomType: rt };
    }));
  }
  
  async getTenant(id: string): Promise<Tenant | undefined> {
    const [t] = await db.select().from(tenants).where(eq(tenants.id, id));
    return t;
  }
  
  async createTenant(tenant: InsertTenant): Promise<Tenant> {
    const [newT] = await db.insert(tenants).values(tenant).returning();
    return newT;
  }
  async updateTenant(id: string, updates: UpdateTenantRequest): Promise<Tenant> {
    const [updated] = await db.update(tenants).set(updates).where(eq(tenants.id, id)).returning();
    return updated;
  }

  async getPayments(tenantId?: string, month?: number, year?: number): Promise<(Payment & { tenant?: Tenant })[]> {
    let query = db.select().from(payments);
    let conditions = [];
    if (tenantId) conditions.push(eq(payments.tenantId, tenantId));
    if (month) conditions.push(eq(payments.month, month));
    if (year) conditions.push(eq(payments.year, year));
    
    let rows;
    if (conditions.length > 0) {
      rows = await query.where(and(...conditions));
    } else {
      rows = await query;
    }
    
    return await Promise.all(rows.map(async p => {
      const [t] = await db.select().from(tenants).where(eq(tenants.id, p.tenantId));
      return { ...p, tenant: t };
    }));
  }
  
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newP] = await db.insert(payments).values(payment).returning();
    return newP;
  }
  async updatePayment(id: string, updates: UpdatePaymentRequest): Promise<Payment> {
    const [updated] = await db.update(payments).set(updates).where(eq(payments.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
