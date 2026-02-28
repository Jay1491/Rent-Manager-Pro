import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type CreateRoomTypeRequest, type UpdateRoomTypeRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useRoomTypes(pgId: string) {
  return useQuery({
    queryKey: [api.roomTypes.list.path, pgId],
    queryFn: async () => {
      const url = buildUrl(api.roomTypes.list.path, { pgId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch room types");
      return api.roomTypes.list.responses[200].parse(await res.json());
    },
    enabled: !!pgId,
  });
}

export function useCreateRoomType(pgId: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: Omit<CreateRoomTypeRequest, 'pgId'>) => {
      const url = buildUrl(api.roomTypes.create.path, { pgId });
      console.log("Creating room type at:", url, data);
      const res = await fetch(url, {
        method: api.roomTypes.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to create room type");
      }
      return api.roomTypes.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.roomTypes.list.path, pgId] });
      toast({ title: "Success", description: "Room type added successfully." });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Error", 
        description: error.message,
        variant: "destructive"
      });
    }
  });
}

export function useUpdateRoomType() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Omit<UpdateRoomTypeRequest, 'pgId'> }) => {
      const url = buildUrl(api.roomTypes.update.path, { id });
      const res = await fetch(url, {
        method: api.roomTypes.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update room type");
      return api.roomTypes.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.roomTypes.list.path] });
      toast({ title: "Success", description: "Room type updated successfully." });
    },
  });
}

export function useDeleteRoomType() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const url = buildUrl(api.roomTypes.delete.path, { id });
      const res = await fetch(url, {
        method: api.roomTypes.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete room type");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.roomTypes.list.path] });
      toast({ title: "Success", description: "Room type deleted." });
    },
  });
}
