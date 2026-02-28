import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type CreatePaymentRequest, type UpdatePaymentRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function usePayments(filters?: { tenantId?: string; month?: number; year?: number }) {
  return useQuery({
    queryKey: [api.payments.list.path, filters],
    queryFn: async () => {
      const url = new URL(api.payments.list.path, window.location.origin);
      if (filters?.tenantId) url.searchParams.append("tenantId", filters.tenantId);
      if (filters?.month) url.searchParams.append("month", filters.month.toString());
      if (filters?.year) url.searchParams.append("year", filters.year.toString());
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch payments");
      return api.payments.list.responses[200].parse(await res.json());
    },
  });
}

export function useUpdatePayment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdatePaymentRequest }) => {
      const url = buildUrl(api.payments.update.path, { id });
      const res = await fetch(url, {
        method: api.payments.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update payment");
      return api.payments.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.payments.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.summary.path] });
      toast({ title: "Success", description: "Payment status updated." });
    },
  });
}

export function useSendPaymentReminder() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const url = buildUrl(api.payments.sendReminder.path, { id });
      const res = await fetch(url, {
        method: api.payments.sendReminder.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send reminder");
      return api.payments.sendReminder.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      toast({ title: "Reminder Sent", description: "WhatsApp reminder has been triggered." });
    },
    onError: (err) => {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  });
}
