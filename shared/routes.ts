import { z } from 'zod';
import {
  insertPgSchema,
  insertRoomTypeSchema,
  insertTenantSchema,
  insertPaymentSchema,
  pgs,
  roomTypes,
  tenants,
  payments
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  pgs: {
    list: {
      method: 'GET' as const,
      path: '/api/pgs' as const,
      responses: {
        200: z.array(z.custom<typeof pgs.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/pgs/:id' as const,
      responses: {
        200: z.custom<typeof pgs.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/pgs' as const,
      input: insertPgSchema,
      responses: {
        201: z.custom<typeof pgs.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/pgs/:id' as const,
      input: insertPgSchema.partial(),
      responses: {
        200: z.custom<typeof pgs.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/pgs/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  roomTypes: {
    list: {
      method: 'GET' as const,
      path: '/api/pgs/:pgId/room-types' as const,
      responses: {
        200: z.array(z.custom<typeof roomTypes.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/pgs/:pgId/room-types' as const,
      input: insertRoomTypeSchema.omit({ pgId: true }),
      responses: {
        201: z.custom<typeof roomTypes.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/room-types/:id' as const,
      input: insertRoomTypeSchema.omit({ pgId: true }).partial(),
      responses: {
        200: z.custom<typeof roomTypes.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/room-types/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  tenants: {
    list: {
      method: 'GET' as const,
      path: '/api/tenants' as const,
      input: z.object({ pgId: z.string().optional() }).optional(),
      responses: {
        200: z.array(z.custom<typeof tenants.$inferSelect & { pg?: typeof pgs.$inferSelect, roomType?: typeof roomTypes.$inferSelect }>()),
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/tenants/:id' as const,
      responses: {
        200: z.custom<typeof tenants.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/tenants' as const,
      input: insertTenantSchema,
      responses: {
        201: z.custom<typeof tenants.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/tenants/:id' as const,
      input: insertTenantSchema.partial(),
      responses: {
        200: z.custom<typeof tenants.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  payments: {
    list: {
      method: 'GET' as const,
      path: '/api/payments' as const,
      input: z.object({ tenantId: z.string().optional(), month: z.number().optional(), year: z.number().optional() }).optional(),
      responses: {
        200: z.array(z.custom<typeof payments.$inferSelect & { tenant?: typeof tenants.$inferSelect }>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/payments' as const,
      input: insertPaymentSchema,
      responses: {
        201: z.custom<typeof payments.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/payments/:id' as const,
      input: insertPaymentSchema.partial(),
      responses: {
        200: z.custom<typeof payments.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    sendReminder: {
      method: 'POST' as const,
      path: '/api/payments/:id/remind' as const,
      input: z.object({}),
      responses: {
        200: z.object({ success: z.boolean() }),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      }
    }
  },
  dashboard: {
    summary: {
      method: 'GET' as const,
      path: '/api/dashboard/summary' as const,
      responses: {
        200: z.object({
          totalPgs: z.number(),
          totalActiveTenants: z.number(),
          expectedRevenue: z.number(),
          collectedRevenue: z.number(),
          pendingAmount: z.number(),
          latePaymentsCount: z.number()
        }),
        401: errorSchemas.unauthorized,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
