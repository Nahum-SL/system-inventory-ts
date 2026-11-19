import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { AreaOverviewFilters } from "../types";
import { getAreasOverview } from "../api/reports.api";

// TABLE ADMIN DASHBOARD
export const useAreasOverview = (filters: AreaOverviewFilters) =>
  useQuery({
    queryKey: ["reports", "areas-overview", filters],
    queryFn: () => getAreasOverview(filters),
    placeholderData: keepPreviousData, // keeps the table on screen while filters change
    staleTime: 30_000,
    gcTime: 5 * 60_000,
  });