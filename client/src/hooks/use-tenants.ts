import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type CreateTenantRequest, type UpdateTenantRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useTenants(pgId?: string) {
  return useQuery({
    queryKey: [api.tenants.list.path, pgId],
    queryFn: async () => {
      const url = new URL(api.tenants.list.path, window.location.origin);
      if (pgId) url.searchParams.append("pgId", pgId);
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tenants");
      return api.tenants.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateTenant() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateTenantRequest) => {
      const res = await fetch(api.tenants.create.path, {
        method: api.tenants.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to add tenant");
      }
      return api.tenants.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.tenants.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.summary.path] });
      toast({ title: "Success", description: "Tenant added successfully." });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}

export function useUpdateTenant() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateTenantRequest }) => {
      const url = buildUrl(api.tenants.update.path, { id });
      const res = await fetch(url, {
        method: api.tenants.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update tenant");
      return api.tenants.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.tenants.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.summary.path] });
      toast({ title: "Success", description: "Tenant updated successfully." });
    },
  });
}
