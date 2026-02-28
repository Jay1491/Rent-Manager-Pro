import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { isAuthenticated, registerAuthRoutes, setupAuth } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  // Require auth for all api routes
  app.use("/api/pgs", isAuthenticated);
  app.use("/api/room-types", isAuthenticated);
  app.use("/api/tenants", isAuthenticated);
  app.use("/api/payments", isAuthenticated);
  app.use("/api/dashboard", isAuthenticated);

  // PGs
  app.get(api.pgs.list.path, async (req: any, res) => {
    const pgs = await storage.getPgs(req.user.claims.sub);
    res.json(pgs);
  });

  app.get(api.pgs.get.path, async (req: any, res) => {
    const pg = await storage.getPg(req.params.id);
    if (!pg || pg.ownerId !== req.user.claims.sub) {
      return res.status(404).json({ message: "PG not found" });
    }
    res.json(pg);
  });

  app.post(api.pgs.create.path, async (req: any, res) => {
    try {
      const input = api.pgs.create.input.parse(req.body);
      const pg = await storage.createPg({ ...input, ownerId: req.user.claims.sub });
      res.status(201).json(pg);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.put(api.pgs.update.path, async (req: any, res) => {
    try {
      const pg = await storage.getPg(req.params.id);
      if (!pg || pg.ownerId !== req.user.claims.sub) {
        return res.status(404).json({ message: "PG not found" });
      }
      const input = api.pgs.update.input.parse(req.body);
      const updated = await storage.updatePg(req.params.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.pgs.delete.path, async (req: any, res) => {
    const pg = await storage.getPg(req.params.id);
    if (!pg || pg.ownerId !== req.user.claims.sub) {
      return res.status(404).json({ message: "PG not found" });
    }
    await storage.deletePg(req.params.id);
    res.status(204).end();
  });

  // Room Types
  app.get(api.roomTypes.list.path, async (req: any, res) => {
    const roomTypes = await storage.getRoomTypes(req.params.pgId);
    res.json(roomTypes);
  });

  app.post(api.roomTypes.create.path, async (req: any, res) => {
    try {
      const body = {
        ...req.body,
        capacity: Number(req.body.capacity),
        rentOptions: {
          monthly: Number(req.body.rentOptions?.monthly)
        }
      };
      const input = api.roomTypes.create.input.parse(body);
      const roomType = await storage.createRoomType({ 
        ...input, 
        pgId: req.params.pgId 
      });
      res.status(201).json(roomType);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put(api.roomTypes.update.path, async (req, res) => {
    try {
      const body = {
        ...req.body,
        capacity: req.body.capacity !== undefined ? Number(req.body.capacity) : undefined,
        rentOptions: req.body.rentOptions !== undefined ? {
          monthly: Number(req.body.rentOptions?.monthly)
        } : undefined
      };
      const input = api.roomTypes.update.input.parse(body);
      const updated = await storage.updateRoomType(req.params.id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.roomTypes.delete.path, async (req, res) => {
    await storage.deleteRoomType(req.params.id);
    res.status(204).end();
  });

  // Tenants
  app.get(api.tenants.list.path, async (req: any, res) => {
    const tenants = await storage.getTenants(req.query.pgId as string | undefined);
    const ownerPgs = await storage.getPgs(req.user.claims.sub);
    const ownerPgIds = new Set(ownerPgs.map(p => p.id));
    res.json(tenants.filter(t => ownerPgIds.has(t.pgId)));
  });

  app.get(api.tenants.get.path, async (req, res) => {
    const tenant = await storage.getTenant(req.params.id);
    if (!tenant) return res.status(404).json({ message: "Not found" });
    res.json(tenant);
  });

  app.post(api.tenants.create.path, async (req, res) => {
    try {
      const input = api.tenants.create.input.parse(req.body);
      const tenant = await storage.createTenant({
         ...input,
         joiningDate: new Date(input.joiningDate).toISOString() as any
      });
      res.status(201).json(tenant);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.tenants.update.path, async (req, res) => {
    try {
      const input = api.tenants.update.input.parse(req.body);
      const updateData: any = { ...input };
      if (input.joiningDate) {
        updateData.joiningDate = new Date(input.joiningDate).toISOString();
      }
      const updated = await storage.updateTenant(req.params.id, updateData);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Payments
  app.get(api.payments.list.path, async (req: any, res) => {
    const payments = await storage.getPayments(
      req.query.tenantId as string | undefined,
      req.query.month ? Number(req.query.month) : undefined,
      req.query.year ? Number(req.query.year) : undefined
    );
    res.json(payments);
  });

  app.post(api.payments.create.path, async (req, res) => {
    try {
      const input = api.payments.create.input.parse(req.body);
      const updateData: any = { ...input };
      if (input.paymentDate) {
        updateData.paymentDate = new Date(input.paymentDate).toISOString();
      }
      const payment = await storage.createPayment(updateData);
      res.status(201).json(payment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.payments.update.path, async (req, res) => {
    try {
      const input = api.payments.update.input.parse(req.body);
      const updateData: any = { ...input };
      if (input.paymentDate) {
        updateData.paymentDate = new Date(input.paymentDate).toISOString();
      }
      const updated = await storage.updatePayment(req.params.id, updateData);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.post(api.payments.sendReminder.path, async (req, res) => {
    // Edge function simulation for WhatsApp reminder
    console.log(`Sending reminder for payment ${req.params.id}`);
    res.json({ success: true });
  });

  // Dashboard Summary
  app.get(api.dashboard.summary.path, async (req: any, res) => {
    const ownerPgs = await storage.getPgs(req.user.claims.sub);
    const ownerPgIds = new Set(ownerPgs.map(p => p.id));
    const allTenants = await storage.getTenants();
    const activeTenants = allTenants.filter(t => ownerPgIds.has(t.pgId) && t.status === "active");
    
    const allPayments = await storage.getPayments();
    const ownerPayments = allPayments.filter(p => p.tenant && ownerPgIds.has(p.tenant.pgId));
    
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    
    const currentMonthPayments = ownerPayments.filter(p => p.month === currentMonth && p.year === currentYear);
    
    const expectedRevenue = activeTenants.reduce((sum, t) => sum + t.rentAmount, 0);
    const collectedRevenue = currentMonthPayments.filter(p => p.status === 'paid' || p.status === 'partial').reduce((sum, p) => sum + p.amount, 0);
    const pendingAmount = expectedRevenue - collectedRevenue;
    const latePaymentsCount = currentMonthPayments.filter(p => p.status === 'late').length;

    res.json({
      totalPgs: ownerPgs.length,
      totalActiveTenants: activeTenants.length,
      expectedRevenue,
      collectedRevenue,
      pendingAmount: pendingAmount > 0 ? pendingAmount : 0,
      latePaymentsCount
    });
  });

  return httpServer;
}
