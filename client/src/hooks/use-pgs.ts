import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type CreatePgRequest, type UpdatePgRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function usePgs() {
  return useQuery({
    queryKey: [api.pgs.list.path],
    queryFn: async () => {
      const res = await fetch(api.pgs.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch PGs");
      return api.pgs.list.responses[200].parse(await res.json());
    },
  });
}

export function usePg(id: string) {
  return useQuery({
    queryKey: [api.pgs.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.pgs.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch PG");
      return api.pgs.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreatePg() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: CreatePgRequest) => {
      const res = await fetch(api.pgs.create.path, {
        method: api.pgs.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create PG");
      return api.pgs.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.pgs.list.path] });
      toast({ title: "Success", description: "PG created successfully." });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}

export function useUpdatePg() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdatePgRequest }) => {
      const url = buildUrl(api.pgs.update.path, { id });
      const res = await fetch(url, {
        method: api.pgs.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update PG");
      return api.pgs.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [api.pgs.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.pgs.get.path, id] });
      toast({ title: "Success", description: "PG updated successfully." });
    },
  });
}

export function useDeletePg() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const url = buildUrl(api.pgs.delete.path, { id });
      const res = await fetch(url, {
        method: api.pgs.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete PG");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.pgs.list.path] });
      toast({ title: "Success", description: "PG deleted successfully." });
    },
  });
}
