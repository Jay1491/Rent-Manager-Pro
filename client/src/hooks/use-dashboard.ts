import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useDashboardSummary() {
  return useQuery({
    queryKey: [api.dashboard.summary.path],
    queryFn: async () => {
      const res = await fetch(api.dashboard.summary.path, { credentials: "include" });
      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        throw new Error("Failed to fetch dashboard summary");
      }
      return api.dashboard.summary.responses[200].parse(await res.json());
    },
  });
}
